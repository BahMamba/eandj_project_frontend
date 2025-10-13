import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter, AfterViewInit, OnDestroy, inject } from '@angular/core';
import mapboxgl, { Map, NavigationControl } from 'mapbox-gl';
import { NotificationService } from '../../services/modals/notification.service';
import { TerritoireResponseDTO } from '../../utils/models/territory.model';
import { MapService } from '../../services/maps/maps.service';

@Component({
  selector: 'app-maps',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './maps.component.html',
  styleUrls: ['./maps.component.css'],
})
export class MapsComponent implements AfterViewInit, OnDestroy {
  private notify = inject(NotificationService);
  private mapService = inject(MapService);
  private map!: Map;

  @Input() territoires: TerritoireResponseDTO[] = [];
  @Input() initialCenter: [number, number] = [-13.6777, 9.5350]; // Conakry
  @Input() initialZoom: number = 9;
  @Input() mapStyles: { [key: string]: string } = {
    streets: 'mapbox://styles/mapbox/streets-v11',
    hybrid: 'mapbox://styles/mapbox/satellite-streets-v11',
  };

  @Output() mapReady = new EventEmitter<Map>(); // ✅ nouvel événement

  currentStyle: 'streets' | 'hybrid' = 'streets';

  ngAfterViewInit(): void {
    this.map = this.mapService.initMap('map', this.mapStyles[this.currentStyle], this.initialCenter, this.initialZoom);
    this.map.addControl(new NavigationControl({ showCompass: true }), 'top-right');

    this.map.on('load', () => {
      this.mapReady.emit(this.map); // ✅ informe le parent
      this.loadTerritoires();
    });

    this.map.on('error', (e) => {
      const message = e.error?.message ?? 'Erreur inconnue sur la carte';
      this.notify.showAlert(message);
    });
  }

  private loadTerritoires(): void {
    if (!this.territoires?.length) return;
    this.territoires.forEach((t) => this.mapService.addTerritoireToMap(this.map, t));

    const bounds = this.mapService.calculateBounds(this.territoires);
    if (bounds) this.map.fitBounds(bounds, { padding: 50 });
  }

  switchStyle(style: 'streets' | 'hybrid'): void {
    if (this.currentStyle === style) return;
    this.currentStyle = style;
    this.map.setStyle(this.mapStyles[style]);
    this.map.once('style.load', () => this.loadTerritoires());
  }

  recenter(): void {
    this.map.flyTo({
      center: this.initialCenter,
      zoom: this.initialZoom,
      essential: true,
    });
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }
}
