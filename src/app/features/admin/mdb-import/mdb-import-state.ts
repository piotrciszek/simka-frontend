// Stan strony "Import MDB" i czyste funkcje, które z niego korzystają.
// Jeden typ zamiast kilku flag (loading, error...) — nie da się zapisać sprzecznej kombinacji.
import { HttpErrorResponse } from '@angular/common/http';
import { MdbImportResponse, MdbSeasonInfo } from '../../../core/models/mdb.model';

export type ImportStage = 'extract' | 'import';

// To, co trzeba pamiętać o eksporcie, żeby pokazać podgląd i móc ponowić sam import
export interface ExtractionRef extends MdbSeasonInfo {
  extractionId: string;
}

export type MdbImportState =
  | { kind: 'idle'; notice: string | null }
  | { kind: 'extracting' }
  // extraction = null przy pytaniu o nazwę pliku (eksportu jeszcze nie ma)
  | { kind: 'confirm'; extraction: ExtractionRef | null }
  | { kind: 'importing'; extraction: ExtractionRef }
  | { kind: 'success'; result: MdbImportResponse }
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

export function isBusy(state: MdbImportState): boolean {
  return state.kind === 'extracting' || state.kind === 'confirm' || state.kind === 'importing';
}

export function successText(result: MdbImportResponse): string {
  const played =
    result.lastPlayedDay === null
      ? 'brak rozegranych meczów'
      : `mecze rozegrane do dnia ${result.lastPlayedDay}`;
  return `Sezon ${result.season}, dzień ${result.seasonDay} (${played})`;
}
