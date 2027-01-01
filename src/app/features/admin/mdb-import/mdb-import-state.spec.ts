import { HttpErrorResponse } from '@angular/common/http';
import { MdbImportResponse } from '../../../core/models/mdb.model';
import {
  errorActions,
  errorMessage,
  ImportStage,
  isBusy,
  readFilenameConfirmation,
  readOverwriteConfirmation,
  successText,
} from './mdb-import-state';

const result: MdbImportResponse = {
  message: 'surowy komunikat',
  season: 2051,
  seasonDay: 31,
  lastPlayedDay: 30,
  teams: 29,
  games: 1189,
  backupDirectory: 'backup',
};

describe('mdb-import-state', () => {
  it.each<[ImportStage, number, string | null, string]>([
    ['extract', 0, null, 'Brak połączenia z serwerem.'],
    ['extract', 400, null, 'Nieprawidłowe żądanie. Sprawdź nazwę pliku.'],
    ['import', 403, null, 'Brak uprawnień do importu MDB.'],
    [
      'extract',
      404,
      null,
      'Nie znaleziono pliku na serwerze. Sprawdź, czy FTP skończył wysyłanie.',
    ],
    ['import', 404, null, 'Ten eksport już nie istnieje. Mógł zostać wcześniej zaimportowany.'],
    ['import', 409, 'MDB_IMPORT_IN_PROGRESS', 'Trwa już inny import. Spróbuj za chwilę.'],
    ['import', 422, 'MDB_INVALID_DATA', 'Plik zawiera nieprawidłowe dane. Wgraj poprawny plik.'],
    ['extract', 500, null, 'Nie udało się przetworzyć pliku.'],
    ['import', 500, null, 'Nie udało się zaimportować danych.'],
  ])('komunikat dla etapu %s i statusu %i', (stage, status, code, expected) => {
    expect(errorMessage(stage, status, code)).toBe(expected);
  });

  it.each<[ImportStage, number, boolean, boolean]>([
    ['extract', 500, false, false],
    ['import', 0, true, true],
    ['import', 409, true, true],
    ['import', 500, true, true],
    ['import', 400, false, true],
    ['import', 404, false, true],
    ['import', 422, false, true],
    ['import', 403, false, false],
  ])('przyciski po błędzie: %s %i', (stage, status, retry, restart) => {
    expect(errorActions(stage, status)).toEqual({ retry, restart });
  });

  it('blokuje przycisk tylko w trakcie pracy', () => {
    const extraction = { extractionId: 'id', season: 2051, seasonDay: 31 };

    expect(isBusy({ kind: 'extracting' })).toBe(true);
    expect(isBusy({ kind: 'confirm', extraction })).toBe(true);
    expect(isBusy({ kind: 'importing', extraction })).toBe(true);
    expect(isBusy({ kind: 'idle', notice: null })).toBe(false);
    expect(isBusy({ kind: 'success', result })).toBe(false);
  });

  it('opisuje sukces z dniem ostatniego meczu albo jego brakiem', () => {
    expect(successText(result)).toBe('Sezon 2051, dzień 31 (mecze rozegrane do dnia 30)');
    expect(successText({ ...result, lastPlayedDay: null })).toBe(
      'Sezon 2051, dzień 31 (brak rozegranych meczów)',
    );
  });

  it('rozpoznaje oba rodzaje 409 po kodzie, nie po samym statusie', () => {
    const filename = new HttpErrorResponse({
      status: 409,
      error: {
        code: 'MDB_FILENAME_CONFIRMATION_REQUIRED',
        filename: 'inna.mdb',
        expectedFilename: 'simbasket.mdb',
      },
    });
    const overwrite = new HttpErrorResponse({
      status: 409,
      error: { code: 'MDB_IMPORT_CONFIRMATION_REQUIRED', season: 2051, seasonDay: 30 },
    });
    const busy = new HttpErrorResponse({
      status: 409,
      error: { code: 'MDB_IMPORT_IN_PROGRESS' },
    });

    expect(readFilenameConfirmation(filename)?.filename).toBe('inna.mdb');
    expect(readOverwriteConfirmation(filename)).toBeNull();
    expect(readOverwriteConfirmation(overwrite)).toEqual({ season: 2051, seasonDay: 30 });
    expect(readFilenameConfirmation(busy)).toBeNull();
    expect(readOverwriteConfirmation(busy)).toBeNull();
  });
});
