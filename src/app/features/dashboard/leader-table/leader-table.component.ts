import { Component, input } from '@angular/core';
import type { LeaderRow } from '../season-leaders';

@Component({
  selector: 'app-leader-table',
  standalone: true,
  templateUrl: './leader-table.component.html',
  styleUrl: './leader-table.component.scss',
})
export class LeaderTableComponent {
  readonly title = input.required<string>();
  readonly statLabel = input.required<string>();
  readonly rows = input.required<LeaderRow[]>();
}
