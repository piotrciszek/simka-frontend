import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { AuthService } from '../services/auth.service';
import { TradeMachineService } from '../services/trade-machine.service';
import { TradePlayer } from '../models/trade.model';
import { synergyGuard } from './synergy.guard';
import { tradeSummaryGuard } from './trade-summary.guard';
import { TradeSummaryComponent } from '../../features/trade-machine/trade-summary/trade-summary.component';

@Component({
  standalone: true,
  template: '<p>Trade Machine</p>',
})
class TradeMachineRouteStub {}

describe('tradeSummaryGuard', () => {
  let harness: RouterTestingHarness;
  let tradeMachineService: TradeMachineService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TradeMachineRouteStub, TradeSummaryComponent],
      providers: [
        provideRouter([
          { path: 'trade-machine', component: TradeMachineRouteStub },
          {
            path: 'trade-machine/summary',
            component: TradeSummaryComponent,
            canActivate: [synergyGuard, tradeSummaryGuard],
          },
        ]),
        {
          provide: AuthService,
          useValue: {
            getCurrentUser: () => ({
              id: 1,
              username: 'user',
              role: 'user',
              canAccessSynergy: true,
            }),
          },
        },
      ],
    }).compileComponents();

    tradeMachineService = TestBed.inject(TradeMachineService);
    harness = await RouterTestingHarness.create();
  });

  it('should redirect to Trade Machine when there is no ready result', async () => {
    await harness.navigateByUrl('/trade-machine/summary');

    expect(harness.routeNativeElement?.textContent).toContain('Trade Machine');
  });

  it('should display the summary when a ready result exists', async () => {
    const bullsPlayer: TradePlayer = {
      id: 'bulls-player',
      Name: 'Bulls Player',
      Team: 'Bulls',
      Position: 'PG',
      Salary: 10_000_000,
    };
    const heatPlayer: TradePlayer = {
      id: 'heat-player',
      Name: 'Heat Player',
      Team: 'Miami Heat',
      Position: 'SG',
      Salary: 10_000_000,
    };
    tradeMachineService.setTeam('A', 'Bulls');
    tradeMachineService.setTeam('B', 'Miami Heat');
    tradeMachineService.movePlayer(bullsPlayer, 'Bulls', 'Miami Heat');
    tradeMachineService.movePlayer(heatPlayer, 'Miami Heat', 'Bulls');
    tradeMachineService.setSummaryReady(true);

    await harness.navigateByUrl('/trade-machine/summary');

    expect(harness.routeNativeElement?.querySelector('.summary-page')).not.toBeNull();
    expect(harness.routeNativeElement?.textContent).toContain('Bulls Player');
    expect(harness.routeNativeElement?.textContent).toContain('Heat Player');
  });
});
