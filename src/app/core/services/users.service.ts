import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User, UserCreateDto, UserUpdateDto, UserUpdateBackendDto, UserCreateDtoBackend, AdminSelfUpdateDto } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  private readonly API_URL = 'https://localhost:7256';

  constructor(private http: HttpClient) {}

  // GET /users - Récupérer tous les techniciens (GET /users)
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.API_URL}/users`);
  }

  // POST /users - Créer un nouvel utilisateur (POST /users)
  createUser(userData: UserCreateDto): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/users`, userData);
  }

  // PUT /users/{teId} - Mettre à jour un utilisateur (PUT /users/{teId})
  updateUser(teId: string, userData: UserCreateDtoBackend): Observable<any> {
    return this.http.put<any>(`${this.API_URL}/users/${teId}`, userData);
  }

  // DELETE /users/{teId} - Supprimer un utilisateur (DELETE /users/{teId})
  deleteUser(teId: string): Observable<any> {
    return this.http.delete<any>(`${this.API_URL}/users/${teId}`);
  }

  // PUT /users/{teId}/supervisor - Assigner un superviseur (PUT /users/{teId}/supervisor)
  assignSupervisor(teId: string, supervisorId: number): Observable<any> {
    return this.http.put<any>(`${this.API_URL}/users/${teId}/supervisor`, { supervisorId });
  }

  // GET /users/my-technicians - Récupérer les techniciens du superviseur (GET /users/my-technicians)
  getMyTechnicians(): Observable<User[]> {
    return this.http.get<User[]>(`${this.API_URL}/users/my-technicians`);
  }

  // GET /users/admins - Récupérer tous les admins (GET /users/admins)
  getAdmins(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/users/admins`);
  }

  // PUT /users/me - Mettre à jour le profil de l'utilisateur connecté (PUT /users/me)
  updateMyProfile(profileData: AdminSelfUpdateDto): Observable<any> {
    return this.http.put<any>(`${this.API_URL}/users/me`, profileData);
  }
} 