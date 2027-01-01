import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ThemeService, Theme } from '../../../../core/services/theme.service';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';

@Component({
  selector: 'app-public-header',
  standalone: true,
  imports: [CommonModule, RouterModule, MatButtonModule, MatIconModule, MatMenuModule],
  templateUrl: './public-header.component.html',
  styleUrl: './public-header.component.scss',
})
export class PublicHeaderComponent {
  themeService = inject(ThemeService);

  themes: { value: Theme; label: string; icon: string }[] = [
    { value: 'dark', label: 'Ciemny', icon: 'dark_mode' },
    { value: 'light', label: 'Jasny', icon: 'light_mode' },
    { value: 'retro', label: 'Retro', icon: 'sports_basketball' },
  ];

  get currentThemeIcon(): string {
    return (
      this.themes.find(theme => theme.value === this.themeService.currentTheme())?.icon ??
      'contrast'
    );
  }

  setTheme(theme: Theme): void {
    this.themeService.setTheme(theme);
  }
}
