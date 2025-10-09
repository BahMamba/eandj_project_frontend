// src/app/core/components/territoire-form/territoire-form.component.ts
import { CommonModule } from '@angular/common';
import { Component, OnInit, AfterViewInit, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import mapboxgl, { Map } from 'mapbox-gl';
import MapboxDraw from '@mapbox/mapbox-gl-draw';
import { NotificationService } from '../../services/modals/notification.service';
import { TerritoireDTO, TerritoireResponseDTO } from '../../utils/models/territory.model';
import { UserResponseDTO } from '../../utils/models/user.model';
import { UserManagingService } from '../../services/user/user-managing.service';
import { TerritoireService } from '../../services/territory/territory.service';
import { MapsComponent } from '../maps/maps.component';

@Component({
  selector: 'app-territoire-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MapsComponent],
  templateUrl: './territoire-form.component.html',
  styleUrl: './territoire-form.component.css',
})
export class TerritoireFormComponent implements OnInit, AfterViewInit {
  private fb = inject(FormBuilder);
  private notify = inject(NotificationService);
  private userService = inject(UserManagingService);
  private territoireService = inject(TerritoireService);

  private map!: Map;
  private draw: any;

  territoireForm = this.fb.group({
    nom: ['', Validators.required],
    responsable: ['', Validators.required],
    polygoneJson: ['', Validators.required],
  });

  commerciaux: UserResponseDTO[] = [];

  ngOnInit(): void {
    this.loadCommerciaux();
  }

  ngAfterViewInit(): void {
    this.setupDraw();
  }

  private loadCommerciaux(): void {
    this.userService.getAllUsers('', 0, 100).subscribe({
      next: (res) => {
        this.commerciaux = res.content.filter((u) => u.role === 'COMMERCIAL');
      },
      error: () => this.notify.showAlert('Erreur lors du chargement des commerciaux'),
    });
  }

  private setupDraw(): void {
    setTimeout(() => {
      const mapElement = document.querySelector('#map .mapboxgl-map');
      if (!mapElement) return this.notify.showAlert('Carte non chargée');

      this.map = (mapElement as any).maplibregl || (mapElement as any).mapboxgl; // Compatible Mapbox/MapLibre
      this.draw = new MapboxDraw({
        displayControlsDefault: false,
        controls: { polygon: true, trash: true },
      });
      this.map.addControl(this.draw, 'top-left');

      this.map.on('draw.create', () => this.updatePolygone());
      this.map.on('draw.update', () => this.updatePolygone());
      this.map.on('draw.delete', () => this.territoireForm.patchValue({ polygoneJson: '' }));
    }, 0);
  }

  private updatePolygone(): void {
    const data = this.draw.getAll();
    if (data.features.length) {
      this.territoireForm.patchValue({ polygoneJson: JSON.stringify(data.features[0]) });
    }
  }

  getTerritoireForMap(): TerritoireResponseDTO[] {
    const formValue = this.territoireForm.value;
    if (formValue.polygoneJson) {
      return [
        {
          id: 0,
          nom: formValue.nom || '',
          polygoneJson: formValue.polygoneJson,
          responsable: formValue.responsable || '',
        },
      ];
    }
    return [];
  }

  onSave(): void {
    if (this.territoireForm.invalid) return this.notify.showAlert('Formulaire incomplet');

    const formValue = this.territoireForm.value;
    const commercial = this.commerciaux.find((c) => c.username === formValue.responsable);
    if (!commercial) return this.notify.showAlert('Commercial non trouvé');

    const dto: TerritoireDTO = {
      nom: formValue.nom!,
      polygoneJson: formValue.polygoneJson!,
      responsable: commercial.username,
      responsableId: commercial.id,
    };

    this.territoireService.createTerritoire(dto).subscribe({
      next: () => {
        this.notify.showToast('Territoire créé');
        this.territoireForm.reset({ nom: '', responsable: '', polygoneJson: '' });
        this.draw.deleteAll();
      },
      error: (err) => this.notify.showAlert(err.message),
    });
  }
}