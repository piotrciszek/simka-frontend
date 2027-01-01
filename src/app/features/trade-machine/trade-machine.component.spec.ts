import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { TradePlayer } from '../../core/models/trade.model';
import { PlayerService } from '../../core/services/player.service';
import { TradeMachineService } from '../../core/services/trade-machine.service';
import { TradeMachineComponent } from './trade-machine.component';

describe('TradeMachineComponent summary readiness', () => {
  let fixture: ComponentFixture<TradeMachineComponent>;
  let component: TradeMachineComponent;
  let tradeMachineService: TradeMachineService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TradeMachineComponent],
      providers: [
        provideRouter([]),
        { provide: PlayerService, useValue: { getPlayersFull: () => of([]) } },
        { provide: MatSnackBar, useValue: { open: () => undefined } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TradeMachineComponent);
    component = fixture.componentInstance;
    tradeMachineService = TestBed.inject(TradeMachineService);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should publish readiness after a valid trade is calculated and clear it when invalidated', async () => {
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
    component.players.set([bullsPlayer, heatPlayer]);
    component.setTeam('A', 'Bulls');
    component.setTeam('B', 'Miami Heat');
    component.movePlayer(bullsPlayer, 'Bulls', 'Miami Heat');
    component.movePlayer(heatPlayer, 'Miami Heat', 'Bulls');

    fixture.detectChanges();
    await fixture.whenStable();
    expect(component.canShowSummary()).toBe(true);
    expect(tradeMachineService.summaryReady()).toBe(true);

    component.removeMove(heatPlayer);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.canShowSummary()).toBe(false);
    expect(tradeMachineService.summaryReady()).toBe(false);
  });
});
