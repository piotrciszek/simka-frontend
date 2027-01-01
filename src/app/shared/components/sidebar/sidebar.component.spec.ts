import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { PlayoffService } from '../../../core/services/playoff.service';
import { AuthService } from '../../../core/services/auth.service';
import { SidebarComponent } from './sidebar.component';

describe('SidebarComponent', () => {
  let component: SidebarComponent;
  let fixture: ComponentFixture<SidebarComponent>;
  const playoffsAvailable = signal(false);
  const currentUser = {
    id: 1,
    username: 'komisz',
    role: 'komisz',
    isActive: true,
    mustChangePassword: false,
    canAccessSynergy: true,
    createdAt: '',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [
        provideHttpClient(),
        provideRouter([]),
        { provide: PlayoffService, useValue: { playoffsAvailable } },
        {
          provide: AuthService,
          useValue: {
            currentUser$: of(currentUser),
            getCurrentUser: () => currentUser,
          },
        },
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

  it('should show five protected mobile navigation positions with icons', () => {
    fixture.detectChanges();

    const triggers = [
      ...fixture.nativeElement.querySelectorAll('.mobile-navigation .navigation-trigger'),
    ] as HTMLElement[];
    const labels = triggers.map(trigger => trigger.getAttribute('aria-label'));
    const icons = triggers.map(trigger => trigger.querySelector('mat-icon')?.textContent?.trim());

    expect(labels).toEqual(['Mój zespół', 'Liga', 'Drużyny', 'Statystyki', 'Więcej']);
    expect(icons).toEqual([
      'sports_basketball',
      'leaderboard',
      'groups',
      'bar_chart',
      'more_horiz',
    ]);
    expect(fixture.nativeElement.querySelector('.desktop-navigation mat-icon')).toBeNull();
  });

  it('should expose all 43 protected menu pages in the widest mobile configuration', () => {
    playoffsAvailable.set(true);
    fixture.detectChanges();

    const routes = component.menus().mobile.flatMap(menu => menu.links.map(link => link.route));
    expect(new Set(routes).size).toBe(43);
  });

  it('should keep Home in the navbar and remove the old Start mobile position', () => {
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
      [...fixture.nativeElement.querySelectorAll('.mobile-navigation .navigation-trigger')].some(
        (trigger: HTMLElement) => trigger.textContent?.trim() === 'Start',
      ),
    ).toBe(false);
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
    expect(fixture.nativeElement.querySelector('.mobile-navigation')).not.toBeNull();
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

  it('should expose five public mobile positions with the public routes', () => {
    fixture.componentRef.setInput('mode', 'public');
    playoffsAvailable.set(false);
    fixture.detectChanges();

    const triggers = [
      ...fixture.nativeElement.querySelectorAll('.mobile-navigation .navigation-trigger'),
    ] as HTMLElement[];
    const menus = component.menus().mobile;
    const routes = menus.flatMap(menu => menu.links.map(link => link.route));

    expect(triggers.map(trigger => trigger.getAttribute('aria-label'))).toEqual([
      'Liga',
      'Drużyny',
      'Transfery',
      'Statystyki',
      'Historia',
    ]);
    expect(triggers.map(trigger => trigger.querySelector('mat-icon')?.textContent?.trim())).toEqual(
      ['leaderboard', 'groups', 'swap_horiz', 'bar_chart', 'history'],
    );
    expect(routes).toHaveLength(21);
    expect(routes.every(link => link.startsWith('/html/'))).toBe(true);
    expect(routes).not.toContain('/html/playoffs');
    expect(routes).not.toContain('/html/playoff-leaders');
  });

  it('should add playoff links to the public Liga menu without leaving empty positions', () => {
    fixture.componentRef.setInput('mode', 'public');
    playoffsAvailable.set(true);
    fixture.detectChanges();

    const menus = component.menus().mobile;
    const league = menus.find(menu => menu.key === 'league');
    const routes = menus.flatMap(menu => menu.links.map(link => link.route));

    expect(league?.links.map(link => link.label)).toEqual([
      'Tabela',
      'Tabela v2',
      'Terminarz',
      'Play-off',
      'Liderzy play-off',
    ]);
    expect(routes).toHaveLength(23);
  });
});
