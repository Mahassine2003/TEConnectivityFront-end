import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { 
  Planning, 
  PlanningCreateDto, 
  PlanningResponse, 
  WeekPlanningResponse,
  PlanningByPlantResponse,
  PlanningDto,
  AssignmentDto,
  Plant,
  Shift,
  ActiveTechnician,
  Admin
} from '../models/planning.model';
import { resolveJsonReferences, hasJsonReferences } from '../utils/json-reference-resolver';

@Injectable({
  providedIn: 'root'
})
export class PlanningService {
  private apiUrl = 'https://localhost:7256/planning';

  constructor(private http: HttpClient) { }


  // Récupérer les plannings avec résolution des références JSON
  getPlannings(plantId: number, from?: Date, to?: Date): Observable<PlanningDto[]> {
    let params = new HttpParams();
    if (from) {
      params = params.set('from', from.toISOString().split('T')[0]);
    }
    if (to) {
      params = params.set('to', to.toISOString().split('T')[0]);
    }
    
    return this.http.get<any[]>(`https://localhost:7256/planning/plant/${plantId}`, { params })
      .pipe(
        map((response: any[]) => {
          // Check if response contains reference handler payloads
          if (hasJsonReferences(response)) {
            console.log('Detected ReferenceHandler.Preserve payload, resolving references...');
            const resolved = resolveJsonReferences(response);
            
            // Transform to minimal DTOs
            return resolved.map((planning: any) => ({
              id: planning.id,
              date: planning.date,
              plantId: planning.plantId,
              assignments: planning.assignments?.map((assignment: any) => ({
                id: assignment.id,
                technicianId: assignment.userId || assignment.technicianId,
                shiftId: assignment.shiftId,
                comment: assignment.comment
              })) || []
            })) as PlanningDto[];
          }
          
          // If no reference handler payloads, transform directly
          return response.map((planning: any) => ({
            id: planning.id,
            date: planning.date,
            plantId: planning.plantId,
            assignments: planning.assignments?.map((assignment: any) => ({
              id: assignment.id,
              technicianId: assignment.userId || assignment.technicianId,
              shiftId: assignment.shiftId,
              comment: assignment.comment
            })) || []
          })) as PlanningDto[];
        })
      );
  }

