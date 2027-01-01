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
import { catchError, EMPTY, map, Observable, switchMap, tap } from 'rxjs';
import {
  MdbExtractRequest,
  MdbExtractResponse,
  MdbImportRequest,
  MdbImportResponse,
  MdbSeasonInfo,
} from '../../../core/models/mdb.model';
import { MdbService } from '../../../core/services/mdb.service';
import { MdbConfirmDialogComponent, MdbConfirmDialogData } from './mdb-confirm-dialog.component';
import {
  errorActions,
  errorMessage,
  ExtractionRef,
  ImportStage,
  isBusy,
  MdbImportState,
  readErrorCode,
  readFilenameConfirmation,
  readOverwriteConfirmation,
  successText,
} from './mdb-import-state';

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
  readonly state = signal<MdbImportState>({ kind: 'idle', notice: null });

  readonly busy = computed(() => isBusy(this.state()));

  readonly forbidden = computed(() => {
    const state = this.state();
    return state.kind === 'error' && state.status === 403;
  });

  // Po błędzie importu przycisk główny znika — zastępują go "Ponów import" i "Zacznij od nowa"
  readonly importFailed = computed(() => {
    const state = this.state();
    return state.kind === 'error' && state.stage === 'import';
  });

  readonly actions = computed(() => {
    const state = this.state();
    return state.kind === 'error'
      ? errorActions(state.stage, state.status)
      : { retry: false, restart: false };
  });

  readonly runLabel = computed(() => {
    switch (this.state().kind) {
      case 'extracting':
        return 'Przetwarzanie pliku…';
      case 'importing':
        return 'Importowanie sezonu…';
      default:
        return 'Przetwórz MDB';
    }
  });

  readonly successText = successText;

  run(): void {
    // Przycisk jest wtedy nieaktywny, ale Enter w polu nazwy też wywołuje run()
    if (this.busy() || this.importFailed()) {
      return;
    }

    // Cały łańcuch jest przerywany przy wyjściu ze strony, więc import nie ruszy w tle,
    // jeśli użytkownik odszedł po extract (wysłany już request dokończy się na serwerze)
    this.extract$(false)
      .pipe(
        switchMap(response => this.afterExtract$(response)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  retryImport(): void {
    const state = this.state();
    if (state.kind !== 'error' || !state.extraction || !this.actions().retry) {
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
    this.state.set({ kind: 'importing', extraction });

    const request: MdbImportRequest = {
      extractionId: extraction.extractionId,
      ...(confirmOverwrite && { confirmOverwrite: true }),
    };

    return this.mdbService.importExtraction(request).pipe(
      tap(result => this.succeed(result)),
      catchError((error: HttpErrorResponse) => {
        // Ktoś zaimportował coś między naszym extract a importem — serwer prosi o zgodę
        const file = readOverwriteConfirmation(error);
        return file && !confirmOverwrite
          ? this.confirmOverwrite$(extraction, file)
          : this.fail('import', error, extraction);
      }),
    );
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

  private succeed(result: MdbImportResponse): void {
    this.state.set({ kind: 'success', result });
    this.snackBar.open(successText(result), 'OK', {
      duration: 5000,
      horizontalPosition: 'right',
      verticalPosition: 'top',
    });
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
