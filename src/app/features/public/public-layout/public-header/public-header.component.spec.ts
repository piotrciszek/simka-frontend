import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';

import { PlayoffService } from '../../../../core/services/playoff.service';
import { PublicHeaderComponent } from './public-header.component';

describe('PublicHeaderComponent', () => {
  let component: PublicHeaderComponent;
  let fixture: ComponentFixture<PublicHeaderComponent>;
  const playoffsAvailable = signal(true);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PublicHeaderComponent],
      providers: [provideRouter([]), { provide: PlayoffService, useValue: { playoffsAvailable } }],
    }).compileComponents();

    fixture = TestBed.createComponent(PublicHeaderComponent);
    component = fixture.componentInstance;
    playoffsAvailable.set(true);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should link the logo to the public standings page accessibly', () => {
    fixture.detectChanges();

    const logo = fixture.nativeElement.querySelector('.logo') as HTMLAnchorElement;

    expect(logo.getAttribute('href')).toBe('/html/standings');
    expect(logo.getAttribute('aria-label')).toBe('Strona główna');
    expect(logo.getAttribute('title')).toBe('Strona główna');
  });

  it('should keep the theme control beside the login action', () => {
    fixture.detectChanges();

    const actions = fixture.nativeElement.querySelector('.header-actions') as HTMLElement;
    const themeButton = actions.querySelector('.theme-trigger');
    const loginLink = actions.querySelector('.login-btn');

    expect(themeButton).not.toBeNull();
    expect(loginLink).not.toBeNull();
    expect(
      themeButton!.compareDocumentPosition(loginLink!) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('should retain the existing navigation menus for mobile', () => {
    expect(component.menus().map(menu => menu.label)).toEqual([
      'Roster',
      'Season',
      'Playoffs',
      'History',
    ]);
  });
});
