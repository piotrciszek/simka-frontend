import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { PlayoffService } from '../../../core/services/playoff.service';
import { AuthService } from '../../../core/services/auth.service';
import { TradeMachineService } from '../../../core/services/trade-machine.service';
import { SidebarComponent } from './sidebar.component';

describe('SidebarComponent', () => {
  let component: SidebarComponent;
  let fixture: ComponentFixture<SidebarComponent>;
  let tradeMachineService: TradeMachineService;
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
    tradeMachineService = TestBed.inject(TradeMachineService);
    tradeMachineService.setSummaryReady(false);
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

  it('should use the configured Polish labels in protected desktop and mobile menus', () => {
    playoffsAvailable.set(true);
    fixture.detectChanges();

    const menus = component.menus();
    const desktopLinks = menus.desktop.flatMap(
      menu => menu.groups?.flatMap(group => group.links) ?? menu.links,
    );
    const mobileLinks = menus.mobile.flatMap(menu => menu.links);
    const expectedLabels = {
      '/team-tactics': 'Taktyka',
      '/rosters': 'Skład',
      '/admin-panel': 'Panel',
      '/activity-log': 'Log aktywności',
      '/tactics-log': 'Log ustawień',
      '/dsg': 'Generator wyników',
      '/generate-stats': 'Generuj statystyki',
      '/rebuild-player-db': 'Przebudowa bazy',
      '/standings': 'Tabela',
      '/standings-v2': 'Tabela v2',
      '/schedule': 'Terminarz',
      '/playoffs': 'Play-off',
      '/playoff-leaders': 'Liderzy play-off',
      '/gm-list': 'Lista GM',
      '/team-rosters': 'Składy',
      '/team-statistics': 'Statystyki',
      '/salary-info': 'Kontrakty',
      '/injury-reserve': 'Kontuzje',
      '/transactions': 'Transakcje',
      '/free-agents': 'Wolni agenci',
      '/draft-preview': 'Draft',
      '/league-leaders': 'Liderzy',
      '/wm-awards': 'Nagrody',
      '/compare-attributes': 'Atrybuty zawodników',
      '/historical-team-performance': 'Wyniki sezonów',
      '/team-records': 'Rekordy drużynowe',
      '/past-champions': 'Mistrzowie',
      '/player-game-records': 'W meczu',
      '/player-season-records': 'W sezonie',
      '/player-career-records': 'W karierze',
      '/hall-of-fame': 'Hall of Fame',
      '/allstar-winners': 'All-Star',
      '/past-picks': 'Numery 1 draftu',
      '/csv-files': 'CSV',
      '/csv-compare': 'Porównanie CSV',
      '/pbp-files': 'PBP',
      '/save-files': 'Save',
      '/advanced-stats': 'Sumy',
      '/advanced-statsp': 'Średnie',
      '/compare-stats': 'Porównanie zawodników',
      '/scorers-ranking': 'Ranking strzelców',
      '/trade-machine': 'Trade Machine',
    };
    const labelsByRoute = (links: { route: string; label: string }[]) =>
      Object.fromEntries(links.map(({ route, label }) => [route, label]));

    expect(labelsByRoute(desktopLinks)).toMatchObject(expectedLabels);
    expect(labelsByRoute(mobileLinks)).toMatchObject(expectedLabels);
    expect(menus.desktop.find(menu => menu.key === 'my-team')?.label).toBe('Moja drużyna');
    expect(menus.mobile.find(menu => menu.key === 'my-team')?.label).toBe('Mój zespół');
    expect(menus.desktop.find(menu => menu.key === 'market')?.label).toBe('Transfery');
    expect(
      menus.desktop.find(menu => menu.key === 'history')?.groups?.map(group => group.label),
    ).toEqual(['Drużyny', 'Rekordy indywidualne', 'Wyróżnienia']);
  });

  it('should expose all 42 protected menu pages before a Trade Machine result is ready', () => {
    playoffsAvailable.set(true);
    fixture.detectChanges();

    const routes = component.menus().mobile.flatMap(menu => menu.links.map(link => link.route));
    expect(new Set(routes).size).toBe(42);
  });

  it('should hide Trade Machine Summary from desktop and mobile menus until the result is ready', () => {
    fixture.detectChanges();

    const menus = component.menus();
    const desktopLinks = menus.desktop.flatMap(
      menu => menu.groups?.flatMap(group => group.links) ?? menu.links,
    );
    const mobileLinks = menus.mobile.flatMap(menu => menu.links);

    expect(desktopLinks.some(link => link.route === '/trade-machine/summary')).toBe(false);
    expect(mobileLinks.some(link => link.route === '/trade-machine/summary')).toBe(false);
  });

  it('should show Trade Machine Summary in both menus when the result becomes ready', () => {
    tradeMachineService.setSummaryReady(true);
    fixture.detectChanges();

    const menus = component.menus();
    const desktopLinks = menus.desktop.flatMap(
      menu => menu.groups?.flatMap(group => group.links) ?? menu.links,
    );
    const mobileLinks = menus.mobile.flatMap(menu => menu.links);

    expect(desktopLinks.some(link => link.route === '/trade-machine/summary')).toBe(true);
    expect(mobileLinks.some(link => link.route === '/trade-machine/summary')).toBe(true);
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
    expect(routes.map(link => link.label)).toContain('Kontrakty');
  });

  it('should use the same Polish labels in public desktop and mobile menus', () => {
    fixture.componentRef.setInput('mode', 'public');
    playoffsAvailable.set(true);
    fixture.detectChanges();

    const menus = component.menus();
    const desktopLinks = menus.desktop.flatMap(
      menu => menu.groups?.flatMap(group => group.links) ?? menu.links,
    );
    const mobileLinks = menus.mobile.flatMap(menu => menu.links);
    const expectedLabels = {
      '/html/standings': 'Tabela',
      '/html/standings-v2': 'Tabela v2',
      '/html/schedule': 'Terminarz',
      '/html/playoffs': 'Play-off',
      '/html/playoff-leaders': 'Liderzy play-off',
      '/html/team-rosters': 'Składy',
      '/html/team-statistics': 'Statystyki',
      '/html/salary-info': 'Kontrakty',
      '/html/injury-reserve': 'Kontuzje',
      '/html/transactions': 'Transakcje',
      '/html/free-agents': 'Wolni agenci',
      '/html/draft-preview': 'Draft',
      '/html/league-leaders': 'Liderzy',
      '/html/wm-awards': 'Nagrody',
      '/html/historical-team-performance': 'Wyniki sezonów',
      '/html/team-records': 'Rekordy drużynowe',
      '/html/past-champions': 'Mistrzowie',
      '/html/player-game-records': 'W meczu',
      '/html/player-season-records': 'W sezonie',
      '/html/player-career-records': 'W karierze',
      '/html/hall-of-fame': 'Hall of Fame',
      '/html/allstar-winners': 'All-Star',
      '/html/past-picks': 'Numery 1 draftu',
    };
    const labelsByRoute = (links: { route: string; label: string }[]) =>
      Object.fromEntries(links.map(({ route, label }) => [route, label]));

    expect(labelsByRoute(desktopLinks)).toEqual(expectedLabels);
    expect(labelsByRoute(mobileLinks)).toEqual(expectedLabels);
    expect(menus.desktop.map(menu => menu.label)).toEqual([
      'Liga',
      'Drużyny',
      'Transfery',
      'Statystyki',
      'Historia',
    ]);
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
