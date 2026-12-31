import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

import { PlayoffService } from '../../../core/services/playoff.service';
import { SidebarComponent } from './sidebar.component';

describe('SidebarComponent', () => {
  let component: SidebarComponent;
  let fixture: ComponentFixture<SidebarComponent>;
  const playoffsAvailable = signal(false);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [
        provideHttpClient(),
        provideRouter([]),
        { provide: PlayoffService, useValue: { playoffsAvailable } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarComponent);
    component = fixture.componentInstance;
    playoffsAvailable.set(false);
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

  it('should expose all public pages and hide the playoff group when unavailable', () => {
    fixture.componentRef.setInput('mode', 'public');
    fixture.detectChanges();

    const menus = component.menus().desktop;
    const routes = menus.flatMap(menu => menu.groups?.flatMap(group => group.links) ?? menu.links);
    const league = menus.find(menu => menu.key === 'league');

    expect(routes).toHaveLength(21);
    expect(routes.every(link => link.route.startsWith('/html/'))).toBe(true);
    expect(league?.groups?.map(group => group.label)).toEqual(['Rozgrywki']);
    expect(fixture.nativeElement.querySelector('.mobile-navigation')).toBeNull();
  });

  it('should add the playoff group and links when playoffs are available', () => {
    fixture.componentRef.setInput('mode', 'public');
    playoffsAvailable.set(true);
    fixture.detectChanges();

    const menus = component.menus().desktop;
    const routes = menus.flatMap(menu => menu.groups?.flatMap(group => group.links) ?? menu.links);
    const league = menus.find(menu => menu.key === 'league');
    const publicRoutes = [
      '/html/standings',
      '/html/standings-v2',
      '/html/schedule',
      '/html/playoffs',
      '/html/playoff-leaders',
      '/html/team-rosters',
      '/html/team-statistics',
      '/html/salary-info',
      '/html/injury-reserve',
      '/html/transactions',
      '/html/free-agents',
      '/html/draft-preview',
      '/html/league-leaders',
      '/html/wm-awards',
      '/html/historical-team-performance',
      '/html/team-records',
      '/html/past-champions',
      '/html/player-game-records',
      '/html/player-season-records',
      '/html/player-career-records',
      '/html/hall-of-fame',
      '/html/allstar-winners',
      '/html/past-picks',
    ];

    expect(routes).toHaveLength(23);
    expect(routes.map(link => link.route).sort()).toEqual(publicRoutes.sort());
    expect(league?.groups?.map(group => group.label)).toEqual(['Rozgrywki', 'Play-offy']);
    expect(routes.map(link => link.label)).toContain('Salary Information');
  });
});
