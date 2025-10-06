// src/app/core/components/maps/maps.component.ts
import { CommonModule } from '@angular/common';
import { Component, Input, AfterViewInit, inject } from '@angular/core';
import maplibregl, { Map, NavigationControl, LngLatBounds } from 'maplibre-gl';
import { NotificationService } from '../../services/modals/notification.service';
import { TerritoireResponseDTO } from '../../utils/models/territory.model';

@Component({
  selector: 'app-maps',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './maps.component.html',
  styleUrl: './maps.component.css',
})
export class MapsComponent implements AfterViewInit {
  private notify = inject(NotificationService);
  private map!: Map;
  currentStyle: 'streets' | 'satellite' = 'streets';

  @Input() territoires: TerritoireResponseDTO[] = [];

  private readonly MAP_CONFIG = {
    container: 'map',
    center: [-13.6777, 9.5350] as [number, number], // Conakry
    zoom: 9,
    styles: {
      streets: 'https://api.maptiler.com/maps/streets-v2/style.json?key=do6ucjXvgd38gQyWUM3i',
      satellite: 'https://api.maptiler.com/maps/hybrid/style.json?key=do6ucjXvgd38gQyWUM3i',
    },
  };

  ngAfterViewInit(): void {
    this.initMap();
  }

  private initMap(): void {
    this.map = new maplibregl.Map({
      container: this.MAP_CONFIG.container,
      style: this.MAP_CONFIG.styles.streets,
      center: this.MAP_CONFIG.center,
      zoom: this.MAP_CONFIG.zoom,
    });

    this.map.addControl(new NavigationControl({ showCompass: true }), 'top-right');

    this.map.on('load', () => {
      this.loadTerritoires();
      setTimeout(() => this.map.resize(), 0); // Recalcul pour *ngIf
    });
  }

  switchStyle(style: 'streets' | 'satellite'): void {
    if (this.currentStyle === style) return;
    this.currentStyle = style;
    this.map.setStyle(this.MAP_CONFIG.styles[style]);
    this.map.once('style.load', () => this.loadTerritoires());
  }

  recenterToConakry(): void {
    this.map.flyTo({ center: this.MAP_CONFIG.center, zoom: this.MAP_CONFIG.zoom, essential: true });
  }

  private loadTerritoires(): void {
    this.territoires.forEach((territoire) => this.addTerritoireLayer(territoire));
    if (this.territoires.length) this.map.fitBounds(this.calculateBounds(), { padding: 50 });
  }

  private addTerritoireLayer({ id, nom, responsable, polygoneJson }: TerritoireResponseDTO): void {
    try {
      const geoJson = JSON.parse(polygoneJson);
      const sourceId = `territoire-${id}`;

      this.map.addSource(sourceId, { type: 'geojson', data: geoJson });

      this.map.addLayer({
        id: `${sourceId}-fill`,
        type: 'fill',
        source: sourceId,
        paint: { 'fill-color': '#4f46e5', 'fill-opacity': 0.3 },
      });

      this.map.addLayer({
        id: `${sourceId}-outline`,
        type: 'line',
        source: sourceId,
        paint: { 'line-color': '#4f46e5', 'line-width': 2, 'line-opacity': 0.8 },
      });

      this.map.on('click', `${sourceId}-fill`, (e) =>
        new maplibregl.Popup()
          .setLngLat(e.lngLat)
          .setHTML(`<b>${nom}</b><br>Responsable: ${responsable}`)
          .addTo(this.map)
      );

      this.map.on('mouseenter', `${sourceId}-fill`, () => (this.map.getCanvas().style.cursor = 'pointer'));
      this.map.on('mouseleave', `${sourceId}-fill`, () => (this.map.getCanvas().style.cursor = ''));
    } catch {
      this.notify.showAlert(`Erreur GeoJSON pour ${nom}`);
    }
  }

  private calculateBounds(): LngLatBounds {
    const bounds = new LngLatBounds();
    this.territoires.forEach(({ polygoneJson }) =>
      JSON.parse(polygoneJson).coordinates[0].forEach(([lng, lat]: [number, number]) =>
        bounds.extend([lng, lat])
      )
    );
    return bounds;
  }
}