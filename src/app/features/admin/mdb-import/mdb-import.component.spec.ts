import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of } from 'rxjs';
import { MdbExtractResponse, MdbImportResponse } from '../../../core/models/mdb.model';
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

const imported: MdbImportResponse = {
  message: 'surowy komunikat',
  season: 2051,
  seasonDay: 31,
  lastPlayedDay: 30,
  teams: 29,
  games: 1189,
  backupDirectory: 'backup',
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
    fixture = TestBed.createComponent(MdbImportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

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
    component.run();

    const extract = extractRequest();
    expect(extract.request.body).toEqual({ includeCsv: false });
    extract.flush(extraction);

    const request = importRequest();
    expect(request.request.body).toEqual({ extractionId: 'ext-1' });
    expect(text()).toContain('Plik: sezon 2051, dzień 31.');
    request.flush(imported);

    expect(openDialog).not.toHaveBeenCalled();
    expect(text()).toContain('Sezon 2051, dzień 31 (mecze rozegrane do dnia 30)');
    expect(text()).toContain('Drużyny: 29, mecze: 1189');
  });

  it('przekazuje nazwę pliku i opcję CSV', () => {
    component.filename.set('  inna.mdb ');
    component.includeCsv.set(true);
    component.run();

    const extract = extractRequest();
    expect(extract.request.body).toEqual({ filename: 'inna.mdb', includeCsv: true });
    extract.flush(extraction);
    importRequest().flush(imported);
  });

  it('nie wysyła drugiego żądania, gdy operacja trwa', () => {
    component.run();
    component.run();

    extractRequest().flush(extraction);
    component.run();
    expect(element('.run-button')?.hasAttribute('disabled')).toBe(true);
    importRequest().flush(imported);
  });

  it('po potwierdzeniu nadpisania wysyła confirmOverwrite', () => {
    component.run();
    extractRequest().flush({ ...extraction, requiresConfirmation: true });

    const request = importRequest();
    expect(request.request.body).toEqual({ extractionId: 'ext-1', confirmOverwrite: true });
    expect(openDialog.mock.calls[0][1].data.confirmLabel).toBe('Nadpisz');
    expect(openDialog.mock.calls[0][1].data.message).toBe(
      'Dane sezonu 2051 zostaną zastąpione stanem z dnia 31. Późniejsze wyniki znikną.',
    );
    request.flush(imported);
  });

  it('po anulowaniu nadpisania nie wywołuje importu', () => {
    dialogAnswer = false;
    component.run();
    extractRequest().flush({ ...extraction, requiresConfirmation: true });

    http.expectNone(request => request.url.endsWith('/mdb/import'));
    expect(text()).toContain('Import anulowany');
    expect(component.busy()).toBe(false);
  });

  it('przy 409 o nazwę pliku ponawia extract dopiero po potwierdzeniu', () => {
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
    importRequest().flush(imported);
  });

  it('przy 409 o nazwę pliku i anulowaniu nie ponawia żądania', () => {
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
    component.run();
    extractRequest().flush(extraction);
    importRequest().flush(
      { code: 'MDB_IMPORT_CONFIRMATION_REQUIRED', season: 2051, seasonDay: 31 },
      { status: 409, statusText: 'Conflict' },
    );

    expect(openDialog).toHaveBeenCalledTimes(1);
    const request = importRequest();
    expect(request.request.body).toEqual({ extractionId: 'ext-1', confirmOverwrite: true });
    request.flush(imported);
  });

  it('ponawia sam import z tym samym extractionId i bez confirmOverwrite', () => {
    failImport(500);

    expect(element('.run-button')).toBeNull();
    expect(text()).not.toContain('TAJNY BŁĄD SQL');
    expect(element('.restart-button')).not.toBeNull();

    element('.retry-button')?.click();

    const request = importRequest();
    expect(request.request.body).toEqual({ extractionId: 'ext-1' });
    request.flush(imported);
  });

  it.each([404, 422])('po %i z importu pozwala tylko zacząć od nowa', status => {
    failImport(status);

    expect(element('.retry-button')).toBeNull();
    element('.restart-button')?.click();

    // "Od nowa" tylko resetuje stronę — żadnego żądania bez kliknięcia "Przetwórz MDB"
    http.expectNone(() => true);
    expect(element('.run-button')).not.toBeNull();
  });

  it('informuje o trwającym imporcie innej osoby', () => {
    failImport(409, 'MDB_IMPORT_IN_PROGRESS');

    expect(text()).toContain('Trwa już inny import.');
    expect(element('.retry-button')).not.toBeNull();
  });

  it('po błędzie extract zostawia przycisk główny', () => {
    component.run();
    extractRequest().flush({ message: 'x' }, { status: 404, statusText: 'Not Found' });

    expect(text()).toContain('Nie znaleziono pliku na serwerze.');
    expect(element('.run-button')?.hasAttribute('disabled')).toBe(false);
    expect(element('.retry-button')).toBeNull();
  });

  it('przy 403 chowa formularz i pokazuje brak uprawnień', () => {
    component.run();
    extractRequest().flush({ message: 'x' }, { status: 403, statusText: 'Forbidden' });

    expect(text()).toContain('Brak uprawnień do importu MDB.');
    expect(element('.run-button')).toBeNull();
    expect(element('input')).toBeNull();
  });
});
