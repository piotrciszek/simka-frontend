// Kontrakty POST /mdb/extract i POST /mdb/import — odpowiadają typom z backendu
// (routes/mdb.ts, services/mdbImportService.ts)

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

export interface MdbImportResponse extends MdbSeasonInfo {
  message: string;
  // Dzień ostatniego rozegranego meczu — to nie to samo co seasonDay
  lastPlayedDay: number | null;
  teams: number;
  games: number;
  backupDirectory: string | null;
}
