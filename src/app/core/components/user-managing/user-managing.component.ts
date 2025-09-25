import { Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime } from 'rxjs';
import { NotificationService } from '../../services/modals/notification.service';
import { Page } from '../../utils/models/pagination.model';
import { UserResponseDTO } from '../../utils/models/user.model';
import { UserManagingService } from '../../services/user/user-managing.service';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-user-managing',
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './user-managing.component.html',
  styleUrl: './user-managing.component.css'
})
export class UserManagingComponent {
  private userService = inject(UserManagingService);
  private notify = inject(NotificationService);

  users: UserResponseDTO[] = [];
  page: number = 0;
  size: number = 10;
  totalPages: number = 0;
  searchControl = new FormControl('');

  ngOnInit(): void {
    this.loadUsers();

    this.searchControl.valueChanges.pipe(debounceTime(300)).subscribe(() => {
      this.page = 0;
      this.loadUsers();
    });
  }

  loadUsers(): void {
    const keyword = this.searchControl.value ?? '';
    this.userService.getAllUsers(keyword, this.page, this.size).subscribe({
      next: (res: Page<UserResponseDTO>) => {
        this.users = res.content;
        this.totalPages = res.totalPages;
      },
      error: err => this.notify.showAlert(err.message)
    });
  }

  nextPage(): void {
    if (this.page < this.totalPages - 1) {
      this.page++;
      this.loadUsers();
    }
  }

  prevPage(): void {
    if (this.page > 0) {
      this.page--;
      this.loadUsers();
    }
  }

  deleteUser(user: UserResponseDTO): void {
    this.notify.showConfirm(`Supprimer ${user.username} ?`, () => {
      this.userService.deleteUser(user.id).subscribe({
        next: () => {
          this.notify.showToast('Utilisateur supprimé');
          this.loadUsers();
        },
        error: err => this.notify.showAlert(err.message)
      });
    });
  }
}
