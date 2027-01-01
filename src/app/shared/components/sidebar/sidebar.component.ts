import { Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { IsActiveMatchOptions, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatBottomSheet, MatBottomSheetModule } from '@angular/material/bottom-sheet';
import { NavGroup, NavLink, NavMenu } from '../../../core/constants/nav.model';
import { AuthService } from '../../../core/services/auth.service';
import { PlayoffService } from '../../../core/services/playoff.service';
import { TradeMachineService } from '../../../core/services/trade-machine.service';
import { MoreSheetComponent, MoreSheetSection } from './more-sheet.component';

interface SidebarMenus {
  desktop: NavMenu[];
  mobile: MobileMenu[];
}

interface MobileMenu {
  key: string;
  label: string;
  icon: string;
  links: NavLink[];
  groups?: NavGroup[];
}

const PUBLIC_MENU_LABELS: Record<string, string> = {
  league: 'Liga',
  teams: 'Drużyny',
  market: 'Transfery',
  statistics: 'Statystyki',
  history: 'Historia',
};

const PUBLIC_LINK_LABELS: Record<string, string> = {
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

const publicLink = (route: string): NavLink => {
  const label = PUBLIC_LINK_LABELS[route];
  if (!label) {
    throw new Error(`Brak etykiety publicznej dla trasy ${route}`);
  }
  return { label, route };
};

@Component({
  selector: 'app-sidebar',
  imports: [
    RouterLink,
    RouterLinkActive,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatBottomSheetModule,
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  readonly mode = input<'protected' | 'public'>('protected');
  private readonly authService = inject(AuthService);
  private readonly playoffService = inject(PlayoffService);
  private readonly tradeMachineService = inject(TradeMachineService);
  private readonly router = inject(Router);
  private readonly bottomSheet = inject(MatBottomSheet);
  private moreSections: MoreSheetSection[] = [];
  private readonly currentUser = toSignal(this.authService.currentUser$, {
    initialValue: this.authService.getCurrentUser(),
  });

  readonly menus = computed<SidebarMenus>(() => {
    const user = this.currentUser();
    const summaryReady = this.tradeMachineService.summaryReady();
    const myTeam: NavLink[] = [
      { label: 'Taktyka', route: '/team-tactics' },
      { label: 'Skład', route: '/rosters' },
    ];
    const admin: NavLink[] =
      user?.role === 'admin' || user?.role === 'komisz'
        ? [
            { label: 'Panel', route: '/admin-panel' },
            { label: 'Log aktywności', route: '/activity-log' },
            { label: 'Log ustawień', route: '/tactics-log' },
            { label: 'Generator wyników', route: '/dsg' },
            { label: 'Generuj statystyki', route: '/generate-stats' },
            { label: 'Import MDB', route: '/mdb-import' },
            { label: 'Przebudowa bazy', route: '/rebuild-player-db' },
          ]
        : [];
    const league: NavMenu = {
      key: 'league',
      label: 'Liga',
      links: [],
      groups: [
        {
          label: 'Rozgrywki',
          links: [
            { label: 'Tabela', route: '/standings' },
            { label: 'Tabela v2', route: '/standings-v2' },
            { label: 'Terminarz', route: '/schedule' },
          ],
        },
        ...(this.playoffService.playoffsAvailable()
          ? [
              {
                label: 'Play-offy',
                links: [
                  { label: 'Play-off', route: '/playoffs' },
                  { label: 'Liderzy play-off', route: '/playoff-leaders' },
                ],
              },
            ]
          : []),
        {
          label: 'Ludzie',
          links: [{ label: 'Lista GM', route: '/gm-list' }],
        },
      ],
    };
    league.links = league.groups?.flatMap(group => group.links) ?? [];
    const team: NavLink[] = [
      { label: 'Składy', route: '/team-rosters' },
      { label: 'Statystyki', route: '/team-statistics' },
      { label: 'Kontrakty', route: '/salary-info' },
      { label: 'Kontuzje', route: '/injury-reserve' },
    ];
    const market: NavLink[] = [
      { label: 'Transakcje', route: '/transactions' },
      { label: 'Wolni agenci', route: '/free-agents' },
      { label: 'Draft', route: '/draft-preview' },
    ];
    const statistics: NavLink[] = [
      { label: 'Liderzy', route: '/league-leaders' },
      { label: 'Nagrody', route: '/wm-awards' },
      { label: 'Atrybuty zawodników', route: '/compare-attributes' },
    ];
    const files: NavLink[] = [
      { label: 'CSV', route: '/csv-files' },
      { label: 'Porównanie CSV', route: '/csv-compare' },
      { label: 'PBP', route: '/pbp-files' },
      { label: 'Save', route: '/save-files' },
    ];
    const history: NavMenu = {
      key: 'history',
      label: 'Historia',
      links: [],
      groups: [
        {
          label: 'Drużyny',
          links: [
            { label: 'Wyniki sezonów', route: '/historical-team-performance' },
            { label: 'Rekordy drużynowe', route: '/team-records' },
            { label: 'Mistrzowie', route: '/past-champions' },
          ],
        },
        {
          label: 'Rekordy indywidualne',
          links: [
            { label: 'W meczu', route: '/player-game-records' },
            { label: 'W sezonie', route: '/player-season-records' },
            { label: 'W karierze', route: '/player-career-records' },
          ],
        },
        {
          label: 'Wyróżnienia',
          links: [
            { label: 'Hall of Fame', route: '/hall-of-fame' },
            { label: 'All-Star', route: '/allstar-winners' },
            { label: 'Numery 1 draftu', route: '/past-picks' },
          ],
        },
      ],
    };
    history.links = history.groups?.flatMap(group => group.links) ?? [];
    const synergy: NavLink[] =
      user?.role === 'admin' || user?.canAccessSynergy
        ? [
            { label: 'Sumy', route: '/advanced-stats' },
            { label: 'Średnie', route: '/advanced-statsp' },
            { label: 'Porównanie zawodników', route: '/compare-stats' },
            { label: 'Ranking strzelców', route: '/scorers-ranking' },
            { label: 'Trade Machine', route: '/trade-machine' },
            ...(summaryReady
              ? [{ label: 'Trade Machine Summary', route: '/trade-machine/summary' }]
              : []),
          ]
        : [];
    const desktop: NavMenu[] = [
      { key: 'my-team', label: 'Moja drużyna', links: myTeam },
      ...(admin.length ? [{ key: 'admin', label: 'Admin', links: admin }] : []),
      league,
      { key: 'teams', label: 'Drużyny', links: team },
      { key: 'market', label: 'Transfery', links: market },
      { key: 'statistics', label: 'Statystyki', links: statistics },
      history,
      { key: 'files', label: 'Pliki', links: files },
      ...(synergy.length ? [{ key: 'synergy', label: 'Synergy', links: synergy }] : []),
    ];
    const moreSections: MoreSheetSection[] = [
      ...(admin.length ? [{ key: 'admin', label: 'Admin', icon: 'settings', links: admin }] : []),
      { key: 'market', label: 'Transfery', icon: 'swap_horiz', links: market },
      {
        key: 'history',
        label: 'Historia',
        icon: 'history',
        links: history.links,
        groups: history.groups?.map(group => ({ label: group.label, links: group.links })),
      },
      { key: 'files', label: 'Pliki', icon: 'description', links: files },
      ...(synergy.length
        ? [
            {
              key: 'synergy',
              label: 'Synergy',
              icon: 'bolt',
              links: synergy,
            },
          ]
        : []),
    ];
    this.moreSections = moreSections;

    const publicKeys = new Set(['league', 'teams', 'market', 'statistics', 'history']);
    const publicDesktop = desktop
      .filter(menu => publicKeys.has(menu.key))
      .map(menu => {
        const toPublicRoute = (link: NavLink): NavLink => {
          const route = link.route.startsWith('/html/') ? link.route : `/html${link.route}`;
          return { ...link, ...publicLink(route) };
        };
        const groups = menu.groups
          ?.map(group => ({
            ...group,
            links: group.links.filter(link => link.route !== '/gm-list').map(toPublicRoute),
          }))
          .filter(group => group.links.length > 0);
        const links = (groups ? groups.flatMap(group => group.links) : menu.links)
          .filter(link => link.route !== '/compare-attributes')
          .map(link => (link.route.startsWith('/html/') ? link : toPublicRoute(link)));

        return {
          ...menu,
          label: PUBLIC_MENU_LABELS[menu.key] ?? menu.label,
          links,
          ...(groups ? { groups } : {}),
        };
      });

    const publicLeagueLinks: NavLink[] = [
      publicLink('/html/standings'),
      publicLink('/html/standings-v2'),
      publicLink('/html/schedule'),
      ...(this.playoffService.playoffsAvailable()
        ? [publicLink('/html/playoffs'), publicLink('/html/playoff-leaders')]
        : []),
    ];
    const publicMobile: MobileMenu[] = [
      {
        key: 'league',
        label: PUBLIC_MENU_LABELS['league'],
        icon: 'leaderboard',
        links: publicLeagueLinks,
      },
      {
        key: 'teams',
        label: PUBLIC_MENU_LABELS['teams'],
        icon: 'groups',
        links: [
          publicLink('/html/team-rosters'),
          publicLink('/html/team-statistics'),
          publicLink('/html/salary-info'),
          publicLink('/html/injury-reserve'),
        ],
      },
      {
        key: 'transfers',
        label: PUBLIC_MENU_LABELS['market'],
        icon: 'swap_horiz',
        links: [
          publicLink('/html/transactions'),
          publicLink('/html/free-agents'),
          publicLink('/html/draft-preview'),
        ],
      },
      {
        key: 'statistics',
        label: PUBLIC_MENU_LABELS['statistics'],
        icon: 'bar_chart',
        links: [publicLink('/html/league-leaders'), publicLink('/html/wm-awards')],
      },
      {
        key: 'history',
        label: PUBLIC_MENU_LABELS['history'],
        icon: 'history',
        links: [
          publicLink('/html/historical-team-performance'),
          publicLink('/html/team-records'),
          publicLink('/html/past-champions'),
          publicLink('/html/player-game-records'),
          publicLink('/html/player-season-records'),
          publicLink('/html/player-career-records'),
          publicLink('/html/hall-of-fame'),
          publicLink('/html/allstar-winners'),
          publicLink('/html/past-picks'),
        ],
        groups: [
          {
            label: 'Drużyny',
            links: [
              publicLink('/html/historical-team-performance'),
              publicLink('/html/team-records'),
              publicLink('/html/past-champions'),
            ],
          },
          {
            label: 'Rekordy indywidualne',
            links: [
              publicLink('/html/player-game-records'),
              publicLink('/html/player-season-records'),
              publicLink('/html/player-career-records'),
            ],
          },
          {
            label: 'Wyróżnienia',
            links: [
              publicLink('/html/hall-of-fame'),
              publicLink('/html/allstar-winners'),
              publicLink('/html/past-picks'),
            ],
          },
        ],
      },
    ];

    const menus: SidebarMenus = {
      desktop: this.mode() === 'public' ? publicDesktop : desktop,
      mobile:
        this.mode() === 'public'
          ? publicMobile
          : [
              {
                key: 'my-team',
                label: 'Mój zespół',
                icon: 'sports_basketball',
                links: myTeam,
              },
              { key: 'league', label: 'Liga', icon: 'leaderboard', links: league.links },
              { key: 'teams', label: 'Drużyny', icon: 'groups', links: team },
              { key: 'statistics', label: 'Statystyki', icon: 'bar_chart', links: statistics },
              {
                key: 'more',
                label: 'Więcej',
                icon: 'more_horiz',
                links: moreSections.flatMap(
                  section => section.groups?.flatMap(group => group.links) ?? section.links,
                ),
              },
            ],
    };
    return menus;
  });

  private readonly activeMatchOptions: IsActiveMatchOptions = {
    paths: 'subset',
    queryParams: 'ignored',
    fragment: 'ignored',
    matrixParams: 'ignored',
  };

  isActive(links: NavLink[]): boolean {
    return links.some(link => this.router.isActive(link.route, this.activeMatchOptions));
  }

  openMoreSheet(): void {
    const currentSection = this.moreSections.find(section =>
      (section.groups?.flatMap(group => group.links) ?? section.links).some(link =>
        this.router.isActive(link.route, this.activeMatchOptions),
      ),
    );
    const role = this.currentUser()?.role;
    const defaultSection =
      currentSection?.key ??
      (role === 'admin' || role === 'komisz'
        ? (this.moreSections.find(section => section.key === 'admin')?.key ?? null)
        : null);

    this.bottomSheet.open(MoreSheetComponent, {
      data: { sections: this.moreSections, defaultSection },
      ariaLabel: 'Panel Więcej',
      maxHeight: '85dvh',
      hasBackdrop: true,
      disableClose: false,
      closeOnNavigation: true,
      panelClass: 'more-bottom-sheet',
    });
  }
}
