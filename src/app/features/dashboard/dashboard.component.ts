import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

import { UnifiedNavbarComponent } from '../../core/components/unified-navbar.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, UnifiedNavbarComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  myTechnicians: User[] = [];
  showTechniciansList: boolean = false;
  isLoadingTechnicians: boolean = false;
  techniciansError: string | null = null;
  showAccountModal: boolean = false;

  // Nouvelles propriétés pour les statistiques
  techniciansOnLeaveCount: number = 0;
  assignedTechniciansByPlant: { plantId: number; plantName: string; count: number }[] = [];
  availableTechnicians: number = 0;

  constructor(
    private authService: AuthService,
    private router: Router,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    // Retrieve connected user information
    this.authService.getCurrentUser().subscribe({
      next: (user) => {
        this.currentUser = user;
        console.log('User information retrieved:', user);
        
        // Load technicians if user is admin
        if (this.isAdmin()) {
          this.loadMyTechnicians();
          this.loadTechnicianStatistics();
        }
      },
      error: (error) => {
        console.error('Error retrieving user information:', error);
        // Fallback to locally stored information
        this.authService.authState$.subscribe(state => {
          this.currentUser = state.user;
          
          // Load technicians if user is admin
          if (this.isAdmin()) {
            this.loadMyTechnicians();
            this.loadTechnicianStatistics();
          }
        });
      }
    });
  }

  loadMyTechnicians(): void {
    this.isLoadingTechnicians = true;
    this.techniciansError = null;
    console.log('Loading technicians for admin...');
    
    this.http.get<any[]>(`${environment.apiUrl}/users/my-technicians`).subscribe({
      next: (technicians) => {
        console.log('Raw technicians response:', technicians);
        // Map the response to match our User interface
        this.myTechnicians = technicians.map(tech => ({
          id: tech.id,
          firstName: tech.firstName,
          lastName: tech.lastName,
          email: tech.email,
          teId: tech.teId,
          role: 'Technicien',
          accountStatus: 'Active'
        }));
        console.log('Mapped technicians:', this.myTechnicians);
        this.isLoadingTechnicians = false;
      },
      error: (error) => {
        console.error('Error loading technicians:', error);
        this.techniciansError = 'Failed to load technicians. Please try again.';
        this.myTechnicians = [];
        this.isLoadingTechnicians = false;
      }
    });
  }

  // Nouvelle méthode pour charger les statistiques des techniciens
  loadTechnicianStatistics(): void {
    if (!this.isAdmin()) return;
    
    // Charger le nombre de techniciens disponibles (actifs)
    this.http.get<any[]>(`${environment.apiUrl}/users/technicians/active`).subscribe({
      next: (response) => {
        this.availableTechnicians = response.length;
        this.updateStatistics();
      },
      error: (error) => {
        console.error('Error loading available technicians:', error);
        this.availableTechnicians = 0;
      }
    });

    // Charger le nombre de techniciens en congé (inactifs)
    this.loadTechniciansOnLeaveCount();

    // Charger les techniciens par usine
    this.loadTechniciansByPlant();
  }

  // Méthode pour charger le nombre de techniciens en congé (inactifs)
  private loadTechniciansOnLeaveCount(): void {
    this.http.get<{ count: number }>(`${environment.apiUrl}/users/technicians/inactive/count`).subscribe({
      next: (response) => {
        this.techniciansOnLeaveCount = response.count;
        this.updateStatistics();
      },
      error: (error) => {
        console.error('Error loading inactive technicians count:', error);
        this.techniciansOnLeaveCount = 0;
        this.updateStatistics();
      }
    });
  }

  // Méthode pour charger les techniciens par usine
  private loadTechniciansByPlant(): void {
    // Charger d'abord la liste des usines
    this.http.get<any[]>(`${environment.apiUrl}/plants`).subscribe({
      next: (plants) => {
        this.assignedTechniciansByPlant = [];
        
        // Pour chaque usine, charger le nombre de techniciens
        plants.forEach(plant => {
          this.http.get<{ total: number; plantId: number }>(
            `${environment.apiUrl}/users/plant/${plant.id}/technicians/count?onlyActive=true`
          ).subscribe({
            next: (response) => {
              this.assignedTechniciansByPlant.push({
                plantId: plant.id,
                plantName: plant.location,
                count: response.total
              });
              this.updateStatistics();
            },
            error: (error) => {
              console.error(`Error loading technicians count for plant ${plant.id}:`, error);
              this.assignedTechniciansByPlant.push({
                plantId: plant.id,
                plantName: plant.location,
                count: 0
              });
            }
          });
        });
      },
      error: (error) => {
        console.error('Error loading plants:', error);
      }
    });
  }

  // Mettre à jour les statistiques
  private updateStatistics(): void {
    // Les statistiques sont mises à jour automatiquement via les propriétés
    console.log('Statistiques mises à jour:', {
      available: this.availableTechnicians,
      onLeave: this.techniciansOnLeaveCount,
      byPlant: this.assignedTechniciansByPlant
    });
  }

  // Méthode pour rafraîchir les statistiques
  refreshStatistics(): void {
    this.loadTechnicianStatistics();
  }

  showMyTechnicians(): void {
    this.showTechniciansList = !this.showTechniciansList;
  }

  showAccountInfo(): void {
    this.showAccountModal = true;
  }

  closeAccountInfo(): void {
    this.showAccountModal = false;
  }

  isAdmin(): boolean {
    return this.currentUser?.role === 'Admin';
  }

  isTechnician(): boolean {
    return this.currentUser?.role === 'Technician';
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
  }

  exportPlanning(): void {
    // TODO: Implement planning export
    console.log('Export planning');
    // Navigate to export page or trigger export
    this.router.navigate(['/export']);
  }

  logout(): void {
    this.authService.logout();
  }
}

