import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { MdbService } from './mdb.service';

describe('MdbService', () => {
  let service: MdbService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(MdbService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('wysyła extract pod /mdb/extract z przekazanym body', () => {
    service.extract({ includeCsv: false }).subscribe();

    const request = http.expectOne(`${environment.apiUrl}/mdb/extract`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ includeCsv: false });
    request.flush({});
  });

  it('wysyła import pod /mdb/import z przekazanym body', () => {
    service.importExtraction({ extractionId: 'id', confirmOverwrite: true }).subscribe();

    const request = http.expectOne(`${environment.apiUrl}/mdb/import`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ extractionId: 'id', confirmOverwrite: true });
    request.flush({});
  });

  it('pyta o status importu i o bieżący import', () => {
    service.getImport(5).subscribe();
    service.getCurrentImport().subscribe();

    expect(http.expectOne(`${environment.apiUrl}/mdb/imports/5`).request.method).toBe('GET');
    expect(http.expectOne(`${environment.apiUrl}/mdb/imports/current`).request.method).toBe('GET');
  });
});
