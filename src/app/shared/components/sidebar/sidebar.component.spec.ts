import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { SidebarComponent } from './sidebar.component';

describe('SidebarComponent', () => {
  let component: SidebarComponent;
  let fixture: ComponentFixture<SidebarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show only the more icon in mobile navigation', () => {
    fixture.detectChanges();

    const icons = fixture.nativeElement.querySelectorAll('mat-icon');

    expect(icons.length).toBe(1);
    expect(icons[0].textContent.trim()).toBe('more_horiz');
    expect(fixture.nativeElement.querySelector('.desktop-navigation mat-icon')).toBeNull();
  });

  it('should remove Start from desktop and keep it in mobile navigation', () => {
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('.desktop-navigation a.navigation-trigger'),
    ).toBeNull();
    expect(
      [...fixture.nativeElement.querySelectorAll('.desktop-navigation .navigation-trigger')].some(
        (trigger: HTMLElement) => trigger.textContent?.trim() === 'Start',
      ),
    ).toBe(false);
    expect(
      fixture.nativeElement
        .querySelector('.mobile-navigation a.navigation-trigger')
        ?.getAttribute('href'),
    ).toBe('/home');
  });
});
