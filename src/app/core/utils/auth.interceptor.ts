import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth/auth.service';
import { catchError, switchMap, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { NotificationService } from '../services/modals/notification.service';

export const authInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  const authService = inject(AuthService);
  const notif = inject(NotificationService);
  const router = inject(Router);
  const token = localStorage.getItem('access_token');

  const skipUrls = ['/auth/login', '/auth/refresh-token'];
  const authReq = token && !skipUrls.some(url => req.url.includes(url))
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  let retried = false;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // 401 sauf pour login/refresh → tenter refresh token
      if (error.status === 401 && !retried && !skipUrls.some(url => req.url.includes(url))) {
        retried = true;

        return authService.refreshToken().pipe(
          switchMap(res => {
            localStorage.setItem('access_token', res.accessToken);
            if (res.refreshToken) localStorage.setItem('refresh_token', res.refreshToken);

            const retryReq = req.clone({ setHeaders: { Authorization: `Bearer ${res.accessToken}` } });
            return next(retryReq);
          }),
          catchError(refreshError => {
            authService.logout();
            router.navigate(['/login']);
            notif.showAlert(refreshError.error?.message || 'Session expirée. Veuillez vous reconnecter.');
            return throwError(() => refreshError);
          })
        );
      }

      // Toutes autres erreurs → message backend ou fallback
      if (!skipUrls.some(url => req.url.includes(url))) {
        notif.showAlert(error.error?.message || 'Erreur inattendue.');
      }

      return throwError(() => error);
    })
  );
};
