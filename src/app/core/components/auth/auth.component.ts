import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { LoginRequest } from '../../utils/models/auth.model';
import { AuthService } from '../../services/auth/auth.service';
import { NotificationService } from '../../services/modals/notification.service';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs/operators';

@Component({
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.css']
})
export class AuthComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private notify = inject(NotificationService);

  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  isLoading = false;

  onSubmit(): void {
    if (!this.loginForm.valid) return;

    this.isLoading = true;
    const request: LoginRequest = this.loginForm.value as LoginRequest;

    this.authService.login(request).subscribe({
    next: (res) => {
      const role = this.authService.getRole();
      this.notify.showToast(`Bienvenue ${res.email}!`);
      this.router.navigate([role === 'ADMIN' ? '/admin' : '/commercial']); // une seule navigation
    },
    error: (err) => {
      this.notify.showAlert(err.error?.message || 'Erreur inattendue.');
    }
  });

  }
}
