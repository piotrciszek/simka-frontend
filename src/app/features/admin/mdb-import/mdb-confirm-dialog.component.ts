import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';

export interface MdbConfirmDialogData {
  title: string;
  // Dodatkowa linia nad komunikatem, np. sezon i dzień z pliku
  details: string | null;
  message: string;
  // Etykieta mówi, co się stanie ("Nadpisz"), zamiast ogólnego "OK"
  confirmLabel: string;
}

// Jeden dialog dla obu potwierdzeń (nazwa pliku i nadpisanie danych) — różnią się tylko treścią.
// Zamyka się z wartością true (potwierdzenie) albo false/undefined (Anuluj, Esc, klik w tło).
@Component({
  selector: 'app-mdb-confirm-dialog',
  imports: [MatDialogModule, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content>
      @if (data.details) {
        <p>{{ data.details }}</p>
      }
      <p>{{ data.message }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <!-- Fokus na "Anuluj": przypadkowy Enter nie może nadpisać danych -->
      <button mat-button type="button" cdkFocusInitial [mat-dialog-close]="false">Anuluj</button>
      <button mat-flat-button type="button" [mat-dialog-close]="true">
        {{ data.confirmLabel }}
      </button>
    </mat-dialog-actions>
  `,
})
export class MdbConfirmDialogComponent {
  readonly data = inject<MdbConfirmDialogData>(MAT_DIALOG_DATA);
}
