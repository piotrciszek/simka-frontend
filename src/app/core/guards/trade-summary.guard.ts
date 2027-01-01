import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { TradeMachineService } from '../services/trade-machine.service';

export const tradeSummaryGuard: CanActivateFn = () => {
  const tradeMachineService = inject(TradeMachineService);
  const router = inject(Router);

  return tradeMachineService.summaryReady() ? true : router.createUrlTree(['/trade-machine']);
};
