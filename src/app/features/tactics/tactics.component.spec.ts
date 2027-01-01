import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';

import { TacticsComponent } from './tactics.component';
import { Team } from '../../core/models/team.model';
import { TeamService } from '../../core/services/team.service';
import { PlayerService } from '../../core/services/player.service';
import { TacticsService } from '../../core/services/tactics.service';
import { AuthService } from '../../core/services/auth.service';

describe('TacticsComponent', () => {
  let component: TacticsComponent;
  let fixture: ComponentFixture<TacticsComponent>;
  let currentUser: { id: number; username: string; role: 'admin' | 'komisz' | 'user' };
  const teams: Team[] = [
    { id: 1, name: 'Bulls', owner_username: 'commissioner', isActive: true, createdAt: '' },
    { id: 2, name: 'Heat', owner_username: 'another-user', isActive: true, createdAt: '' },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TacticsComponent],
      providers: [
        { provide: AuthService, useValue: { getCurrentUser: () => currentUser } },
        { provide: TeamService, useValue: { getTeams: () => of(teams) } },
        { provide: PlayerService, useValue: { getPlayers: () => EMPTY } },
        { provide: TacticsService, useValue: { getTacticsByTeam: () => EMPTY } },
      ],
    }).compileComponents();

    currentUser = { id: 1, username: 'commissioner', role: 'komisz' };
    fixture = TestBed.createComponent(TacticsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should treat an array with only disabled controls as valid', () => {
    component.injuredListArray.controls.forEach(control => control.disable());

    expect(component.isFormArrayFullyValid(component.injuredListArray)).toBe(true);
  });

  it('should treat an enabled required empty control as invalid', () => {
    const control = component.injuredListArray.at(0);
    control.setValidators(component.playerRequired);
    control.updateValueAndValidity();
    component.injuredListArray.updateValueAndValidity();

    expect(component.isFormArrayFullyValid(component.injuredListArray)).toBe(false);
  });

  it('lets a commissioner edit only their own team without showing the team selector', () => {
    fixture.detectChanges();

    expect(component.teams().map(team => team.name)).toEqual(['Bulls']);
    expect(component.selectedTeam()?.name).toBe('Bulls');
    expect(component.canSelectTeam()).toBe(false);
    expect(fixture.nativeElement.querySelector('.team-select')).toBeNull();
  });

  it('shows the team selector to an admin when multiple teams are available', () => {
    currentUser = { id: 9, username: 'admin', role: 'admin' };
    component.loadTeams();
    fixture.detectChanges();

    expect(component.teams()).toEqual(teams);
    expect(component.canSelectTeam()).toBe(true);
    expect(fixture.nativeElement.querySelector('.team-select')).not.toBeNull();
  });
});
