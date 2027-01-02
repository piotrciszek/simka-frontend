import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  MdbCurrentImportResponse,
  MdbExtractRequest,
  MdbExtractResponse,
  MdbImportAccepted,
  MdbImportDetails,
  MdbImportRequest,
} from '../models/mdb.model';

@Injectable({ providedIn: 'root' })
export class MdbService {
  private http = inject(HttpClient);
  // Bez prefiksu /api — trasy MDB w backendzie są starsze niż ta konwencja.
  // Dlatego strona nazywa się /mdb-import, żeby nie kolidować z /mdb/* na produkcji.
  private apiUrl = environment.apiUrl;

  extract(request: MdbExtractRequest): Observable<MdbExtractResponse> {
    return this.http.post<MdbExtractResponse>(`${this.apiUrl}/mdb/extract`, request);
  }

  importExtraction(request: MdbImportRequest): Observable<MdbImportAccepted> {
    return this.http.post<MdbImportAccepted>(`${this.apiUrl}/mdb/import`, request);
  }

  getImport(importId: number): Observable<MdbImportDetails> {
    return this.http.get<MdbImportDetails>(`${this.apiUrl}/mdb/imports/${importId}`);
  }

  getCurrentImport(): Observable<MdbCurrentImportResponse> {
    return this.http.get<MdbCurrentImportResponse>(`${this.apiUrl}/mdb/imports/current`);
  }
}
