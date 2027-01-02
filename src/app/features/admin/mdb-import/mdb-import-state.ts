// Stan strony "Import MDB" i czyste funkcje, które z niego korzystają.
// Jeden typ zamiast kilku flag (loading, error...) — nie da się zapisać sprzecznej kombinacji.
import { HttpErrorResponse } from '@angular/common/http';
import {
  MdbImportDetails,
  MdbImportTableName,
  MdbImportTableProgress,
  MdbSeasonInfo,
} from '../../../core/models/mdb.model';

export type ImportStage = 'extract' | 'import';

// To, co trzeba pamiętać o eksporcie, żeby pokazać podgląd i móc ponowić sam import
export interface ExtractionRef extends MdbSeasonInfo {
  extractionId: string;
}

export type MdbImportState =
  // Po wejściu na stronę pytamy serwer, czy coś nie trwa
  | { kind: 'checking' }
  | { kind: 'idle'; notice: string | null }
  | { kind: 'extracting' }
  // extraction = null przy pytaniu o nazwę pliku (eksportu jeszcze nie ma)
  | { kind: 'confirm'; extraction: ExtractionRef | null }
  // foreign = śledzimy import, którego to kliknięcie nie uruchomiło (409 "trwa inny")
  | {
      kind: 'importing';
      extraction: ExtractionRef | null;
      progress: MdbImportDetails | null;
      foreign: boolean;
    }
  | { kind: 'success'; result: MdbImportDetails; foreign: boolean }
  // Serwer przestał działać w trakcie: transakcja się wycofała, dane bez zmian
  | { kind: 'interrupted'; extraction: ExtractionRef | null }
  | {
      kind: 'error';
      stage: ImportStage;
      status: number;
      message: string;
      extraction: ExtractionRef | null;
    };

