import { Injectable, signal } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PlayoffService {
  // true gdy oba pliki play-offs są dostępne na serwerze
  playoffsAvailable = signal(false);

  constructor() {
    this.checkAvailability();
  }

  private async checkAvailability(): Promise<void> {
    // fetch() zamiast HttpClient — omija jwtInterceptor, więc błąd 404/401
    // nie spowoduje przypadkowego wylogowania użytkownika
    try {
      const [playoffsAvailable, leadersAvailable] = await Promise.all([
        this.fileExists(`${environment.apiUrl}/uploads/html/playoffs.htm`),
        this.fileExists(`${environment.apiUrl}/uploads/html/playoffleaders.htm`),
      ]);
      this.playoffsAvailable.set(playoffsAvailable && leadersAvailable);
    } catch {
      this.playoffsAvailable.set(false);
    }
  }

  private async fileExists(url: string): Promise<boolean> {
    const response = await fetch(url);
    if (!response.ok) return false;

    const content = await response.text();
    return !/<app-root\b/i.test(content);
  }
}
