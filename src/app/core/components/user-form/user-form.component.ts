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
  templateUrl: './user-form.component.html'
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

  ngOnInit(): void {
    this.userForm = this.fb.group({
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', [Validators.required, Validators.minLength(9), Validators.maxLength(13)]],
    });

    this.userId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.userId) {
      this.isEdit = true;
      this.userService.getUserById(this.userId).subscribe(user => {
        this.userForm.patchValue(user);
      });
    }
  }

  onSubmit(): void {
    if (this.userForm.invalid) return;

    const formValue = this.userForm.value;
    if (this.isEdit) {
      this.userService.updateUser(this.userId!, formValue).subscribe({
        next: () => {
          this.notify.showToast('Utilisateur mis à jour avec succès');
          this.router.navigate(['/admin/users']);
        },
        error: err => this.notify.showAlert(err.message)
      });
    } else {
      this.userService.createCommercial(formValue).subscribe({
        next: () => {
          this.notify.showToast('Utilisateur créé avec succès');
          this.router.navigate(['/admin/users']);
        },
        error: err => this.notify.showAlert(err.message)
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/admin/users']);
  }
}
