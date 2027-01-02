import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of } from 'rxjs';
import {
  MdbExtractResponse,
  MdbImportAccepted,
  MdbImportDetails,
} from '../../../core/models/mdb.model';
import { MdbImportComponent } from './mdb-import.component';

const extraction: MdbExtractResponse = {
  message: 'surowy komunikat',
  sourceFile: 'simbasket.mdb',
  extractionId: 'ext-1',
  outputDirectory: 'dir',
  csvExported: false,
  tables: [],
  season: 2051,
  seasonDay: 31,
  lastImport: null,
  requiresConfirmation: false,
};

const accepted: MdbImportAccepted = {
  message: 'surowy komunikat',
  importId: 7,
  extractionId: 'ext-1',
  season: 2051,
  seasonDay: 31,
};

const imported: MdbImportDetails = {
  id: 7,
  extractionId: 'ext-1',
  status: 'success',
  finished: true,
  season: 2051,
  seasonDay: 31,
  lastPlayedDay: 30,
  fileStage: null,
  tables: [
    { name: 'mdb_teams', status: 'done', rowsWritten: 29, rowsDeleted: 0 },
    { name: 'mdb_schedule', status: 'done', rowsWritten: 1189, rowsDeleted: 0 },
    { name: 'mdb_exhibition_schedule', status: 'done', rowsWritten: 0, rowsDeleted: 0 },
  ],
  warnings: [],
  errorCode: null,
  errorMessage: null,
  backupDirectory: 'backup',
  startedAt: null,
  finishedAt: null,
};

const running: MdbImportDetails = {
  ...imported,
  status: 'running',
  finished: false,
  backupDirectory: null,
  tables: [
    { name: 'mdb_teams', status: 'done', rowsWritten: 29, rowsDeleted: 0 },
    { name: 'mdb_schedule', status: 'writing', rowsWritten: 0, rowsDeleted: 0 },
    { name: 'mdb_exhibition_schedule', status: 'pending', rowsWritten: 0, rowsDeleted: 0 },
  ],
};

