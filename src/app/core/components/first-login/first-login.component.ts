import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UserManagingService } from '../../services/user/user-managing.service';
import { NotificationService } from '../../services/modals/notification.service';
import { UserPasswordDTO } from '../../utils/models/user.model';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth/auth.service';

@Component({
  selector: 'app-first-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './first-login.component.html',
  styleUrls: ['./first-login.component.css']
})
export class FirstLoginComponent {
  private fb = inject(FormBuilder);
  private userService = inject(UserManagingService);
  private authService = inject(AuthService);
  private notify = inject(NotificationService);
  private router = inject(Router);

  form = this.fb.group({
    oldPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid) {
      this.notify.showAlert('Veuillez remplir tous les champs correctement.');
      return;
    }
    const formValue = this.form.value;
    const user: UserPasswordDTO = {
      oldPassword: formValue.oldPassword ?? '',
      newPassword: formValue.newPassword ?? '',
      confirmPassword: formValue.confirmPassword ?? ''
    };
    this.userService.firstLoginChange(user).subscribe({
      next: () => {
        this.notify.showToast('Mot de passe changé avec succès');
        // Mettre à jour le profil pour refléter firstLogin: false
        this.authService.getProfile().subscribe(profile => {
          localStorage.setItem('user_profile', JSON.stringify(profile));
          this.router.navigate(['/login']);
        });
      },
      error: err => this.notify.showAlert(err.message || 'Erreur inattendue.'),
    });
  }
}