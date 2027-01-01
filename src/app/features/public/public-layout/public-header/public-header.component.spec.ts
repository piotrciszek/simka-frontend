import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PublicHeaderComponent } from './public-header.component';

describe('PublicHeaderComponent', () => {
  let component: PublicHeaderComponent;
  let fixture: ComponentFixture<PublicHeaderComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PublicHeaderComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(PublicHeaderComponent);
    component = fixture.componentInstance;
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

  it('should not render the old public dropdown navigation', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.nav')).toBeNull();
    expect(fixture.nativeElement.querySelector('.nav-btn')).toBeNull();
    expect(fixture.nativeElement.querySelector('.dropdown')).toBeNull();
  });
});
