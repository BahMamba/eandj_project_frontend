import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { LoginRequest } from '../../utils/models/auth.model';
import { AuthService } from '../../services/auth/auth.service';
import { NotificationService } from '../../services/modals/notification.service';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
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
    if (!this.loginForm.valid) {
      this.notify.showAlert('Veuillez remplir tous les champs correctement');
      return;
    }

    this.isLoading = true;
    const request: LoginRequest = this.loginForm.value as LoginRequest;

    this.authService.login(request).subscribe({
      next: (res) => {
        const email = localStorage.getItem('user_email') || res.email;
        this.notify.showToast(`Bienvenue ${email}!`);
        this.isLoading = false;
      },
      error: (err) => {
        this.notify.showAlert(err.message || 'Échec de la connexion');
        this.isLoading = false;
      }
    });
  }
}