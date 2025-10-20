import { Component, inject, OnInit } from '@angular/core';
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
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './user-managing.component.html',
  styleUrls: ['./user-managing.component.css'],
})
export class UserManagingComponent implements OnInit {
  private userService = inject(UserManagingService);
  private notify = inject(NotificationService);

  users: UserResponseDTO[] = [];
  page = 0;
  size = 10;
  totalPages = 0;
  loading = false;

  searchControl = new FormControl('');

  ngOnInit(): void {
    this.loadUsers();
    this.setupSearchListener();
  }

  /** Initialise le listener du champ de recherche */
  private setupSearchListener(): void {
    this.searchControl.valueChanges.pipe(debounceTime(300)).subscribe(() => {
      this.page = 0;
      this.loadUsers();
    });
  }

  /** Charge les utilisateurs avec pagination et filtre */
  loadUsers(): void {
    this.loading = true;
    const keyword = this.searchControl.value ?? '';

    this.userService.getAllUsers(keyword, this.page, this.size).subscribe({
      next: (res: Page<UserResponseDTO>) => {
        this.users = res.content;
        this.totalPages = res.totalPages;
        this.loading = false;
      },
      error: () => (this.loading = false), // message d’erreur géré globalement par interceptor
    });
  }

  /** Pagination : page suivante */
  nextPage(): void {
    if (this.page < this.totalPages - 1) {
      this.page++;
      this.loadUsers();
    }
  }

  /** Pagination : page précédente */
  prevPage(): void {
    if (this.page > 0) {
      this.page--;
      this.loadUsers();
    }
  }

  /** Suppression d’un utilisateur */
  deleteUser(user: UserResponseDTO): void {
    this.notify.showConfirm(`Supprimer ${user.username} ?`, () => {
      this.loading = true;
      this.userService.deleteUser(user.id).subscribe({
        next: () => {
          this.notify.showToast('Utilisateur supprimé avec succès');
          this.loadUsers();
        },
        error: () => (this.loading = false), // interceptor gère le message d’erreur
      });
    });
  }
}
