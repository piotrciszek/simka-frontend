import type { PlayerStat } from '../../core/services/stats.service';

export interface LeaderRow {
  player: string;
  team: string;
  value: number;
}

export type PerGameStat =
  | 'Points'
  | 'Rebounds'
  | 'Assists'
  | 'Steals'
  | 'Blocks';

export function buildPerGameLeaders(
  players: readonly PlayerStat[],
  stat: PerGameStat,
): LeaderRow[] {
  return players
    .filter(player => Number(player.Games) > 0)
    .map(player => ({
      player: player.Name,
      team: player.Team,
      value: Number(player[stat]) / Number(player.Games),
    }))
    .filter(row => Number.isFinite(row.value))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);
}

export type ShootingStat = 'FG%' | '3P%' | 'FT%';

const SHOOTING_RULES = {
  'FG%': {
    made: 'FG',
    attempted: 'FGA',
    minAttempts: 10,
  },
  '3P%': {
    made: '3P',
    attempted: '3PA',
    minAttempts: 4,
  },
  'FT%': {
    made: 'FT',
    attempted: 'FTA',
    minAttempts: 5,
  },
} as const;

export function buildShootingLeaders(
  players: readonly PlayerStat[],
  stat: ShootingStat,
): LeaderRow[] {
  const rule = SHOOTING_RULES[stat];

  return players
    .filter(player => {
      const games = Number(player.Games);
      const attempts = Number(player[rule.attempted]);

      return games > 0 &&
        attempts / games >= rule.minAttempts;
    })
    .map(player => ({
      player: player.Name,
      team: player.Team,
      value:
        Number(player[rule.made]) /
        Number(player[rule.attempted]) * 100,
    }))
    .filter(row => Number.isFinite(row.value))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);
}
export function filterByMinimumMinutes(
  players: readonly PlayerStat[],
  minMinutes: number = 10,
): PlayerStat[] {
  return players.filter(player => {
    const games = Number(player.Games);
    const minutes = Number(player.Minutes);

    return games > 0 &&
      minutes / games >= minMinutes;
  });
}
