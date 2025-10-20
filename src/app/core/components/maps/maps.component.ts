import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject, OnInit } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import mapboxgl, { Map as MapboxMap, NavigationControl } from 'mapbox-gl';
import { NotificationService } from '../../services/modals/notification.service';
import { MapService } from '../../services/maps/maps.service';
import { TerritoireService } from '../../services/territory/territory.service';
import { TerritoireResponseDTO } from '../../utils/models/territory.model';
import { UserManagingService } from '../../services/user/user-managing.service';
import { UserResponseDTO } from '../../utils/models/user.model';

@Component({
  selector: 'app-maps',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './maps.component.html',
  styleUrls: ['./maps.component.css'],
})
export class MapsComponent implements OnInit {
  private mapService = inject(MapService);
  private territoireService = inject(TerritoireService);
  private notify = inject(NotificationService);
  private userService = inject(UserManagingService);
  private route = inject(ActivatedRoute);

  @Input() showFilters = true;
  @Input() territoires: TerritoireResponseDTO[] = [];
  @Input() initialCenter: [number, number] = [-13.6777, 9.5350];
  @Input() initialZoom = 9;
  @Output() mapReady = new EventEmitter<MapboxMap>();

  map!: MapboxMap;
  searchControl = new FormControl('');
  responsableControl = new FormControl('');
  loading = false;
  menuOpen = false;

  style: 'streets' | 'hybrid' = 'streets';
  styles = {
    streets: 'mapbox://styles/mapbox/streets-v12',
    hybrid: 'mapbox://styles/mapbox/satellite-streets-v12',
  };

  responsablesColors = new Map<string, string>();
  commerciaux: UserResponseDTO[] = [];

  ngOnInit(): void {
    this.initMap();
    this.setupSearchListeners();
    this.loadCommerciaux();
    this.route.queryParams.subscribe(params => {
      const id = params['id'];
      if (id) this.loadTerritoireById(+id);
    });
  }

  private loadCommerciaux(): void {
    this.userService.getAllUsers('', 0, 100).subscribe({
      next: res => this.commerciaux = res.content,
      error: () => this.commerciaux = [],
    });
  }

  private setupSearchListeners(): void {
    this.searchControl.valueChanges.pipe(debounceTime(300)).subscribe(() => this.loadTerritoires());
    this.responsableControl.valueChanges.pipe(debounceTime(300)).subscribe(() => this.loadTerritoires());
  }

  private initMap(): void {
    this.map = this.mapService.initMap('map', this.styles[this.style], this.initialCenter, this.initialZoom);
    this.map.addControl(new NavigationControl({ showCompass: true }), 'top-right');
    this.map.on('load', () => {
      this.mapReady.emit(this.map);
      this.loadTerritoires();
    });
    this.map.on('error', e => this.notify.showAlert(e.error?.message ?? 'Erreur de carte'));
  }

  loadTerritoires(): void {
    const nom = this.searchControl.value ?? '';
    const responsableNom = this.responsableControl.value ?? '';
    this.loading = true;
    this.territoireService.getAllTerritoires(nom, responsableNom, 0, 1000).subscribe({
      next: res => {
        this.territoires = res.content;
        this.assignColors();
        this.renderTerritoires();
        this.loading = false;
      },
      error: () => this.loading = false,
    });
  }

  private loadTerritoireById(id: number): void {
    this.territoireService.getTerritoireById(id).subscribe({
      next: territoire => {
        this.territoires = [territoire];
        this.assignColors();
        this.renderTerritoires();
        const bounds = this.mapService.calculateBounds(this.territoires);
        if (bounds) this.map.fitBounds(bounds, { padding: 50 });
        this.highlightTerritoire(territoire);
      },
      error: () => {},
    });
  }

  private assignColors(): void {
    const colors = ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd', '#8c564b', '#e377c2'];
    let idx = 0;
    this.responsablesColors.clear();
    this.territoires.forEach(t => {
      if (!this.responsablesColors.has(t.responsable)) {
        this.responsablesColors.set(t.responsable, colors[idx % colors.length]);
        idx++;
      }
    });
  }

  private renderTerritoires(): void {
    this.clearLayers();
    this.territoires.forEach(t => {
      const color = this.responsablesColors.get(t.responsable) ?? '#888888';
      this.mapService.addTerritoireToMap(this.map, t, color);
    });
    const bounds = this.mapService.calculateBounds(this.territoires);
    if (bounds) this.map.fitBounds(bounds, { padding: 50 });
  }

  private clearLayers(): void {
    this.territoires.forEach(t => {
      const id = `territoire-${t.id}`;
      ['fill', 'outline'].forEach(suffix => {
        const layer = `${id}-${suffix}`;
        if (this.map.getLayer(layer)) this.map.removeLayer(layer);
      });
      if (this.map.getSource(id)) this.map.removeSource(id);
    });
  }

  private highlightTerritoire(t: TerritoireResponseDTO): void {
    this.mapService.addTerritoireToMap(this.map, t, '#ff0000', true);
  }

  switchStyle(style: 'streets' | 'hybrid'): void {
    if (this.style === style) return;
    this.style = style;
    this.map.setStyle(this.styles[style]);
    this.map.once('style.load', () => this.renderTerritoires());
  }

  recenter(): void {
    this.map.flyTo({ center: this.initialCenter, zoom: this.initialZoom, essential: true });
  }

  resetFilters(): void {
    this.searchControl.setValue('');
    this.responsableControl.setValue('');
  }
}
