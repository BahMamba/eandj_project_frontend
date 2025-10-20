import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { UserManagingService } from '../../services/user/user-managing.service';
import { NotificationService } from '../../services/modals/notification.service';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-form.component.html',
})
export class UserFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private userService = inject(UserManagingService);
  private notify = inject(NotificationService);

  userForm!: FormGroup;
  isEdit = false;
  userId?: number;
  loading = false;

  ngOnInit(): void {
    this.initForm();
    this.loadUserIfEdit();
  }

  /** Initialisation du formulaire */
  private initForm(): void {
    this.userForm = this.fb.group({
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', [Validators.required, Validators.minLength(9), Validators.maxLength(13)]],
    });
  }

  /** Chargement des données si édition */
  private loadUserIfEdit(): void {
    this.userId = Number(this.route.snapshot.paramMap.get('id'));
    if (!this.userId) return;

    this.isEdit = true;
    this.loading = true;

    this.userService.getUserById(this.userId).subscribe({
      next: (user) => {
        this.userForm.patchValue(user);
        this.loading = false;
      },
      error: () => (this.loading = false), // message auto via interceptor
    });
  }

  /** Soumission du formulaire */
  onSubmit(): void {
    if (this.userForm.invalid) {
      this.notify.showAlert('Veuillez remplir tous les champs correctement.');
      return;
    }

    const formValue = this.userForm.value;
    this.loading = true;

    const request$ = this.isEdit
      ? this.userService.updateUser(this.userId!, formValue)
      : this.userService.createCommercial(formValue);

    request$.subscribe({
      next: () => {
        const message = this.isEdit
          ? 'Utilisateur mis à jour avec succès'
          : 'Utilisateur créé avec succès';

        this.notify.showToast(message);
        this.router.navigate(['/admin/users']);
        this.loading = false;
      },
      error: () => (this.loading = false), // interceptor gère le message d’erreur
    });
  }

  /** Annuler et revenir à la liste */
  onCancel(): void {
    this.router.navigate(['/admin/users']);
  }
}
