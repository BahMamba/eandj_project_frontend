import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { Page } from '../../utils/models/pagination.model';
import { UserDTO, UserResponseDTO, UserPasswordDTO } from '../../utils/models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserManagingService {
  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:8080/api/users';

  // 🔹 Récupérer tous les utilisateurs avec recherche & pagination
  getAllUsers(
    keyword: string = '',
    page: number = 0,
    size: number = 10
  ): Observable<Page<UserResponseDTO>> {
    let params = new HttpParams()
      .set('page', page)
      .set('size', size);

    if (keyword) {
      params = params.set('keyword', keyword);
    }

    return this.http.get<Page<UserResponseDTO>>(this.API_URL, { params })
      .pipe(catchError(err => throwError(() => err)));
  }

  // 🔹 Récupérer un utilisateur par ID
  getUserById(id: number): Observable<UserResponseDTO> {
    return this.http.get<UserResponseDTO>(`${this.API_URL}/${id}`)
      .pipe(catchError(err => throwError(() => err)));
  }

  // 🔹 Créer un commercial
  createCommercial(user: UserDTO): Observable<UserResponseDTO> {
    return this.http.post<UserResponseDTO>(`${this.API_URL}/commercial`, user)
      .pipe(catchError(err => throwError(() => err)));
  }

  // 🔹 Mettre à jour un utilisateur
  updateUser(id: number, user: UserDTO): Observable<UserResponseDTO> {
    return this.http.put<UserResponseDTO>(`${this.API_URL}/${id}`, user)
      .pipe(catchError(err => throwError(() => err)));
  }

  // 🔹 Supprimer un utilisateur
  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`)
      .pipe(catchError(err => throwError(() => err)));
  }

  // 🔹 Changement de mot de passe au premier login
  firstLoginChange(dto: UserPasswordDTO): Observable<UserResponseDTO> {
    return this.http.post<UserResponseDTO>(`${this.API_URL}/first-login`, dto)
      .pipe(catchError(err => throwError(() => err)));
  }
}
