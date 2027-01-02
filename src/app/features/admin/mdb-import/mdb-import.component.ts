import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  catchError,
  concatMap,
  defaultIfEmpty,
  defer,
  EMPTY,
  exhaustMap,
  filter,
  map,
  Observable,
  switchMap,
  take,
  takeWhile,
  tap,
  throwError,
  timer,
} from 'rxjs';
import {
  MdbExtractRequest,
  MdbExtractResponse,
  MdbImportDetails,
  MdbImportRequest,
  MdbSeasonInfo,
} from '../../../core/models/mdb.model';
import { MdbService } from '../../../core/services/mdb.service';
import { MdbConfirmDialogComponent, MdbConfirmDialogData } from './mdb-confirm-dialog.component';
import {
  errorMessage,
  ExtractionRef,
  ImportStage,
  isBusy,
  isTransientError,
  MdbImportState,
  progressRows,
  readErrorCode,
  readFilenameConfirmation,
  readImportInProgress,
  readOverwriteConfirmation,
  rowsWritten,
  stateActions,
  stateFromDetails,
  successText,
} from './mdb-import-state';

const POLL_MS = 2000;
// 30 prób co 2 s: około minuty na restart serwera, zanim pokażemy błąd
const MAX_POLL_FAILURES = 30;
// Gdy 409 nie ma importId, inny import jeszcze waliduje plik — trwa to chwilę
const CURRENT_LOOKUP_ATTEMPTS = 5;

