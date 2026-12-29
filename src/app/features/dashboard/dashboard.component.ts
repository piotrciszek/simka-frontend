import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { StatsService } from '../../core/services/stats.service';
import { LeaderTableComponent } from './leader-table/leader-table.component';
import { buildPerGameLeaders, buildShootingLeaders, filterByMinimumMinutes } from './season-leaders';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [LeaderTableComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  private statsService = inject(StatsService);

  readonly playerStats = rxResource({
    // Temporary season for integration testing
    params: () => ({ season: '2049' }),
    stream: ({ params }) =>
      this.statsService.getSummaryStats(params.season),
  });
  
readonly seasonLeaders = computed(() => {
  if (!this.playerStats.hasValue()) return [];

  const players = filterByMinimumMinutes(
  this.playerStats.value(),
  10,
	);

  const categories = [
    { title: 'Points Per Game', statLabel: 'PPG', stat: 'Points' },
    { title: 'Rebounds Per Game', statLabel: 'RPG', stat: 'Rebounds' },
    { title: 'Assists Per Game', statLabel: 'APG', stat: 'Assists' },
    { title: 'Steals Per Game', statLabel: 'SPG', stat: 'Steals' },
    { title: 'Blocks Per Game', statLabel: 'BPG', stat: 'Blocks' },
  ] as const;

  const shootingCategories = [
    { title: 'Field Goal Percentage', statLabel: 'FG%', stat: 'FG%' },
    { title: 'Three Point Percentage', statLabel: '3P%', stat: '3P%' },
    { title: 'Free Throw Percentage', statLabel: 'FT%', stat: 'FT%' },
  ] as const;

  return [
    ...categories.map(category => ({
      ...category,
      rows: buildPerGameLeaders(players, category.stat),
    })),

    ...shootingCategories.map(category => ({
      ...category,
      rows: buildShootingLeaders(players, category.stat),
    })),
  ];
});
}
