import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    localStorage.removeItem('simbasket-theme');
    document.documentElement.className = '';
    document.documentElement.style.removeProperty('color-scheme');
    document.body.className = '';

    TestBed.configureTestingModule({});
    service = TestBed.inject(ThemeService);
  });

  afterEach(() => {
    localStorage.removeItem('simbasket-theme');
    document.documentElement.className = '';
    document.documentElement.style.removeProperty('color-scheme');
    document.body.className = '';
  });

  it('sets and persists the selected color scheme on the document root', () => {
    service.setTheme('light');

    expect(document.documentElement.style.colorScheme).toBe('light');
    expect(document.documentElement.classList.contains('theme-light')).toBe(true);
    expect(localStorage.getItem('simbasket-theme')).toBe('light');

    const restoredService = new ThemeService();

    expect(restoredService.currentTheme()).toBe('light');
    expect(document.documentElement.style.colorScheme).toBe('light');

    service.setTheme('dark');

    expect(document.documentElement.style.colorScheme).toBe('dark');
    expect(document.documentElement.classList.contains('theme-dark')).toBe(true);
    expect(localStorage.getItem('simbasket-theme')).toBe('dark');
  });
});