@Component({
  selector: 'app-mdb-import',
  // MatDialog i MatSnackBar to serwisy z root — ich modułów tu nie importujemy
  imports: [
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
  ],
  templateUrl: './mdb-import.component.html',
  styleUrl: './mdb-import.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MdbImportComponent {
  private mdbService = inject(MdbService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);
  private destroyRef = inject(DestroyRef);

  readonly filename = signal('');
  readonly includeCsv = signal(false);
  readonly state = signal<MdbImportState>({ kind: 'checking' });

  readonly busy = computed(() => isBusy(this.state()));

  readonly forbidden = computed(() => {
    const state = this.state();
    return state.kind === 'error' && state.status === 403;
  });

  // Po błędzie i przerwaniu przycisk główny znika — zastępują go "Ponów import"
  // i "Zacznij od nowa"
  readonly importFailed = computed(() => {
    const state = this.state();
    return state.kind === 'interrupted' || (state.kind === 'error' && state.stage === 'import');
  });

  readonly actions = computed(() => stateActions(this.state()));

  readonly runLabel = computed(() => {
    switch (this.state().kind) {
      case 'checking':
        return 'Sprawdzanie…';
      case 'extracting':
        return 'Przetwarzanie pliku…';
      case 'importing':
        return 'Importowanie sezonu…';
      default:
        return 'Przetwórz MDB';
    }
  });

  readonly successText = successText;
  readonly progressRows = progressRows;
  readonly rowsWritten = rowsWritten;

  constructor() {
    // Import trwa na serwerze niezależnie od przeglądarki, więc po odświeżeniu strony
    // wracamy do jego śledzenia
    this.resume$().pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }

  run(): void {
    // Przycisk jest wtedy nieaktywny, ale Enter w polu nazwy też wywołuje run()
    if (this.busy() || this.importFailed()) {
      return;
    }

    // Cały łańcuch jest przerywany przy wyjściu ze strony, więc import nie ruszy, jeśli
    // użytkownik odszedł po extract. Rozpoczęty import dokończy się na serwerze
    this.extract$(false)
      .pipe(
        switchMap(response => this.afterExtract$(response)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  retryImport(): void {
    const state = this.state();
    if (
      (state.kind !== 'error' && state.kind !== 'interrupted') ||
      !state.extraction ||
      !this.actions().retry
    ) {
      return;
    }

    // Celowo bez confirmOverwrite, nawet po wcześniejszej zgodzie: stan bazy mógł się
    // zmienić, więc serwer w razie potrzeby zapyta ponownie
    this.import$(state.extraction, false).pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }

  restart(): void {
    this.state.set({ kind: 'idle', notice: null });
  }

  private extract$(confirmDifferentFilename: boolean): Observable<MdbExtractResponse> {
    this.state.set({ kind: 'extracting' });

    const filename = this.filename().trim();
    const request: MdbExtractRequest = {
      ...(filename && { filename }),
      includeCsv: this.includeCsv(),
      ...(confirmDifferentFilename && { confirmDifferentFilename: true }),
    };

    return this.mdbService.extract(request).pipe(
      catchError((error: HttpErrorResponse) => {
        const question = readFilenameConfirmation(error);
        if (!question || confirmDifferentFilename) {
          return this.fail('extract', error, null);
        }

        return this.confirm$(null, {
          title: 'Inna nazwa pliku',
          details: null,
          message: `Plik ma nazwę „${question.filename}”, a oczekiwana to „${question.expectedFilename}”. Kontynuować?`,
          confirmLabel: 'Użyj tego pliku',
        }).pipe(switchMap(() => this.extract$(true)));
      }),
    );
  }

  private afterExtract$(response: MdbExtractResponse): Observable<unknown> {
    const { extractionId, season, seasonDay } = response;
    const extraction: ExtractionRef = { extractionId, season, seasonDay };

    return response.requiresConfirmation
      ? this.confirmOverwrite$(extraction, extraction)
      : this.import$(extraction, false);
  }

  private confirmOverwrite$(extraction: ExtractionRef, file: MdbSeasonInfo): Observable<unknown> {
    return this.confirm$(extraction, {
      title: 'Nadpisać dane?',
      details: `Plik: sezon ${file.season}, dzień ${file.seasonDay}.`,
      message: `Dane sezonu ${file.season} zostaną zastąpione stanem z dnia ${file.seasonDay}. Późniejsze wyniki znikną.`,
      confirmLabel: 'Nadpisz',
    }).pipe(switchMap(() => this.import$(extraction, true)));
  }

  private import$(extraction: ExtractionRef, confirmOverwrite: boolean): Observable<unknown> {
    this.state.set({ kind: 'importing', extraction, progress: null, foreign: false });

    const request: MdbImportRequest = {
      extractionId: extraction.extractionId,
      ...(confirmOverwrite && { confirmOverwrite: true }),
    };

    return this.mdbService.importExtraction(request).pipe(
      switchMap(accepted => this.follow$(accepted.importId, false)),
      // Tu trafiają tylko błędy POST — follow$ obsługuje swoje sam
      catchError((error: HttpErrorResponse) => {
        // Ktoś zaimportował coś między naszym extract a importem — serwer prosi o zgodę
        const file = readOverwriteConfirmation(error);
        if (file && !confirmOverwrite) {
          return this.confirmOverwrite$(extraction, file);
        }
        const running = readImportInProgress(error);
        return running
          ? this.followOther$(running.importId, error, extraction)
          : this.fail('import', error, extraction);
      }),
    );
  }

  private resume$(): Observable<unknown> {
    return this.mdbService.getCurrentImport().pipe(
      switchMap(({ import: current }) => {
        if (!current) {
          this.state.set({ kind: 'idle', notice: null });
          return EMPTY;
        }
        this.apply(current, false);
        return current.status === 'running' ? this.follow$(current.id, false) : EMPTY;
      }),
      // Nieudane sprawdzenie nie blokuje strony — błąd i tak wyjdzie po kliknięciu
      catchError(() => {
        this.state.set({ kind: 'idle', notice: null });
        return EMPTY;
      }),
    );
  }

  // Odpytuje o status, aż serwer zgłosi koniec. exhaustMap: wolna odpowiedź nie nakłada
  // na siebie kolejnych żądań
  private follow$(importId: number, foreign: boolean): Observable<unknown> {
    return defer(() => {
      let failures = 0;
      return timer(0, POLL_MS).pipe(
        exhaustMap(() =>
          this.mdbService.getImport(importId).pipe(
            tap(() => (failures = 0)),
            catchError((error: HttpErrorResponse) => {
              failures += 1;
              return isTransientError(error.status) && failures < MAX_POLL_FAILURES
                ? EMPTY
                : throwError(() => error);
            }),
          ),
        ),
        // true: ostatnia odpowiedź (z finished) też ma dotrzeć do apply
        takeWhile(details => !details.finished, true),
        tap(details => this.apply(details, foreign)),
        catchError((error: HttpErrorResponse) => {
          const state = this.state();
          const extraction = state.kind === 'importing' ? state.extraction : null;
          return this.fail('import', error, extraction);
        }),
      );
    });
  }

  // 409 "trwa inny import": zamiast błędu pokazujemy jego postęp
  private followOther$(
    importId: number | null,
    conflict: HttpErrorResponse,
    extraction: ExtractionRef,
  ): Observable<unknown> {
    this.state.set({ kind: 'importing', extraction: null, progress: null, foreign: true });
    if (importId !== null) {
      return this.follow$(importId, true);
    }

    return timer(POLL_MS, POLL_MS).pipe(
      take(CURRENT_LOOKUP_ATTEMPTS),
      concatMap(() => this.mdbService.getCurrentImport().pipe(catchError(() => EMPTY))),
      map(response => response.import),
      filter(current => current?.status === 'running'),
      take(1),
      defaultIfEmpty(null),
      switchMap(current =>
        current ? this.follow$(current.id, true) : this.fail('import', conflict, extraction),
      ),
    );
  }

  private apply(details: MdbImportDetails, foreign: boolean): void {
    const next = stateFromDetails(details, foreign);
    this.state.set(next);
    if (next.kind === 'success') {
      this.snackBar.open(successText(details), 'OK', {
        duration: 5000,
        horizontalPosition: 'right',
        verticalPosition: 'top',
      });
    }
  }

  // Emituje tylko po potwierdzeniu. Anulowanie kończy łańcuch i wraca do stanu początkowego
  private confirm$(extraction: ExtractionRef | null, data: MdbConfirmDialogData): Observable<void> {
    this.state.set({ kind: 'confirm', extraction });

    return this.dialog
      .open<MdbConfirmDialogComponent, MdbConfirmDialogData, boolean>(MdbConfirmDialogComponent, {
        data,
        maxWidth: '28rem',
      })
      .afterClosed()
      .pipe(
        switchMap(confirmed => {
          if (confirmed === true) {
            return [confirmed];
          }
          this.state.set({
            kind: 'idle',
            notice: 'Import anulowany. Dane w bazie nie zostały zmienione.',
          });
          return EMPTY;
        }),
        map(() => undefined),
      );
  }

  private fail(
    stage: ImportStage,
    error: HttpErrorResponse,
    extraction: ExtractionRef | null,
  ): Observable<never> {
    this.state.set({
      kind: 'error',
      stage,
      status: error.status,
      message: errorMessage(stage, error.status, readErrorCode(error)),
      extraction,
    });
    return EMPTY;
  }
}
