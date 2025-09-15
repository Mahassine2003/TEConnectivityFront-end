import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LeaveRequest, CreateLeaveRequestRequest, UpdateLeaveRequestRequest, LeaveRequestFilter } from '../models/leave-request.model';

@Injectable({
  providedIn: 'root'
})
export class LeaveRequestsService {
  private readonly API_URL = 'https://localhost:7256';

  constructor(private http: HttpClient) {}

  // POST /leave-requests - Créer une demande de congé (Technicien)
  createLeaveRequest(leaveRequestData: CreateLeaveRequestRequest): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/leave-requests`, leaveRequestData);
  }

  // GET /leave-requests/me - Récupérer mes demandes de congé (Technicien)
  getMyLeaveRequests(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/leave-requests/me`);
  }

  // GET /leave-requests - Récupérer toutes les demandes (Admin)
  getAllRequests(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/leave-requests`);
  }

  // GET /leave-requests/supervised - Récupérer les demandes supervisées (Admin)
  getSupervisedRequests(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/leave-requests/supervised`);
  }

  // PUT /leave-requests/{id} - Mettre à jour le statut d'une demande (Admin)
  updateRequestStatus(id: number, status: string, comment: string): Observable<any> {
    return this.http.put<any>(`${this.API_URL}/leave-requests/${id}`, {
      status: status,
      comment: comment
    });
  }

  // GET /leave-requests/me/balance - Récupérer le solde de congés du technicien
  getMyBalance(): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/leave-requests/me/balance`);
  }

  // POST /leave-requests/apply-today-status - Appliquer le statut quotidien (Admin)
  applyTodayStatus(): Observable<any> {
    return this.http.post<any>(`${this.API_URL}/leave-requests/apply-today-status`, {});
  }

  // GET /users/supervised - Récupérer les techniciens supervisés par l'admin
  getSupervisedTechnicians(): Observable<any[]> {
    return this.http.get<any[]>(`${this.API_URL}/users/supervised`);
  }
} 