// Kontrakty endpointów /mdb — odpowiadają typom z backendu
// (routes/mdb.ts, types/mdbImport.ts)

export interface MdbSeasonInfo {
  season: number;
  seasonDay: number;
}

export interface MdbExtractRequest {
  filename?: string;
  includeCsv: boolean;
  // true wysyłamy tylko po potwierdzeniu w dialogu, dlatego typ nie dopuszcza false
  confirmDifferentFilename?: true;
}

export interface MdbExtractResponse extends MdbSeasonInfo {
  message: string;
  sourceFile: string;
  extractionId: string;
  outputDirectory: string;
  csvExported: boolean;
  tables: { name: string; records: number }[];
  lastImport: MdbSeasonInfo | null;
  requiresConfirmation: boolean;
}

export interface MdbImportRequest {
  extractionId: string;
  confirmOverwrite?: true;
}

// Odpowiedź 202: plik przeszedł walidację, zapis do bazy trwa w tle
export interface MdbImportAccepted extends MdbSeasonInfo {
  message: string;
  importId: number;
  extractionId: string;
}

export type MdbImportStatus = 'running' | 'success' | 'failed' | 'interrupted';

export type MdbImportTableName = 'mdb_teams' | 'mdb_schedule' | 'mdb_exhibition_schedule';

export interface MdbImportTableProgress {
  name: MdbImportTableName;
  status: 'pending' | 'writing' | 'done';
  rowsWritten: number;
  rowsDeleted: number;
}

// GET /mdb/imports/:id
export interface MdbImportDetails {
  id: number;
  extractionId: string;
  status: MdbImportStatus;
  // false także przy 'success', dopóki trwa backup
  finished: boolean;
  season: number | null;
  seasonDay: number | null;
  // Dzień ostatniego rozegranego meczu — to nie to samo co seasonDay
  lastPlayedDay: number | null;
  fileStage: string | null;
  tables: MdbImportTableProgress[];
  warnings: string[];
  errorCode: 'MDB_INVALID_DATA' | 'MDB_IMPORT_FAILED' | null;
  errorMessage: string | null;
  backupDirectory: string | null;
  startedAt: string | null;
  finishedAt: string | null;
}

// GET /mdb/imports/current — null, gdy nic nie trwa i nic nie zostało przerwane
export interface MdbCurrentImportResponse {
  import: MdbImportDetails | null;
}
