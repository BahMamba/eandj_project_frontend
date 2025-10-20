// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { AuthComponent } from './core/components/auth/auth.component';
import { authGuard } from './core/utils/auth.guard';
import { firstLoginGuard } from './core/utils/first-login.guard';

export const routes: Routes = [
  { path: 'login', component: AuthComponent },

  // Commercial first-login
  {
    path: 'commercial/first-login',
    canActivate: [authGuard, firstLoginGuard],
    loadComponent: () => import('./core/components/first-login/first-login.component').then(m => m.FirstLoginComponent),
  },

  // Commercial normal
  {
    path: 'commercial',
    canActivate: [authGuard],
    loadComponent: () => import('./core/layout-component/commercial-layout/commercial-layout.component').then(m => m.CommercialLayoutComponent),
  },

  // Admin
  {
    path: 'admin',
    canActivate: [authGuard], // Vérifie que authGuard restreint aux admins (rôle ADMIN)
    loadComponent: () => import('./core/layout-component/admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    children: [
      {
        path: 'territories',
        children: [
          {
            path: 'add',
            loadComponent: () => import('./core/components/territoire-form/territoire-form.component').then(m => m.TerritoireFormComponent),
          },
          {
            path: 'view',
            loadComponent: () => import('./core/components/maps/maps.component').then(m => m.MapsComponent),
          },

          {
            path: 'territories-list',
            loadComponent: () => import('./core/components/territory-list/territory-list.component').then(m=>m.TerritoryListComponent),
          },
          {
            path: 'edit/:id',
            loadComponent: () => import('./core/components/territoire-form/territoire-form.component').then(m=>m.TerritoireFormComponent)
          },
        ],
      },
      {
        path: 'users',
        loadComponent: () => import('./core/components/user-managing/user-managing.component').then(m => m.UserManagingComponent),
      },
      {
        path: 'add/commercial',
        loadComponent: () => import('./core/components/user-form/user-form.component').then(m => m.UserFormComponent),
      },
      {
        path: 'edit/commercial/:id',
        loadComponent: () => import('./core/components/user-form/user-form.component').then(m => m.UserFormComponent),
      },
      { path: '', redirectTo: 'users', pathMatch: 'full' },
    ],
  },

  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' },
];