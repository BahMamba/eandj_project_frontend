import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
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
  imports: [CommonModule, ReactiveFormsModule, MapsComponent],
  templateUrl: 'territoire-form.component.html',
  styleUrls: ['territoire-form.component.css'],
})
export class TerritoireFormComponent implements OnInit {
  form!: FormGroup;
  commerciaux: UserResponseDTO[] = [];
  map!: mapboxgl.Map;
  draw!: MapboxDraw;

  @ViewChild(MapsComponent) mapComponent!: MapsComponent;

  constructor(
    private fb: FormBuilder,
    private territoireService: TerritoireService,
    private usersService: UserManagingService,
    private notify: NotificationService,
    private mapService: MapService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      nom: ['', Validators.required],
      responsableId: [null, Validators.required],
    });

    this.loadCommerciaux();
  }

  /** Charger la liste des commerciaux */
  loadCommerciaux(): void {
    this.usersService.getAllUsers('', 0, 100).subscribe({
      next: (res) => (this.commerciaux = res.content),
      error: () => this.notify.showAlert('Erreur lors du chargement des commerciaux'),
    });
  }

  /** Appelé quand la carte est initialisée */
  onMapReady(map: mapboxgl.Map): void {
    this.map = map;
    this.draw = this.mapService.enableDrawing(map);
  }

  /** Soumettre le territoire */
  submit(): void {
    if (this.form.invalid) {
      this.notify.showAlert('Veuillez remplir tous les champs');
      return;
    }

    const geoJson = this.mapService.getDrawnPolygonGeoJson(this.draw);
    if (!geoJson) {
      this.notify.showAlert('Veuillez dessiner un territoire sur la carte');
      return;
    }

    const dto = {
      nom: this.form.value.nom,
      responsableId: this.form.value.responsableId,
      polygoneJson: geoJson,
    };

    this.territoireService.createTerritoire(dto).subscribe({
      next: () => {
        this.notify.showToast('Territoire créé avec succès');
        this.form.reset();
        this.mapService.clearDraw(this.draw);
      },
      error: (err) => {
        console.error(err);
        this.notify.showAlert('Erreur lors de la création du territoire');
      },
    });
  }
}
