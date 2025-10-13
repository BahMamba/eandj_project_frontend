import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime } from 'rxjs';
import mapboxgl, { Map, NavigationControl } from 'mapbox-gl';
import { NotificationService } from '../../services/modals/notification.service';
import { MapService } from '../../services/maps/maps.service';
import { TerritoireService } from '../../services/territory/territory.service';
import { TerritoireResponseDTO } from '../../utils/models/territory.model';

@Component({
  selector: 'app-maps',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './maps.component.html',
  styleUrls: ['./maps.component.css'],
})
export class MapsComponent {
  private mapService = inject(MapService);
  private territoireService = inject(TerritoireService);
  private notify = inject(NotificationService);

  /** Inputs configurables */
  @Input() territoires: TerritoireResponseDTO[] = [];
  @Input() initialCenter: [number, number] = [-13.6777, 9.5350];
  @Input() initialZoom = 9;

  /** Output mapReady */
  @Output() mapReady = new EventEmitter<mapboxgl.Map>();

  map!: Map;
  searchControl = new FormControl('');
  responsableControl = new FormControl('');

  style: 'streets' | 'hybrid' = 'streets';
  styles = {
    streets: 'mapbox://styles/mapbox/streets-v11',
    hybrid: 'mapbox://styles/mapbox/satellite-streets-v11',
  };

  ngOnInit(): void {
    this.initMap();
    this.setupSearchListeners();
  }

  /** Initialiser la carte */
  private initMap(): void {
    this.map = this.mapService.initMap('map', this.styles[this.style], this.initialCenter, this.initialZoom);
    this.map.addControl(new NavigationControl({ showCompass: true }), 'top-right');

    this.map.on('load', () => {
      this.mapReady.emit(this.map);
      this.loadTerritoires();
    });

    this.map.on('error', (e) => this.notify.showAlert(e.error?.message ?? 'Erreur de carte'));
  }

  /** Filtre dynamique */
  private setupSearchListeners(): void {
    this.searchControl.valueChanges.pipe(debounceTime(300)).subscribe(() => this.loadTerritoires());
    this.responsableControl.valueChanges.pipe(debounceTime(300)).subscribe(() => this.loadTerritoires());
  }

  /** Charger les territoires */
  loadTerritoires(): void {
    const nom = this.searchControl.value ?? '';
    const responsableNom = this.responsableControl.value ?? '';

    this.territoireService.getAllTerritoires(nom, responsableNom, 0, 1000).subscribe({
      next: (res) => {
        this.territoires = res.content;
        this.renderTerritoires();
      },
      error: (err) => this.notify.showAlert(err.message ?? 'Erreur lors du chargement des territoires'),
    });
  }

  /** Afficher les polygones sur la carte */
  private renderTerritoires(): void {
    this.clearLayers();
    this.territoires.forEach((t) => this.mapService.addTerritoireToMap(this.map, t));
    const bounds = this.mapService.calculateBounds(this.territoires);
    if (bounds) this.map.fitBounds(bounds, { padding: 50 });
  }

  /** Nettoyer les couches avant rechargement */
  private clearLayers(): void {
    this.territoires.forEach((t) => {
      const id = `territoire-${t.id}`;
      ['fill', 'outline'].forEach((suffix) => {
        const layer = `${id}-${suffix}`;
        if (this.map.getLayer(layer)) this.map.removeLayer(layer);
      });
      if (this.map.getSource(id)) this.map.removeSource(id);
    });
  }

  /** Changer le style de carte */
  switchStyle(style: 'streets' | 'hybrid'): void {
    if (this.style === style) return;
    this.style = style;
    this.map.setStyle(this.styles[style]);
    this.map.once('style.load', () => this.renderTerritoires());
  }

  /** Recentrer la carte */
  recenter(): void {
    this.map.flyTo({ center: this.initialCenter, zoom: this.initialZoom, essential: true });
  }
}
