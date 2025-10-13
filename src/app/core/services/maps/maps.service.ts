import { Injectable } from '@angular/core';
import mapboxgl, { Map, LngLatBounds } from 'mapbox-gl';
import { TerritoireResponseDTO } from '../../utils/models/territory.model';
import MapboxDraw from '@mapbox/mapbox-gl-draw';

@Injectable({ providedIn: 'root' })
export class MapService {
  private readonly MAPBOX_TOKEN =
    'pk.eyJ1IjoibW9ibGFjayIsImEiOiJjbWdqbDQ1bDkwMGJ5Mm5yMXBzNzYxbmxkIn0.mMvs8ksEjCdrgaXCAO9QiA';

  constructor() {
    mapboxgl.accessToken = this.MAPBOX_TOKEN;
  }

  /** Initialiser la carte */
  initMap(containerId: string, styleUrl: string, center: [number, number], zoom: number): Map {
    return new mapboxgl.Map({
      container: containerId,
      style: styleUrl,
      center,
      zoom,
      minZoom: 4,
      maxZoom: 18,
    });
  }

  /** Activer le dessin de polygone */
  enableDrawing(map: Map): MapboxDraw {
    const draw = new MapboxDraw({
      displayControlsDefault: false,
      controls: { polygon: true, trash: true },
      defaultMode: 'draw_polygon',
    });
    map.addControl(draw, 'top-left');
    return draw;
  }

  /** Récupérer le GeoJSON dessiné */
  getDrawnPolygonGeoJson(draw: MapboxDraw): string | null {
    const data = draw.getAll();
    return data.features.length ? JSON.stringify(data.features[0].geometry) : null;
  }

  /** Supprimer tous les dessins */
  clearDraw(draw: MapboxDraw): void {
    draw.deleteAll();
  }

  /**
   * Ajouter un territoire sur la carte
   * @param color Couleur dynamique pour le responsable
   */
  addTerritoireToMap(map: Map, territoire: TerritoireResponseDTO, color: string = '#4f46e5'): void {
    const { id, nom, responsable, polygoneJson } = territoire;
    const sourceId = `territoire-${id}`;

    try {
      const geoJson = JSON.parse(polygoneJson);

      if (!map.getSource(sourceId)) {
        map.addSource(sourceId, { type: 'geojson', data: geoJson });
      } else {
        (map.getSource(sourceId) as mapboxgl.GeoJSONSource).setData(geoJson);
      }

      this.addOrUpdateLayer(map, `${sourceId}-fill`, sourceId, 'fill', {
        'fill-color': color,
        'fill-opacity': 0.3,
      });

      this.addOrUpdateLayer(map, `${sourceId}-outline`, sourceId, 'line', {
        'line-color': color,
        'line-width': 2,
      });

      this.addTerritoireInteraction(map, `${sourceId}-fill`, nom, responsable);
    } catch (error) {
      console.error(`Erreur rendu territoire ${nom}:`, error);
    }
  }

  /** Créer ou mettre à jour une couche */
  private addOrUpdateLayer(
    map: Map,
    layerId: string,
    sourceId: string,
    type: mapboxgl.AnyLayer['type'],
    paint: mapboxgl.AnyPaint
  ): void {
    if (!map.getLayer(layerId)) {
      map.addLayer({ id: layerId, type, source: sourceId, paint });
    }
  }

  /** Interactions popup sur un territoire */
  private addTerritoireInteraction(map: Map, layerId: string, nom: string, responsable: string): void {
    map.on('click', layerId, (e) => {
      new mapboxgl.Popup()
        .setLngLat(e.lngLat)
        .setHTML(`<strong>${nom}</strong><br>Responsable : ${responsable}`)
        .addTo(map);
    });
    map.on('mouseenter', layerId, () => (map.getCanvas().style.cursor = 'pointer'));
    map.on('mouseleave', layerId, () => (map.getCanvas().style.cursor = ''));
  }

  /** Calculer les bounds de tous les territoires */
  calculateBounds(territoires: TerritoireResponseDTO[]): LngLatBounds | null {
    const bounds = new LngLatBounds();
    let valid = false;

    territoires.forEach((t) => {
      try {
        const geoJson = JSON.parse(t.polygoneJson);
        geoJson.coordinates[0].forEach(([lng, lat]: [number, number]) => bounds.extend([lng, lat]));
        valid = true;
      } catch {}
    });

    return valid ? bounds : null;
  }
}
