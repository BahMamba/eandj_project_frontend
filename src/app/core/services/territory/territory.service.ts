// src/app/services/territoire/territoire.service.ts
import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { Page } from '../../utils/models/pagination.model';
import { TerritoireDTO, TerritoireResponseDTO } from '../../utils/models/territory.model';

@Injectable({ providedIn: 'root' })
export class TerritoireService {
  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:8080/api/territoires';

  // Récupérer tous les territoires avec pagination/filtres
   getAllTerritoires(
    nom: string = '',
    responsableNom: string = '',
    page: number = 0,
    size: number = 10
  ): Observable<Page<TerritoireResponseDTO>> {
    let params = new HttpParams()
      .set('page', page)
      .set('size', size);

    if (nom.trim()) params = params.set('nom', nom.trim());
    if (responsableNom.trim()) params = params.set('responsableNom', responsableNom.trim());

    return this.http
      .get<Page<TerritoireResponseDTO>>(this.API_URL, { params })
      .pipe(catchError(err => throwError(() => err)));
  }

  // Récupérer un territoire par ID
  getTerritoireById(id: number): Observable<TerritoireResponseDTO> {
    return this.http
      .get<TerritoireResponseDTO>(`${this.API_URL}/${id}`)
      .pipe(catchError((err) => throwError(() => err)));
  }

  // Créer un territoire
  createTerritoire(dto: TerritoireDTO): Observable<TerritoireResponseDTO> {
    return this.http
      .post<TerritoireResponseDTO>(this.API_URL, dto)
      .pipe(catchError((err) => throwError(() => err)));
  }

  // Mettre à jour un territoire
  updateTerritoire(id: number, dto: TerritoireDTO): Observable<TerritoireResponseDTO> {
    return this.http
      .put<TerritoireResponseDTO>(`${this.API_URL}/${id}`, dto)
      .pipe(catchError((err) => throwError(() => err)));
  }

  // Supprimer un territoire
  deleteTerritoire(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.API_URL}/${id}`)
      .pipe(catchError((err) => throwError(() => err)));
  }
}