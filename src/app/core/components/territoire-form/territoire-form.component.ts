import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { TerritoireService } from '../../services/territory/territory.service';
import { UserManagingService } from '../../services/user/user-managing.service';
import { NotificationService } from '../../../core/services/modals/notification.service';
import { MapService } from '../../services/maps/maps.service';
import { MapsComponent } from '../../../core/components/maps/maps.component';
import { UserResponseDTO } from '../../utils/models/user.model';
import mapboxgl from 'mapbox-gl';
import MapboxDraw from '@mapbox/mapbox-gl-draw';

@Component({
  selector: 'app-create-territoire',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MapsComponent, RouterModule],
  templateUrl: 'territoire-form.component.html',
  styleUrls: ['territoire-form.component.css'],
})
export class TerritoireFormComponent implements OnInit {
  form!: FormGroup;
  commerciaux: UserResponseDTO[] = [];
  map!: mapboxgl.Map;
  draw!: MapboxDraw;
  isUpdate = false;
  territoireId?: number;

  @ViewChild(MapsComponent) mapComponent!: MapsComponent;

  constructor(
    private fb: FormBuilder,
    private territoireService: TerritoireService,
    private usersService: UserManagingService,
    private notify: NotificationService,
    private mapService: MapService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadCommerciaux();
    this.checkEditMode();
  }

  private initForm(): void {
    this.form = this.fb.group({
      nom: ['', Validators.required],
      responsableId: [null, Validators.required],
    });
  }

  private loadCommerciaux(): void {
    this.usersService.getAllUsers('', 0, 100).subscribe({
      next: (res) => (this.commerciaux = res.content),
      error: () => this.notify.showAlert('Erreur lors du chargement des commerciaux'),
    });
  }

  private checkEditMode(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) return;

    this.isUpdate = true;
    this.territoireId = +idParam;

    this.territoireService.getTerritoireById(this.territoireId).subscribe({
      next: (t) => {
        this.form.patchValue({
          nom: t.nom,
          responsableId: this.commerciaux.find((u) => u.username === t.responsable)?.id ?? null,
        });

        setTimeout(() => {
          if (this.map && t.polygoneJson) {
            // Dessiner le polygone existant sur la carte pour modification
            this.mapService.addTerritoireToMap(this.map, t, '#4f46e5');
          }
        }, 500);
      },
      error: () => this.notify.showAlert('Impossible de récupérer le territoire'),
    });
  }

  onMapReady(map: mapboxgl.Map): void {
    this.map = map;
    this.draw = this.mapService.enableDrawing(map);
  }

  submit(): void {
    if (this.form.invalid) {
      this.notify.showAlert('Veuillez remplir tous les champs');
      return;
    }

    const geoJson = this.mapService.getDrawnPolygonGeoJson(this.draw);
    if (!geoJson && !this.isUpdate) {
      this.notify.showAlert('Veuillez dessiner un territoire sur la carte');
      return;
    }

    const dto = {
      nom: this.form.value.nom,
      responsableId: this.form.value.responsableId,
      polygoneJson: geoJson ?? '',
    };

    const request$ = this.isUpdate
      ? this.territoireService.updateTerritoire(this.territoireId!, dto)
      : this.territoireService.createTerritoire(dto);

    request$.subscribe({
      next: () => {
        const message = this.isUpdate ? 'Territoire mis à jour avec succès' : 'Territoire créé avec succès';
        this.notify.showToast(message);
        if (!this.isUpdate) {
          this.form.reset();
          this.mapService.clearDraw(this.draw);
        } else {
          this.router.navigate(['/admin/territories/territories-list']);
        }
      },
      error: (err) => this.notify.showAlert(err.message ?? 'Erreur lors de l\'enregistrement'),
    });
  }
}
