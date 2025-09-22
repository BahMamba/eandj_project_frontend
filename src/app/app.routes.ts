import { Routes } from '@angular/router';
import { AuthComponent } from './core/components/auth/auth.component';
import { authGuard } from './core/utils/auth.guard';
import { AdminLayoutComponent } from './core/layout-component/admin-layout/admin-layout.component';
import { CommercialLayoutComponent } from './core/layout-component/commercial-layout/commercial-layout.component';

export const routes: Routes = [
  { path: 'login', component: AuthComponent },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [authGuard]
  },
  {
    path: 'commercial',
    component: CommercialLayoutComponent,
    canActivate: [authGuard]
  },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];
