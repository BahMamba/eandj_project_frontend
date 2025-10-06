import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterOutlet } from '@angular/router';
import { AuthService } from '../../services/auth/auth.service';
import { NotificationService } from '../../services/modals/notification.service';
import { UserProfileResponse } from '../../utils/models/auth.model';
import { Router } from '@angular/router';

@Component({
  imports:[CommonModule, RouterOutlet, RouterModule],
  selector: 'app-admin-layout',
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.css'
})
export class AdminLayoutComponent implements OnInit {
  private authService = inject(AuthService);
  private notify = inject(NotificationService);
  private router = inject(Router);

  profile: UserProfileResponse | null = null;

  ngOnInit(): void {
    this.authService.getProfile().subscribe({
      next: (res) => {
        this.profile = res;
      },
      error: (err) => {
        this.notify.showAlert(err.message);
      }
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
    this.notify.showToast('Déconnexion réussie');
  }
}
