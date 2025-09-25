import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import {
  LoginRequest,
  LoginResponse,
  RefreshTokenRequest,
  RefreshTokenResponse,
  UserProfileResponse
} from '../../utils/models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private readonly API_URL = 'http://localhost:8080/api/auth';

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.API_URL}/login`, request).pipe(
      tap(res => {
        localStorage.setItem('access_token', res.accessToken);
        localStorage.setItem('refresh_token', res.refreshToken);
        localStorage.setItem('user_role', res.role);
        localStorage.setItem('user_email', res.email);
        localStorage.setItem('user_firstLogin', JSON.stringify(res.firstLogin));
        const role = res.role?.toUpperCase(); // Normaliser le rôle
        if (role === 'COMMERCIAL' && res.firstLogin) {
          this.router.navigate(['/commercial/first-login']);
        } else if (role === 'ADMIN' || role === 'COMMERCIAL') {
          this.router.navigate([`/${role.toLowerCase()}`]);
        } else {
          throw new Error('Rôle non reconnu');
        }
      }),
      catchError(err => throwError(() => new Error(err?.error?.message || 'Échec de la connexion')))
    );
  }

  getProfile(): Observable<UserProfileResponse> {
    return this.http.get<UserProfileResponse>(`${this.API_URL}/profile`).pipe(
      catchError(err => throwError(() => new Error(err?.error?.message || 'Erreur lors de la récupération du profil')))
    );
  }

  refreshToken(): Observable<RefreshTokenResponse> {
    const refreshToken = localStorage.getItem('refresh_token') ?? '';
    return this.http.post<RefreshTokenResponse>(`${this.API_URL}/refresh-token`, { refreshToken } as RefreshTokenRequest).pipe(
      tap(res => {
        localStorage.setItem('access_token', res.accessToken);
        if (res.refreshToken) localStorage.setItem('refresh_token', res.refreshToken);
      }),
      catchError(err => throwError(() => new Error(err?.error?.message || 'Erreur lors du rafraîchissement du token')))
    );
  }

  getRole(): string | null {
    return localStorage.getItem('user_role');
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('access_token');
  }

  logout(): void {
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  getProfileSync(): UserProfileResponse | null {
    const profileJson = localStorage.getItem('user_profile');
    return profileJson ? JSON.parse(profileJson) : null;
  }

  isFirstLogin(): boolean {
    const firstLogin = localStorage.getItem('user_firstLogin');
    return firstLogin ? JSON.parse(firstLogin) : false;
  }
}