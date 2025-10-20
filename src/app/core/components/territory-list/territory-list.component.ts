import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { debounceTime } from 'rxjs';
import { NotificationService } from '../../services/modals/notification.service';
import { TerritoireService } from '../../services/territory/territory.service';
import { TerritoireResponseDTO } from '../../utils/models/territory.model';
import { Page } from '../../utils/models/pagination.model';

@Component({
  selector: 'app-territory-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './territory-list.component.html',
  styleUrls: ['./territory-list.component.css']
})
export class TerritoryListComponent {
  private territoireService = inject(TerritoireService);
  private notify = inject(NotificationService);
  private router = inject(Router);

  territoires: TerritoireResponseDTO[] = [];
  page = 0;
  size = 10;
  totalPages = 0;

  searchControl = new FormControl('');

  ngOnInit(): void {
    this.loadTerritoires();

    this.searchControl.valueChanges.pipe(debounceTime(300)).subscribe(() => {
      this.page = 0;
      this.loadTerritoires();
    });
  }

  loadTerritoires(): void {
    const nom = this.searchControl.value ?? '';
    this.territoireService.getAllTerritoires(nom, '', this.page, this.size).subscribe({
      next: (res: Page<TerritoireResponseDTO>) => {
        this.territoires = res.content;
        this.totalPages = res.totalPages;
      },
      error: (err) => this.notify.showAlert(err.message ?? 'Erreur lors du chargement des territoires')
    });
  }

  nextPage(): void {
    if (this.page < this.totalPages - 1) {
      this.page++;
      this.loadTerritoires();
    }
  }

  prevPage(): void {
    if (this.page > 0) {
      this.page--;
      this.loadTerritoires();
    }
  }

  deleteTerritoire(t: TerritoireResponseDTO): void {
    this.notify.showConfirm(`Supprimer le territoire "${t.nom}" ?`, () => {
      this.territoireService.deleteTerritoire(t.id).subscribe({
        next: () => {
          this.notify.showToast('Territoire supprimé');
          this.loadTerritoires();
        },
        error: (err) => this.notify.showAlert(err.message ?? 'Erreur lors de la suppression')
      });
    });
  }

  viewOnMap(t: TerritoireResponseDTO): void {
    this.router.navigate(['/admin/territories/view'], { queryParams: { id: t.id } });
  }
}
