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


  enableDrawing(map: mapboxgl.Map): MapboxDraw {
    const draw = new MapboxDraw({
      displayControlsDefault: false,
      controls: {
        polygon: true,
        trash: true,
      },
      defaultMode: 'draw_polygon',
    });
    map.addControl(draw, 'top-left');
    return draw;
  }


  getDrawnPolygonGeoJson(draw: MapboxDraw): string | null {
    const data = draw.getAll();
    if (data.features.length === 0) return null;
    return JSON.stringify(data.features[0].geometry);
  }

  /** Nettoyer le dessin */
  clearDraw(draw: MapboxDraw): void {
    draw.deleteAll();
  }


  addTerritoireToMap(map: Map, territoire: TerritoireResponseDTO): void {
    const { id, nom, responsable, polygoneJson } = territoire;
    const sourceId = `territoire-${id}`;

    try {
      const geoJson = JSON.parse(polygoneJson);

      // Ajout ou mise à jour de la source
      if (!map.getSource(sourceId)) {
        map.addSource(sourceId, { type: 'geojson', data: geoJson });
      } else {
        (map.getSource(sourceId) as mapboxgl.GeoJSONSource).setData(geoJson);
      }

      // Couche de remplissage
      this.addOrUpdateLayer(map, `${sourceId}-fill`, sourceId, 'fill', {
        'fill-color': '#4f46e5',
        'fill-opacity': 0.3,
      });

      // Couche de contour
      this.addOrUpdateLayer(map, `${sourceId}-outline`, sourceId, 'line', {
        'line-color': '#4f46e5',
        'line-width': 2,
      });

      // Interaction
      this.addTerritoireInteraction(map, `${sourceId}-fill`, nom, responsable);
    } catch (error) {
      console.error(`Erreur lors du rendu du territoire ${nom}:`, error);
    }
  }

  private addOrUpdateLayer(
    map: Map,
    layerId: string,
    sourceId: string,
    type: mapboxgl.AnyLayer['type'],
    paint: mapboxgl.AnyPaint
  ): void {
    if (map.getLayer(layerId)) return;
    map.addLayer({ id: layerId, type, source: sourceId, paint });
  }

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

  calculateBounds(territoires: TerritoireResponseDTO[]): LngLatBounds | null {
    const bounds = new LngLatBounds();
    let valid = false;

    territoires.forEach((t) => {
      try {
        const geoJson = JSON.parse(t.polygoneJson);
        geoJson.coordinates[0].forEach(([lng, lat]: [number, number]) => bounds.extend([lng, lat]));
        valid = true;
      } catch {
        // ignorer les erreurs
      }
    });

    return valid ? bounds : null;
  }
}
