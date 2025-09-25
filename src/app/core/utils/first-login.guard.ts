import { CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth/auth.service';
import { Router } from '@angular/router';

export const firstLoginGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const role = authService.getRole();
  const firstLogin = authService.isFirstLogin();

  if (role === 'COMMERCIAL' && firstLogin) {
    return true; // Autoriser l'accès à /commercial/first-login
  }

  router.navigate([role ? `/${role.toLowerCase()}` : '/login']);
  return false;
};