  // Récupérer les plannings par mois (nouvelle API)
  getPlanningsByMonth(plantId: number, month?: Date): Observable<any> {
    let params = new HttpParams();
    if (month) {
      // Construire la date manuellement pour éviter les problèmes de timezone
      const year = month.getFullYear();
      const monthNum = month.getMonth() + 1;
      const day = month.getDate();
      const dateString = `${year}-${monthNum.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
      params = params.set('month', dateString);
    }
    
    return this.http.get<any>(`https://localhost:7256/planning/monthly/${plantId}`, { params });
  }

  // Récupérer le calendrier de planning par plant (nouvelle API)
  getPlanningCalendarByPlant(plantId: number, from?: Date, to?: Date): Observable<any> {
    let params = new HttpParams();
    if (from) {
      // Construire la date manuellement pour éviter les problèmes de timezone
      const year = from.getFullYear();
      const month = from.getMonth() + 1;
      const day = from.getDate();
      const dateString = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
      params = params.set('from', dateString);
    }
    if (to) {
      const year = to.getFullYear();
      const month = to.getMonth() + 1;
      const day = to.getDate();
      const dateString = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
      params = params.set('to', dateString);
    }
    
    return this.http.get<any>(`https://localhost:7256/plannings/plant/${plantId}/calendar`, { params });
  }

  // Récupérer le planning d'un plant pour une période
  getPlanningByPlant(plantId: number, from?: Date, to?: Date): Observable<PlanningByPlantResponse[]> {
    let params = new HttpParams();
    if (from) {
      params = params.set('from', from.toISOString().split('T')[0]);
    }
    if (to) {
      params = params.set('to', to.toISOString().split('T')[0]);
    }
    
    return this.http.get<any[]>(`https://localhost:7256/planning/plant/${plantId}`, { params })
      .pipe(
        map((response: any[]) => {
          // Check if response contains reference handler payloads
          if (hasJsonReferences(response)) {
            console.log('Detected ReferenceHandler.Preserve payload, resolving references...');
            return resolveJsonReferences(response) as PlanningByPlantResponse[];
          }
          
          // If no reference handler payloads, return as-is
          return response as PlanningByPlantResponse[];
        })
      );
  }

  // Récupérer le planning quotidien pour un plant et une date spécifique
  getDailyPlanningForPlant(plantId: number, date: Date): Observable<any> {
    const params = new HttpParams()
      .set('date', date.toISOString().split('T')[0])
      .set('plantId', plantId.toString());
    
    return this.http.get<any>(`https://localhost:7256/planning/daily`, { params });
  }

  // Récupérer le planning quotidien
  getDailyPlanning(date: Date, plantId: number): Observable<PlanningResponse> {
    const params = new HttpParams()
      .set('date', date.toISOString().split('T')[0])
      .set('plantId', plantId.toString());
    return this.http.get<PlanningResponse>(`https://localhost:7256/planning/daily`, { params });
  }

  // Générer le planning de la semaine
  generateWeekPlanning(dto: PlanningCreateDto, overwrite: boolean = true): Observable<WeekPlanningResponse> {
    const params = new HttpParams().set('overwrite', overwrite.toString());
    return this.http.post<WeekPlanningResponse>(`https://localhost:7256/planning/generate-week`, dto, { params });
  }

  // Générer le planning du mois
  generateMonthPlanning(dto: PlanningCreateDto, overwrite: boolean = true, weekStart?: string): Observable<WeekPlanningResponse> {
    let params = new HttpParams().set('overwrite', overwrite.toString());
    if (weekStart) {
      params = params.set('weekStart', weekStart);
    }
    return this.http.post<WeekPlanningResponse>(`https://localhost:7256/planning/generate-month`, dto, { params });
  }

  // Mettre à jour un planning
  updatePlanning(id: number, dto: PlanningCreateDto): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`https://localhost:7256/planning/${id}`, dto);
  }

  // Récupérer les techniciens actifs
  getActiveTechnicians(): Observable<ActiveTechnician[]> {
    // D'après le code C# fourni, ces endpoints sont probablement dans UsersController
    const url = `https://localhost:7256/users/technicians/active`;
    console.log('Calling technicians endpoint:', url);
    return this.http.get<ActiveTechnician[]>(url);
  }

  // Méthode pour tester les URLs des techniciens
  testTechnicianUrls(): Observable<ActiveTechnician[]> {
    const urls = [
      `https://localhost:7256/technicians/active`,
      `https://localhost:7256/api/technicians/active`,
      `https://localhost:7256/api/users/technicians/active`,
      `https://localhost:7256/users/technicians/active`
    ];
    
    // Tester la première URL
    return this.http.get<ActiveTechnician[]>(urls[0]);
  }

  // Récupérer tous les admins
  getAllAdmins(): Observable<Admin[]> {
    // D'après le code C# fourni, ces endpoints sont probablement dans UsersController
    const url = `https://localhost:7256/users/admins`;
    console.log('Calling admins endpoint:', url);
    return this.http.get<Admin[]>(url);
  }

  // Récupérer les plants (si nécessaire)
  getPlants(): Observable<Plant[]> {
    return this.http.get<Plant[]>('https://localhost:7256/plants');
  }

  // Récupérer les shifts d'un plant
  getShiftsByPlant(plantId: number): Observable<Shift[]> {
    const params = new HttpParams().set('plantId', plantId.toString());
    return this.http.get<Shift[]>(`https://localhost:7256/shifts`, { params });
  }

  // Exporter le planning hebdomadaire en Excel
  exportWeekPlanning(plantId: number, anchor: Date): Observable<Blob> {
    // Construct date string directly to avoid timezone issues
    const year = anchor.getFullYear();
    const month = anchor.getMonth() + 1;
    const day = anchor.getDate();
    const anchorString = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    
    const params = new HttpParams()
      .set('plantId', plantId.toString())
      .set('anchor', anchorString);
    
    // Utiliser l'endpoint ExportController avec le bon routage
    return this.http.get(`https://localhost:7256/planning/export/week`, { 
      params, 
      responseType: 'blob' 
    });
  }

  // Récupérer tous les plannings avec les vrais shifts
  getAllPlannings(): Observable<any[]> {
    return this.http.get<any[]>(`https://localhost:7256/planning/all`);
  }

  // Récupérer les plannings d'un plant pour un mois spécifique
  getPlantPlanningsForMonth(plantId: number, month: Date): Observable<any> {
    const year = month.getFullYear();
    const monthNum = month.getMonth() + 1;
    const monthString = `${year}-${monthNum.toString().padStart(2, '0')}-01`;
    
    return this.http.get<any>(`https://localhost:7256/planning/plant/${plantId}?month=${monthString}`);
  }
} 