describe('MdbImportComponent', () => {
  let component: MdbImportComponent;
  let fixture: ComponentFixture<MdbImportComponent>;
  let http: HttpTestingController;
  // Odpowiedź użytkownika w dialogu: true = potwierdza, false = anuluje
  let dialogAnswer: boolean;
  const openDialog = vi.fn();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MdbImportComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    dialogAnswer = true;
    openDialog.mockReset();
    openDialog.mockImplementation(() => ({ afterClosed: () => of(dialogAnswer) }));
    vi.spyOn(TestBed.inject(MatDialog), 'open').mockImplementation(openDialog);
    vi.spyOn(TestBed.inject(MatSnackBar), 'open').mockImplementation(
      () => ({}) as ReturnType<MatSnackBar['open']>,
    );

    http = TestBed.inject(HttpTestingController);
    // Polling opiera się na timerach — sterujemy nimi ręcznie
    vi.useFakeTimers();
  });

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  // current = odpowiedź na sprawdzenie "czy coś trwa" przy wejściu na stronę
  function create(current: MdbImportDetails | null = null): void {
    fixture = TestBed.createComponent(MdbImportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    currentRequest().flush({ import: current });
  }

  const currentRequest = () =>
    http.expectOne(request => request.url.endsWith('/mdb/imports/current'));

  // Następne zapytanie o status (po 202 pierwsze idzie od razu, potem co 2 s)
  function statusRequest(delay = 1) {
    vi.advanceTimersByTime(delay);
    return http.expectOne(request => request.url.endsWith('/mdb/imports/7'));
  }

  function finishImport(details: MdbImportDetails = imported): void {
    importRequest().flush(accepted, { status: 202, statusText: 'Accepted' });
    statusRequest().flush(details);
  }

  const extractRequest = () => http.expectOne(request => request.url.endsWith('/mdb/extract'));
  const importRequest = () => http.expectOne(request => request.url.endsWith('/mdb/import'));

  function element(selector: string): HTMLElement | null {
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(selector);
  }

  function text(): string {
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).textContent ?? '';
  }

  function failImport(status: number, code?: string): void {
    component.run();
    extractRequest().flush(extraction);
    importRequest().flush({ code, message: 'TAJNY BŁĄD SQL' }, { status, statusText: 'Error' });
  }

  it('robi extract i od razu import, gdy plik jest nowszy', () => {
    create();
    component.run();

    const extract = extractRequest();
    expect(extract.request.body).toEqual({ includeCsv: false });
    extract.flush(extraction);

    const request = importRequest();
    expect(request.request.body).toEqual({ extractionId: 'ext-1' });
    expect(text()).toContain('Plik: sezon 2051, dzień 31.');
    request.flush(accepted);
    statusRequest().flush(imported);

    expect(openDialog).not.toHaveBeenCalled();
    expect(text()).toContain('Sezon 2051, dzień 31 (mecze rozegrane do dnia 30)');
    expect(text()).toContain('Drużyny: 29, mecze: 1189');
  });

  it('przekazuje nazwę pliku i opcję CSV', () => {
    create();
    component.filename.set('  inna.mdb ');
    component.includeCsv.set(true);
    component.run();

    const extract = extractRequest();
    expect(extract.request.body).toEqual({ filename: 'inna.mdb', includeCsv: true });
    extract.flush(extraction);
    finishImport();
  });

  it('nie wysyła drugiego żądania, gdy operacja trwa', () => {
    create();
    component.run();
    component.run();

    extractRequest().flush(extraction);
    component.run();
    expect(element('.run-button')?.hasAttribute('disabled')).toBe(true);
    finishImport();
  });

  it('po potwierdzeniu nadpisania wysyła confirmOverwrite', () => {
    create();
    component.run();
    extractRequest().flush({ ...extraction, requiresConfirmation: true });

    const request = importRequest();
    expect(request.request.body).toEqual({ extractionId: 'ext-1', confirmOverwrite: true });
    expect(openDialog.mock.calls[0][1].data.confirmLabel).toBe('Nadpisz');
    expect(openDialog.mock.calls[0][1].data.message).toBe(
      'Dane sezonu 2051 zostaną zastąpione stanem z dnia 31. Późniejsze wyniki znikną.',
    );
    request.flush(accepted);
    statusRequest().flush(imported);
  });

  it('po anulowaniu nadpisania nie wywołuje importu', () => {
    create();
    dialogAnswer = false;
    component.run();
    extractRequest().flush({ ...extraction, requiresConfirmation: true });

    http.expectNone(request => request.url.endsWith('/mdb/import'));
    expect(text()).toContain('Import anulowany');
    expect(component.busy()).toBe(false);
  });

  it('przy 409 o nazwę pliku ponawia extract dopiero po potwierdzeniu', () => {
    create();
    component.filename.set('inna.mdb');
    component.run();
    extractRequest().flush(
      {
        code: 'MDB_FILENAME_CONFIRMATION_REQUIRED',
        filename: 'inna.mdb',
        expectedFilename: 'simbasket.mdb',
      },
      { status: 409, statusText: 'Conflict' },
    );

    const retry = extractRequest();
    expect(retry.request.body).toEqual({
      filename: 'inna.mdb',
      includeCsv: false,
      confirmDifferentFilename: true,
    });
    retry.flush(extraction);
    finishImport();
  });

  it('przy 409 o nazwę pliku i anulowaniu nie ponawia żądania', () => {
    create();
    dialogAnswer = false;
    component.filename.set('inna.mdb');
    component.run();
    extractRequest().flush(
      {
        code: 'MDB_FILENAME_CONFIRMATION_REQUIRED',
        filename: 'inna.mdb',
        expectedFilename: 'simbasket.mdb',
      },
      { status: 409, statusText: 'Conflict' },
    );

    http.expectNone(request => request.url.endsWith('/mdb/extract'));
  });

  it('gdy serwer prosi o zgodę przy imporcie, pokazuje dialog z danymi z 409', () => {
    create();
    component.run();
    extractRequest().flush(extraction);
    importRequest().flush(
      { code: 'MDB_IMPORT_CONFIRMATION_REQUIRED', season: 2051, seasonDay: 31 },
      { status: 409, statusText: 'Conflict' },
    );

    expect(openDialog).toHaveBeenCalledTimes(1);
    const request = importRequest();
    expect(request.request.body).toEqual({ extractionId: 'ext-1', confirmOverwrite: true });
    request.flush(accepted);
    statusRequest().flush(imported);
  });

  it('ponawia sam import z tym samym extractionId i bez confirmOverwrite', () => {
    create();
    failImport(500);

    expect(element('.run-button')).toBeNull();
    expect(text()).not.toContain('TAJNY BŁĄD SQL');
    expect(element('.restart-button')).not.toBeNull();

    element('.retry-button')?.click();

    const request = importRequest();
    expect(request.request.body).toEqual({ extractionId: 'ext-1' });
    request.flush(accepted);
    statusRequest().flush(imported);
  });

  it.each([404, 422])('po %i z importu pozwala tylko zacząć od nowa', status => {
    create();
    failImport(status);

    expect(element('.retry-button')).toBeNull();
    element('.restart-button')?.click();

    // "Od nowa" tylko resetuje stronę — żadnego żądania bez kliknięcia "Przetwórz MDB"
    http.expectNone(() => true);
    expect(element('.run-button')).not.toBeNull();
  });

  it('pokazuje postęp per tabela i pyta co 2 sekundy aż do końca', () => {
    create();
    component.run();
    extractRequest().flush(extraction);
    importRequest().flush(accepted);

    statusRequest().flush(running);
    expect(text()).toContain('Drużyny: zapisane (29)');
    expect(text()).toContain('Mecze ligowe: zapisywanie…');

    // Backup w toku: status success, ale jeszcze nie finished
    statusRequest(2000).flush({ ...imported, finished: false, backupDirectory: null });
    expect(text()).toContain('Kończenie: kopia zapasowa');
    expect(element('.alert-warning')).toBeNull();

    statusRequest(2000).flush(imported);
    expect(text()).toContain('Zaimportowano.');
    vi.advanceTimersByTime(10_000);
  });

  it('przeżywa chwilowy brak serwera i pokazuje przerwany import', () => {
    create();
    component.run();
    extractRequest().flush(extraction);
    importRequest().flush(accepted);

    statusRequest().error(new ProgressEvent('error'));
    statusRequest(2000).flush({ ...running, status: 'interrupted', finished: true });

    expect(text()).toContain('Import przerwany, dane bez zmian. Ponów');
    expect(element('.run-button')).toBeNull();

    element('.retry-button')?.click();
    const retry = importRequest();
    expect(retry.request.body).toEqual({ extractionId: 'ext-1' });
    retry.flush(accepted);
    statusRequest().flush(imported);
  });

  it('po około minucie bez serwera pokazuje błąd', () => {
    create();
    component.run();
    extractRequest().flush(extraction);
    importRequest().flush(accepted);

    statusRequest().error(new ProgressEvent('error'));
    for (let attempt = 1; attempt < 30; attempt++) {
      statusRequest(2000).error(new ProgressEvent('error'));
    }

    expect(text()).toContain('Brak połączenia z serwerem.');
  });

  it('po błędzie danych w tle pozwala tylko zacząć od nowa', () => {
    create();
    component.run();
    extractRequest().flush(extraction);
    finishImport({ ...running, status: 'failed', finished: true, errorCode: 'MDB_INVALID_DATA' });

    expect(text()).toContain('Plik zawiera nieprawidłowe dane.');
    expect(element('.retry-button')).toBeNull();
    expect(element('.restart-button')).not.toBeNull();
  });

  it('po wejściu na stronę wznawia śledzenie trwającego importu', () => {
    create(running);

    expect(element('.run-button')?.hasAttribute('disabled')).toBe(true);
    expect(text()).toContain('Mecze ligowe: zapisywanie…');

    statusRequest().flush(imported);
    expect(text()).toContain('Zaimportowano.');
  });

  it('po wejściu na stronę pokazuje przerwany import', () => {
    create({ ...running, status: 'interrupted', finished: true });

    expect(text()).toContain('Import przerwany');
    expect(element('.retry-button')).not.toBeNull();
  });

  it('przy 409 o trwającym imporcie pokazuje jego postęp', () => {
    create();
    component.run();
    extractRequest().flush(extraction);
    importRequest().flush(
      { code: 'MDB_IMPORT_IN_PROGRESS', importId: 7 },
      { status: 409, statusText: 'Conflict' },
    );

    statusRequest().flush(running);
    expect(text()).toContain('Trwa import uruchomiony wcześniej');
    expect(element('.alert-error')).toBeNull();

    statusRequest(2000).flush(imported);
    expect(text()).toContain('nie Twojego ostatniego pliku');
  });

  it('przy 409 bez importId dopytuje o bieżący import', () => {
    create();
    component.run();
    extractRequest().flush(extraction);
    importRequest().flush(
      { code: 'MDB_IMPORT_IN_PROGRESS', importId: null },
      { status: 409, statusText: 'Conflict' },
    );

    vi.advanceTimersByTime(2000);
    currentRequest().flush({ import: running });
    statusRequest().flush(imported);
    vi.advanceTimersByTime(20_000);
  });

  it('po błędzie extract zostawia przycisk główny', () => {
    create();
    component.run();
    extractRequest().flush({ message: 'x' }, { status: 404, statusText: 'Not Found' });

    expect(text()).toContain('Nie znaleziono pliku na serwerze.');
    expect(element('.run-button')?.hasAttribute('disabled')).toBe(false);
    expect(element('.retry-button')).toBeNull();
  });

  it('przy 403 chowa formularz i pokazuje brak uprawnień', () => {
    create();
    component.run();
    extractRequest().flush({ message: 'x' }, { status: 403, statusText: 'Forbidden' });

    expect(text()).toContain('Brak uprawnień do importu MDB.');
    expect(element('.run-button')).toBeNull();
    expect(element('input')).toBeNull();
  });
});