export interface ErrorActions {
  retry: boolean;
  restart: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isSeasonInfo(value: unknown): value is MdbSeasonInfo {
  return (
    isRecord(value) && typeof value['season'] === 'number' && typeof value['seasonDay'] === 'number'
  );
}

export function readErrorCode(error: HttpErrorResponse): string | null {
  const body: unknown = error.error;
  return isRecord(body) && typeof body['code'] === 'string' ? body['code'] : null;
}

// 409 o nazwę pliku: zwraca nazwę do pokazania w dialogu albo null, gdy to inny błąd
export function readFilenameConfirmation(
  error: HttpErrorResponse,
): { filename: string; expectedFilename: string } | null {
  const body: unknown = error.error;
  if (
    error.status !== 409 ||
    readErrorCode(error) !== 'MDB_FILENAME_CONFIRMATION_REQUIRED' ||
    !isRecord(body) ||
    typeof body['filename'] !== 'string' ||
    typeof body['expectedFilename'] !== 'string'
  ) {
    return null;
  }
  return { filename: body['filename'], expectedFilename: body['expectedFilename'] };
}

// 409 o nadpisanie: zwraca sezon i dzień z pliku albo null, gdy to inny błąd
export function readOverwriteConfirmation(error: HttpErrorResponse): MdbSeasonInfo | null {
  const body: unknown = error.error;
  if (
    error.status !== 409 ||
    readErrorCode(error) !== 'MDB_IMPORT_CONFIRMATION_REQUIRED' ||
    !isSeasonInfo(body)
  ) {
    return null;
  }
  return { season: body.season, seasonDay: body.seasonDay };
}

// Własne komunikaty wg statusu — surowych komunikatów z backendu nie pokazujemy
export function errorMessage(stage: ImportStage, status: number, code: string | null): string {
  switch (status) {
    case 0:
      return 'Brak połączenia z serwerem.';
    case 400:
      return 'Nieprawidłowe żądanie. Sprawdź nazwę pliku.';
    case 403:
      return 'Brak uprawnień do importu MDB.';
    case 404:
      return stage === 'extract'
        ? 'Nie znaleziono pliku na serwerze. Sprawdź, czy FTP skończył wysyłanie.'
        : 'Ten eksport już nie istnieje. Mógł zostać wcześniej zaimportowany.';
    case 422:
      return 'Plik zawiera nieprawidłowe dane. Wgraj poprawny plik.';
  }
  if (status === 409 && code === 'MDB_IMPORT_IN_PROGRESS') {
    return 'Trwa już inny import. Spróbuj za chwilę.';
  }
  return stage === 'extract'
    ? 'Nie udało się przetworzyć pliku.'
    : 'Nie udało się zaimportować danych.';
}

// Przyciski po błędzie. Po błędzie extract zostaje zwykły przycisk główny, więc nic nie dodajemy
export function errorActions(stage: ImportStage, status: number): ErrorActions {
  if (stage === 'extract' || status === 403) {
    return { retry: false, restart: false };
  }
  // 400, 404, 422: ten sam extractionId skończy się tak samo, więc ponawianie nie ma sensu
  return { retry: ![400, 404, 422].includes(status), restart: true };
}

// Przyciski zależą od całego stanu: bez eksportu nie ma czego ponawiać
export function stateActions(state: MdbImportState): ErrorActions {
  if (state.kind === 'interrupted') {
    return { retry: state.extraction !== null, restart: true };
  }
  if (state.kind !== 'error') {
    return { retry: false, restart: false };
  }
  const actions = errorActions(state.stage, state.status);
  return { ...actions, retry: actions.retry && state.extraction !== null };
}

export function isBusy(state: MdbImportState): boolean {
  return ['checking', 'extracting', 'confirm', 'importing'].includes(state.kind);
}

// 409 "trwa inny import": zwraca jego id (null, gdy serwer jeszcze go nie zna)
export function readImportInProgress(error: HttpErrorResponse): { importId: number | null } | null {
  const body: unknown = error.error;
  if (
    error.status !== 409 ||
    readErrorCode(error) !== 'MDB_IMPORT_IN_PROGRESS' ||
    !isRecord(body)
  ) {
    return null;
  }
  const importId = body['importId'];
  return { importId: typeof importId === 'number' ? importId : null };
}

// Błąd, po którym warto pytać o status dalej: brak sieci albo restart serwera
export function isTransientError(status: number): boolean {
  return status === 0 || status >= 500;
}

function extractionFromDetails(details: MdbImportDetails): ExtractionRef | null {
  const { extractionId, season, seasonDay } = details;
  return season === null || seasonDay === null ? null : { extractionId, season, seasonDay };
}

// Jedno miejsce, w którym odpowiedź serwera o imporcie zamienia się w stan strony
export function stateFromDetails(details: MdbImportDetails, foreign: boolean): MdbImportState {
  // Cudzego eksportu nie proponujemy do ponowienia
  const extraction = foreign ? null : extractionFromDetails(details);

  // 'success' bez finished oznacza trwający backup — to jeszcze nie koniec
  if (details.status === 'running' || !details.finished) {
    return { kind: 'importing', extraction, progress: details, foreign };
  }

  switch (details.status) {
    case 'success':
      return { kind: 'success', result: details, foreign };
    case 'interrupted':
      return { kind: 'interrupted', extraction };
    case 'failed': {
      // Błąd w tle traktujemy jak dawne kody HTTP: 422 = zły plik, 500 = baza
      const status = details.errorCode === 'MDB_INVALID_DATA' ? 422 : 500;
      return {
        kind: 'error',
        stage: 'import',
        status,
        message: errorMessage('import', status, details.errorCode),
        extraction,
      };
    }
  }
}

const TABLE_LABELS: Record<MdbImportTableName, string> = {
  mdb_teams: 'Drużyny',
  mdb_schedule: 'Mecze ligowe',
  mdb_exhibition_schedule: 'Mecze pokazowe',
};

function tableStatusText(table: MdbImportTableProgress): string {
  switch (table.status) {
    case 'pending':
      return 'czeka';
    case 'writing':
      return 'zapisywanie…';
    case 'done':
      return `zapisane (${table.rowsWritten})`;
  }
}

export function progressRows(
  details: MdbImportDetails,
): { name: MdbImportTableName; label: string; text: string }[] {
  return details.tables.map(table => ({
    name: table.name,
    label: TABLE_LABELS[table.name],
    text: tableStatusText(table),
  }));
}

export function rowsWritten(details: MdbImportDetails, name: MdbImportTableName): number {
  return details.tables.find(table => table.name === name)?.rowsWritten ?? 0;
}

export function successText(
  result: Pick<MdbImportDetails, 'season' | 'seasonDay' | 'lastPlayedDay'>,
): string {
  const played =
    result.lastPlayedDay === null
      ? 'brak rozegranych meczów'
      : `mecze rozegrane do dnia ${result.lastPlayedDay}`;
  return `Sezon ${result.season}, dzień ${result.seasonDay} (${played})`;
}
