import { CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth/auth.service';
import { Router } from '@angular/router';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isLoggedIn()) {
    router.navigate(['/login']);
    return false;
  }

  // Ici, on se contente de bloquer si l'utilisateur n'a pas de rôle
  const role = authService.getRole();
  if (!role) {
    router.navigate(['/login']);
    return false;
  }

  return true; // le composant chargé décidera du layout
};
