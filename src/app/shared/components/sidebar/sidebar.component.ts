import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { IsActiveMatchOptions, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { NavLink, NavMenu } from '../../../core/constants/nav.model';
import { AuthService } from '../../../core/services/auth.service';
import { PlayoffService } from '../../../core/services/playoff.service';

interface SidebarMenu extends NavMenu {
  icon: string;
}

interface SidebarMenus {
  desktop: SidebarMenu[];
  mobile: SidebarMenu[];
}

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, MatButtonModule, MatIconModule, MatMenuModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent {
  private readonly authService = inject(AuthService);
  private readonly playoffService = inject(PlayoffService);
  private readonly router = inject(Router);
  private readonly currentUser = toSignal(this.authService.currentUser$, {
    initialValue: this.authService.getCurrentUser(),
  });

  readonly menus = computed<SidebarMenus>(() => {
    const user = this.currentUser();
    const home: NavLink[] = [{ label: 'Home', route: '/home' }];
    const management: NavLink[] = [
      { label: 'Taktyka', route: '/team-tactics' },
      { label: 'Rosters', route: '/rosters' },
      { label: 'Lista GM', route: '/gm-list' },
    ];
    const team: NavLink[] = [
      { label: 'Team Rosters', route: '/team-rosters' },
      { label: 'Team Statistics', route: '/team-statistics' },
      { label: 'Salary Information', route: '/salary-info' },
      { label: 'Injury Reserve', route: '/injury-reserve' },
    ];
    const files: NavLink[] = [
      { label: 'Pliki CSV', route: '/csv-files' },
      { label: 'Porównanie CSV', route: '/csv-compare' },
      { label: 'Porównaj atrybuty graczy', route: '/compare-attributes' },
      { label: 'Pliki PBP', route: '/pbp-files' },
      { label: 'Pliki Save', route: '/save-files' },
    ];
    const season: NavLink[] = [
      { label: 'Standings', route: '/standings' },
      { label: 'Standings v2', route: '/standings-v2' },
      { label: 'Schedule', route: '/schedule' },
      { label: 'League Leaders', route: '/league-leaders' },
      { label: 'WM Awards', route: '/wm-awards' },
      { label: 'Draft Preview', route: '/draft-preview' },
      { label: 'Transactions', route: '/transactions' },
      { label: 'Free Agents', route: '/free-agents' },
    ];
    const history: NavLink[] = [
      { label: 'Historical Team Performance', route: '/historical-team-performance' },
      { label: 'Team Records', route: '/team-records' },
      { label: 'All-Star Weekend Winners', route: '/allstar-winners' },
      { label: 'Player Game Records', route: '/player-game-records' },
      { label: 'Player Season Records', route: '/player-season-records' },
      { label: 'Player Career Records', route: '/player-career-records' },
      { label: 'Past Champions', route: '/past-champions' },
      { label: 'Hall of Fame', route: '/hall-of-fame' },
      { label: 'Past #1 Overall Picks', route: '/past-picks' },
    ];
    const playoffs: NavLink[] = this.playoffService.playoffsAvailable()
      ? [
          { label: 'Play-offs', route: '/playoffs' },
          { label: 'Play-off Leaders', route: '/playoff-leaders' },
        ]
      : [];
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
    const admin: NavLink[] =
      user?.role === 'admin' || user?.role === 'komisz'
        ? [
            { label: 'Log ustawień', route: '/tactics-log' },
            { label: 'Day Score Generator', route: '/dsg' },
            { label: 'Przebudowa bazy graczy', route: '/rebuild-player-db' },
            { label: 'Generuj statystyki', route: '/generate-stats' },
            { label: 'Log aktywności', route: '/activity-log' },
            { label: 'Panel Admina', route: '/admin-panel' },
          ]
        : [];
    const more: NavLink[] = [...files, ...synergy, ...admin];

    const menus: SidebarMenus = {
      desktop: [
        { key: 'home', label: 'Start', icon: 'home', links: home },
        { key: 'management', label: 'Zarządzanie', icon: 'sports_basketball', links: management },
        { key: 'teams', label: 'Drużyny', icon: 'groups', links: team },
        { key: 'files', label: 'Pliki', icon: 'folder', links: files },
        { key: 'season', label: 'Sezon', icon: 'event', links: [...season, ...playoffs] },
        { key: 'history', label: 'Historia', icon: 'history', links: history },
        ...(synergy.length
          ? [{ key: 'synergy', label: 'Synergy', icon: 'insights', links: synergy }]
          : []),
        ...(admin.length
          ? [{ key: 'admin', label: 'Admin', icon: 'admin_panel_settings', links: admin }]
          : []),
      ],
      mobile: [
        { key: 'home', label: 'Start', icon: 'home', links: home },
        {
          key: 'management',
          label: 'Zespół',
          icon: 'groups',
          links: [...management, ...team],
        },
        { key: 'season', label: 'Sezon', icon: 'event', links: [...season, ...playoffs] },
        { key: 'history', label: 'Historia', icon: 'history', links: history },
        { key: 'more', label: 'Więcej', icon: 'apps', links: more },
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
}
