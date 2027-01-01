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
  private readonly router = inject(Router);
  private readonly bottomSheet = inject(MatBottomSheet);
  private moreSections: MoreSheetSection[] = [];
  private readonly currentUser = toSignal(this.authService.currentUser$, {
    initialValue: this.authService.getCurrentUser(),
  });

  readonly menus = computed<SidebarMenus>(() => {
    const user = this.currentUser();
    const myTeam: NavLink[] = [
      { label: 'Taktyka', route: '/team-tactics' },
      { label: 'Rosters', route: '/rosters' },
    ];
    const admin: NavLink[] =
      user?.role === 'admin' || user?.role === 'komisz'
        ? [
            { label: 'Panel Admina', route: '/admin-panel' },
            { label: 'Log aktywności', route: '/activity-log' },
            { label: 'Log ustawień', route: '/tactics-log' },
            { label: 'Day Score Generator', route: '/dsg' },
            { label: 'Generuj statystyki', route: '/generate-stats' },
            { label: 'Przebudowa bazy graczy', route: '/rebuild-player-db' },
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
            { label: 'Standings', route: '/standings' },
            { label: 'Standings v2', route: '/standings-v2' },
            { label: 'Schedule', route: '/schedule' },
          ],
        },
        ...(this.playoffService.playoffsAvailable()
          ? [
              {
                label: 'Play-offy',
                links: [
                  { label: 'Play-offs', route: '/playoffs' },
                  { label: 'Play-off Leaders', route: '/playoff-leaders' },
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
      { label: 'Team Rosters', route: '/team-rosters' },
      { label: 'Team Statistics', route: '/team-statistics' },
      { label: 'Salary Information', route: '/salary-info' },
      { label: 'Injury Reserve', route: '/injury-reserve' },
    ];
    const market: NavLink[] = [
      { label: 'Transactions', route: '/transactions' },
      { label: 'Free Agents', route: '/free-agents' },
      { label: 'Draft Preview', route: '/draft-preview' },
    ];
    const statistics: NavLink[] = [
      { label: 'League Leaders', route: '/league-leaders' },
      { label: 'WM Awards', route: '/wm-awards' },
      { label: 'Porównaj atrybuty graczy', route: '/compare-attributes' },
    ];
    const files: NavLink[] = [
      { label: 'Pliki CSV', route: '/csv-files' },
      { label: 'Porównanie CSV', route: '/csv-compare' },
      { label: 'Pliki PBP', route: '/pbp-files' },
      { label: 'Pliki Save', route: '/save-files' },
    ];
    const history: NavMenu = {
      key: 'history',
      label: 'Historia',
      links: [],
      groups: [
        {
          label: 'Drużyny',
          links: [
            { label: 'Historical Team Performance', route: '/historical-team-performance' },
            { label: 'Team Records', route: '/team-records' },
            { label: 'Past Champions', route: '/past-champions' },
          ],
        },
        {
          label: 'Rekordy graczy',
          links: [
            { label: 'Player Game Records', route: '/player-game-records' },
            { label: 'Player Season Records', route: '/player-season-records' },
            { label: 'Player Career Records', route: '/player-career-records' },
          ],
        },
        {
          label: 'Wyróżnienia',
          links: [
            { label: 'Hall of Fame', route: '/hall-of-fame' },
            { label: 'All-Star Weekend Winners', route: '/allstar-winners' },
            { label: 'Past #1 Overall Picks', route: '/past-picks' },
          ],
        },
      ],
    };
    history.links = history.groups?.flatMap(group => group.links) ?? [];
    const synergy: NavLink[] =
      user?.role === 'admin' || user?.canAccessSynergy
        ? [
            { label: 'Statystyki sumy', route: '/advanced-stats' },
            { label: 'Statystyki per game', route: '/advanced-statsp' },
            { label: 'Porównaj statystyki graczy', route: '/compare-stats' },
            { label: 'Ranking scorerów', route: '/scorers-ranking' },
            { label: 'Trade Machine', route: '/trade-machine' },
          ]
        : [];
    const desktop: NavMenu[] = [
      { key: 'my-team', label: 'Moja drużyna', links: myTeam },
      ...(admin.length ? [{ key: 'admin', label: 'Admin', links: admin }] : []),
      league,
      { key: 'teams', label: 'Drużyny', links: team },
      { key: 'market', label: 'Rynek', links: market },
      { key: 'statistics', label: 'Statystyki', links: statistics },
      history,
      { key: 'files', label: 'Pliki', links: files },
      ...(synergy.length ? [{ key: 'synergy', label: 'Synergy', links: synergy }] : []),
    ];
    const moreSections: MoreSheetSection[] = [
      ...(admin.length ? [{ key: 'admin', label: 'Admin', icon: 'settings', links: admin }] : []),
      { key: 'market', label: 'Rynek', icon: 'swap_horiz', links: market },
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
              links: [
                ...synergy,
                { label: 'Trade Machine Summary', route: '/trade-machine/summary' },
              ],
            },
          ]
        : []),
    ];
    this.moreSections = moreSections;

    const publicKeys = new Set(['league', 'teams', 'market', 'statistics', 'history']);
    const publicDesktop = desktop
      .filter(menu => publicKeys.has(menu.key))
      .map(menu => {
        const toPublicRoute = (link: NavLink): NavLink => ({
          ...link,
          route: `/html${link.route}`,
        });
        const groups = menu.groups
          ?.map(group => ({
            ...group,
            links: group.links.filter(link => link.route !== '/gm-list').map(toPublicRoute),
          }))
          .filter(group => group.links.length > 0);
        const links = (groups ? groups.flatMap(group => group.links) : menu.links)
          .filter(link => link.route !== '/compare-attributes')
          .map(link => (link.route.startsWith('/html/') ? link : toPublicRoute(link)));

        return { ...menu, links, ...(groups ? { groups } : {}) };
      });

    const publicLeagueLinks: NavLink[] = [
      { label: 'Tabela', route: '/html/standings' },
      { label: 'Tabela v2', route: '/html/standings-v2' },
      { label: 'Terminarz', route: '/html/schedule' },
      ...(this.playoffService.playoffsAvailable()
        ? [
            { label: 'Play-off', route: '/html/playoffs' },
            { label: 'Liderzy play-off', route: '/html/playoff-leaders' },
          ]
        : []),
    ];
    const publicMobile: MobileMenu[] = [
      {
        key: 'league',
        label: 'Liga',
        icon: 'leaderboard',
        links: publicLeagueLinks,
      },
      {
        key: 'teams',
        label: 'Drużyny',
        icon: 'groups',
        links: [
          { label: 'Składy', route: '/html/team-rosters' },
          { label: 'Statystyki', route: '/html/team-statistics' },
          { label: 'Kontrakty', route: '/html/salary-info' },
          { label: 'Kontuzje', route: '/html/injury-reserve' },
        ],
      },
      {
        key: 'transfers',
        label: 'Transfery',
        icon: 'swap_horiz',
        links: [
          { label: 'Transakcje', route: '/html/transactions' },
          { label: 'Wolni agenci', route: '/html/free-agents' },
          { label: 'Draft', route: '/html/draft-preview' },
        ],
      },
      {
        key: 'statistics',
        label: 'Statystyki',
        icon: 'bar_chart',
        links: [
          { label: 'Liderzy', route: '/html/league-leaders' },
          { label: 'Nagrody', route: '/html/wm-awards' },
        ],
      },
      {
        key: 'history',
        label: 'Historia',
        icon: 'history',
        links: [
          { label: 'Wyniki sezonów', route: '/html/historical-team-performance' },
          { label: 'Rekordy drużynowe', route: '/html/team-records' },
          { label: 'Mistrzowie', route: '/html/past-champions' },
          { label: 'W meczu', route: '/html/player-game-records' },
          { label: 'W sezonie', route: '/html/player-season-records' },
          { label: 'W karierze', route: '/html/player-career-records' },
          { label: 'Hall of Fame', route: '/html/hall-of-fame' },
          { label: 'All-Star', route: '/html/allstar-winners' },
          { label: 'Numery 1 draftu', route: '/html/past-picks' },
        ],
        groups: [
          {
            label: 'Drużyny',
            links: [
              { label: 'Wyniki sezonów', route: '/html/historical-team-performance' },
              { label: 'Rekordy drużynowe', route: '/html/team-records' },
              { label: 'Mistrzowie', route: '/html/past-champions' },
            ],
          },
          {
            label: 'Rekordy indywidualne',
            links: [
              { label: 'W meczu', route: '/html/player-game-records' },
              { label: 'W sezonie', route: '/html/player-season-records' },
              { label: 'W karierze', route: '/html/player-career-records' },
            ],
          },
          {
            label: 'Wyróżnienia',
            links: [
              { label: 'Hall of Fame', route: '/html/hall-of-fame' },
              { label: 'All-Star', route: '/html/allstar-winners' },
              { label: 'Numery 1 draftu', route: '/html/past-picks' },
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
