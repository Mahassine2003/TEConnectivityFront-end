import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LeaveRequestsService } from '../../core/services/leave-requests.service';
import { AuthService } from '../../core/services/auth.service';
import { UnifiedNavbarComponent } from '../../core/components/unified-navbar.component';
import { LeaveRequestResponse, CreateLeaveRequestRequest, LeaveBalance } from '../../core/models/leave-request.model';

@Component({
  selector: 'app-leave-requests',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    UnifiedNavbarComponent
  ],
  template: `
    <div class="leave-requests-container">
      <!-- Navigation unifiée -->
      <app-unified-navbar
        [userName]="currentUser?.firstName || 'User'"
        [userRole]="currentUser?.role || ''"
        [showAccountButton]="true"
        (accountClick)="showAccountInfo()"
        (logout)="logout()">
      </app-unified-navbar>

      <!-- Contenu principal -->
      <div class="main-content">
        <div class="leave-requests-card">
          <!-- En-tête de la page -->
          <div class="page-header">
            <h1>
              <span class="title-bar"></span>
              {{ isAdmin() ? 'Requests Management' : 'Requests' }}
            </h1>
            <p class="header-description">
              {{ isAdmin() ? '' : 'Gérez vos demandes de congé et consultez votre solde' }}
            </p>
          </div>

          <!-- Bouton pour créer une nouvelle demande (Techniciens) -->
          <div class="create-request-section" *ngIf="!isAdmin()">
            <button class="btn btn-primary create-btn" (click)="showCreateForm()">
              <i class="pi pi-plus"></i>
              Nouvelle Demande de Congé
            </button>
          </div>

          <!-- Boutons d'action pour les admins -->
          <div class="admin-actions" *ngIf="isAdmin()">
            <div class="admin-buttons-row">
              <!-- Boutons de basculement de vue -->
              <div class="view-mode-buttons">
                <button 
                  class="btn"
                  [class.btn-primary]="adminViewMode === 'all'"
                  [class.btn-outline]="adminViewMode !== 'all'"
                  (click)="adminViewMode = 'all'; loadRequests()"
                >
                  <i class="pi pi-list"></i>
                  All Requests
                </button>
                <button 
                  class="btn"
                  [class.btn-primary]="adminViewMode === 'supervised'"
                  [class.btn-outline]="adminViewMode !== 'supervised'"
                  (click)="adminViewMode = 'supervised'; loadRequests()"
                >
                  <i class="pi pi-users"></i>
                  My Supervised
                </button>
              </div>
              
              <!-- Bouton pour appliquer le statut quotidien -->
              <button class="btn btn-info apply-status-btn" (click)="applyTodayStatus()" [disabled]="applyingStatus">
                <i class="pi pi-refresh"></i>
                {{ applyingStatus ? 'Application...' : 'Appliquer Statut Quotidien' }}
              </button>
            </div>
          </div>

          <!-- Affichage du solde de congés pour les techniciens -->
          <div class="leave-balance-container" *ngIf="!isAdmin() && leaveBalance">
            <div class="balance-card">
              <div class="balance-header">
                <i class="pi pi-calendar"></i>
                <h3>Mon Solde de Congés {{ leaveBalance.year }}</h3>
              </div>
              <div class="balance-content">
                <div class="balance-item">
                  <span class="balance-label">Solde Restant:</span>
                  <span class="balance-value remaining">{{ leaveBalance.remaining }} jours</span>
                </div>
                <div class="balance-item">
                  <span class="balance-label">Congés Pris:</span>
                  <span class="balance-value taken">{{ leaveBalance.taken }} jours</span>
                </div>
                <div class="balance-item total">
                  <span class="balance-label">Total Alloué:</span>
                  <span class="balance-value total-value">{{ leaveBalance.remaining + leaveBalance.taken }} jours</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Formulaire de création de demande (Techniciens) -->
          <div class="create-form-container" *ngIf="!isAdmin() && showCreateFormFlag">
            <div class="create-form-card">
              <h3>Nouvelle Demande de Congé</h3>
              <form (ngSubmit)="submitLeaveRequest()" #leaveForm="ngForm">
                <div class="form-row">
                  <div class="form-group">
                    <label for="startDate">Date de début *</label>
                    <input 
                      type="date" 
                      id="startDate"
                      [(ngModel)]="newRequest.startDate" 
                      name="startDate"
                      required
                      [min]="today"
                      class="form-input"
                    />
                  </div>
                  
                  <div class="form-group">
                    <label for="duration">Durée (jours) *</label>
                    <input 
                      type="number" 
                      id="duration"
                      [(ngModel)]="newRequest.duration" 
                      name="duration"
                      required
                      min="1"
                      max="30"
                      class="form-input"
                    />
                  </div>
                </div>
                
                <div class="form-row">
                  <div class="form-group">
                    <label for="leaveType">Type de congé *</label>
                    <select 
                      id="leaveType"
                      [(ngModel)]="newRequest.leaveType" 
                      name="leaveType"
                      required
                      class="form-select"
                    >
                      <option value="">Sélectionner un type</option>
                      <option value="Congé annuel">Congé annuel</option>
                      <option value="Congé maladie">Congé maladie</option>
                      <option value="Congé maternité">Congé maternité</option>
                      <option value="Congé paternité">Congé paternité</option>
                      <option value="Congé sans solde">Congé sans solde</option>
                      <option value="Autre">Autre</option>
                    </select>
                  </div>
                </div>
                
                <div class="form-group">
                  <label for="userComment">Commentaire (optionnel)</label>
                  <textarea
                    id="userComment"
                    [(ngModel)]="newRequest.userComment" 
                    name="userComment"
                    rows="3"
                    placeholder="Décrivez la raison de votre demande..."
                    class="form-textarea"
                  ></textarea>
                </div>
                
                <div class="form-actions">
                  <button type="button" class="btn btn-outline" (click)="cancelCreateForm()">
                    Annuler
                  </button>
                  <button type="submit" class="btn btn-primary" [disabled]="submitting">
                    {{ submitting ? 'Envoi...' : 'Soumettre la demande' }}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <!-- Barre de recherche -->
          <div class="search-container">
            <div class="search-wrapper">
              <i class="pi pi-search search-icon"></i>
              <input 
                type="text" 
                placeholder="Search by technician name..."
                [(ngModel)]="searchTerm"
                (input)="filterRequests()"
                class="search-input"
              />
            </div>
          </div>

          <!-- Barre de filtres -->
          <div class="filters-container">
            <div class="filters-grid">
              <div class="filter-group">
                <label for="statusFilter">Status</label>
                <select 
                  id="statusFilter"
                  [(ngModel)]="selectedStatus" 
                  (change)="filterRequests()"
                  class="filter-select"
                >
                  <option value="">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
              
              <div class="filter-group">
                <label for="startDateFilter">Start Date</label>
                <input 
                  type="date" 
                  id="startDateFilter"
                  [(ngModel)]="startDate" 
                  (change)="filterRequests()"
                  class="form-input"
                />
              </div>
              
              <div class="filter-group">
                <label for="endDateFilter">End Date</label>
                <input 
                  type="date" 
                  id="endDateFilter"
                  [(ngModel)]="endDate" 
                  (change)="filterRequests()"
                  class="form-input"
                />
              </div>
            </div>
          </div>

          <!-- Table -->
          <div class="table-container">
            <div class="table-header">
              <h3>
                <i class="pi pi-calendar"></i>
                {{ isAdmin() ? (adminViewMode === 'all' ? 'All Requests' : 'My Supervised Requests') : 'My Requests' }} ({{ filteredRequests.length }})
              </h3>
              <div class="pagination-info">
                Showing {{ (currentPage - 1) * pageSize + 1 }} to {{ Math.min(currentPage * pageSize, filteredRequests.length) }} of {{ filteredRequests.length }} entries
              </div>
            </div>

            <table class="data-table">
              <thead>
                <tr>
                  <th *ngIf="isAdmin()">Technician</th>
                  <th>Request Type</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th *ngIf="isAdmin()">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let request of paginatedRequests">
                  <td *ngIf="isAdmin()">
                    <div class="technician-info">
                      <strong>{{ request.technician || 'Unknown' }}</strong>
                    </div>
                  </td>
                  <td>
                    <span class="leave-type">{{ request.leaveType }}</span>
                  </td>
                  <td>{{ request.startDate | date:'shortDate' }}</td>
                  <td>{{ request.end | date:'shortDate' }}</td>
                  <td>{{ request.duration }} days</td>
                  <td>
                    <span class="status-badge status-{{ request.status.toLowerCase() }}">
                      {{ request.status }}
                    </span>
                  </td>
                  <td>{{ request.submittedAt | date:'short' }}</td>
                  <td *ngIf="isAdmin()">
                    <div class="actions">
                      <button
                        class="btn btn-info btn-sm"
                        (click)="viewDetails(request)"
                        title="View Details"
                      >
                        <i class="pi pi-eye"></i>
                      </button>
                      <!-- Boutons Approve/Reject seulement pour "My Supervised Requests" -->
                      <button
                        *ngIf="adminViewMode === 'supervised' && request.status === 'Pending'"
                        class="btn btn-success btn-sm"
                        (click)="approveRequest(request)"
                        title="Approve"
                      >
                        <i class="pi pi-check"></i>
                      </button>
                      <button
                        *ngIf="adminViewMode === 'supervised' && request.status === 'Pending'"
                        class="btn btn-danger btn-sm"
                        (click)="rejectRequest(request)"
                        title="Reject"
                      >
                        <i class="pi pi-times"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>

            <!-- Pagination -->
            <div class="pagination" *ngIf="filteredRequests.length > pageSize">
              <button 
                class="btn btn-outline" 
                [disabled]="currentPage === 1"
                (click)="previousPage()"
              >
                Previous
              </button>
              <span class="page-info">
                Page {{ currentPage }} of {{ totalPages }}
              </span>
              <button 
                class="btn btn-outline" 
                [disabled]="currentPage === totalPages"
                (click)="nextPage()"
              >
                Next
              </button>
            </div>

            <div class="empty-state" *ngIf="filteredRequests.length === 0">
              <i class="pi pi-inbox"></i>
              <h3>No Requests Found</h3>
              <p>No requests match your current filters.</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Detail Modal -->
    <div class="modal" *ngIf="detailDialogVisible" (click)="closeDetailDialog($event)">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>Request Details</h3>
          <button class="close-btn" (click)="detailDialogVisible = false">&times;</button>
        </div>
        <div class="modal-body" *ngIf="selectedRequest">
          <div class="detail-row">
            <div class="detail-group" *ngIf="isAdmin()">
              <label>Technician:</label>
              <span>{{ selectedRequest.technician || 'Unknown' }}</span>
            </div>
            <div class="detail-group">
              <label>Request Type:</label>
              <span>{{ selectedRequest.leaveType }}</span>
            </div>
          </div>
          <div class="detail-row">
            <div class="detail-group">
              <label>Start Date:</label>
              <span>{{ selectedRequest.startDate | date:'fullDate' }}</span>
            </div>
            <div class="detail-group">
              <label>End Date:</label>
              <span>{{ selectedRequest.end | date:'fullDate' }}</span>
            </div>
          </div>
          <div class="detail-row">
            <div class="detail-group">
              <label>Duration:</label>
              <span>{{ selectedRequest.duration }} days</span>
            </div>
            <div class="detail-group">
              <label>Status:</label>
              <span class="status-badge status-{{ selectedRequest.status.toLowerCase() }}">
                {{ selectedRequest.status }}
              </span>
            </div>
          </div>
          <div class="detail-row">
            <div class="detail-group">
              <label>Submitted:</label>
              <span>{{ selectedRequest.submittedAt | date:'full' }}</span>
            </div>
          </div>
          <div class="detail-row full-width">
            <div class="detail-group">
              <label>User Comment:</label>
              <p class="comment">{{ selectedRequest.userComment || 'No comment provided' }}</p>
            </div>
          </div>
          <div class="detail-row full-width" *ngIf="selectedRequest.supervisorComment">
            <div class="detail-group">
              <label>Supervisor Comment:</label>
              <p class="comment">{{ selectedRequest.supervisorComment }}</p>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" (click)="detailDialogVisible = false">Close</button>
        </div>
      </div>
    </div>

    <!-- Action Modal -->
    <div class="modal" *ngIf="actionDialogVisible" (click)="closeActionDialog($event)">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>{{ actionDialogTitle }}</h3>
          <button class="close-btn" (click)="actionDialogVisible = false">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>Comment (optional):</label>
            <textarea
              [(ngModel)]="actionComment"
              rows="3"
              placeholder="Add a comment about your decision..."
              class="form-textarea"
            ></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" (click)="actionDialogVisible = false">Cancel</button>
          <button 
            class="btn"
            [class]="actionType === 'approve' ? 'btn-success' : 'btn-danger'"
            (click)="confirmAction()"
          >
            {{ actionType === 'approve' ? 'Approve' : 'Reject' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Account Information Modal -->
    <div class="te-modal-custom">
      <div class="modal-overlay" *ngIf="showAccountModal" (click)="closeAccountInfo()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h2>Account Information</h2>
            <button class="close-btn" (click)="closeAccountInfo()">×</button>
          </div>
          <div class="modal-body">
            <div class="info-item">
              <label>Full Name</label>
              <span>{{ currentUser?.firstName }} {{ currentUser?.lastName || 'Not defined' }}</span>
            </div>
            <div class="info-item">
              <label>Email</label>
              <span>{{ currentUser?.email }}</span>
            </div>
            <div class="info-item">
              <label>TE ID</label>
              <span>{{ currentUser?.teId || 'Not defined' }}</span>
            </div>
            <div class="info-item">
              <label>Station</label>
              <span>{{ currentUser?.station || 'Not defined' }}</span>
            </div>
            <div class="info-item">
              <label>Role</label>
              <span class="te-badge te-badge--admin">{{ currentUser?.role }}</span>
            </div>
            <div class="info-item">
              <label>Account Status</label>
              <span class="te-badge te-badge--active">{{ currentUser?.accountStatus || 'Not defined' }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .no-permission-text {
      color: #6c757d;
      font-size: 0.8rem;
      font-style: italic;
      padding: 0.25rem 0.5rem;
      background: #f8f9fa;
      border-radius: 4px;
      border: 1px solid #dee2e6;
    }
    
    .supervision-badge {
      display: inline-block;
      padding: 0.25rem 0.5rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 500;
      text-align: center;
      min-width: 100px;
    }
    
    .supervision-badge.supervised {
      background-color: #d4edda;
      color: #155724;
      border: 1px solid #c3e6cb;
    }
    
    .supervision-badge.not-supervised {
      background-color: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }
    
    .admin-actions {
      margin-bottom: 1.5rem;
    }
    
    .admin-buttons-row {
      display: flex;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }
    
    .view-mode-buttons {
      display: flex;
      gap: 0.5rem;
    }
    
    .view-mode-buttons .btn {
      min-width: 140px;
    }
    
    .apply-status-btn {
      margin-left: auto;
      min-width: 200px;
    }
    
    @media (max-width: 768px) {
      .admin-buttons-row {
        flex-direction: column;
        align-items: stretch;
      }
      
      .apply-status-btn {
        margin-left: 0;
        margin-top: 0.5rem;
      }
    }
  `],
  styleUrls: ['./leave-requests.component.scss']
})
export class LeaveRequestsComponent implements OnInit {
  requests: LeaveRequestResponse[] = [];
  filteredRequests: LeaveRequestResponse[] = [];
  loading = false;
  searchTerm = '';
  selectedStatus = '';
  startDate = '';
  endDate = '';
  
  // Pagination
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;
  paginatedRequests: LeaveRequestResponse[] = [];

  // Dialog states
  detailDialogVisible = false;
  actionDialogVisible = false;
  selectedRequest: LeaveRequestResponse | null = null;
  actionType: 'approve' | 'reject' = 'approve';
  actionComment = '';
  actionDialogTitle = '';

  // Math utility for template
  Math = Math;

  // Current user
  currentUser: any = null;
  leaveBalance: LeaveBalance | null = null;
  showAccountModal = false;

  // Nouveau formulaire de demande
  showCreateFormFlag = false;
  submitting = false;
  newRequest: CreateLeaveRequestRequest = {
    startDate: '',
    duration: 1,
    leaveType: '',
    userComment: ''
  };

  // Statut quotidien
  applyingStatus = false;

  // Date d'aujourd'hui pour la validation
  today = new Date().toISOString().split('T')[0];

  // Techniciens supervisés par l'admin connecté
  supervisedTechnicians: any[] = [];

  // Mode d'affichage pour les admins
  adminViewMode: 'all' | 'supervised' = 'all';

  constructor(
    private leaveRequestsService: LeaveRequestsService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.loadCurrentUser();
    this.loadRequests();
    this.loadLeaveBalance();
    
    // Charger les techniciens supervisés si c'est un admin
    if (this.isAdmin()) {
      this.loadSupervisedTechnicians();
    }
  }

  loadCurrentUser(): void {
    // D'abord essayer de récupérer l'utilisateur depuis le state local
    const localUser = this.authService.getCurrentUserSync();
    if (localUser) {
      this.currentUser = localUser;
      console.log('🔍 Utilisateur récupéré depuis le state local:', this.currentUser);
    }

    // Ensuite essayer de récupérer depuis l'API pour avoir les données les plus récentes
    this.authService.getCurrentUser().subscribe({
      next: (user: any) => {
        this.currentUser = user;
        console.log('🔍 Utilisateur chargé depuis l\'API:', this.currentUser);
      },
      error: (error: any) => {
        console.error('Error loading current user from API:', error);
        // Si l'API échoue, on garde l'utilisateur local s'il existe
        if (!this.currentUser && localUser) {
          this.currentUser = localUser;
          console.log('🔍 Utilisation de l\'utilisateur local après erreur API');
        }
      }
    });
  }

  logout(): void {
    this.authService.logout();
  }

  showAccountInfo(): void {
    console.log('🔍 showAccountInfo() appelée');
    console.log('🔍 showAccountModal avant:', this.showAccountModal);
    console.log('🔍 currentUser avant:', this.currentUser);
    
    // Forcer la détection des changements
    this.showAccountModal = true;
    console.log('🔍 showAccountModal après:', this.showAccountModal);
    console.log('🔍 currentUser après:', this.currentUser);
    
    // Vérifier si le modal est visible dans le DOM
    setTimeout(() => {
      const modal = document.querySelector('.te-modal-custom .modal-overlay') as HTMLElement;
      console.log('🔍 Modal dans le DOM:', modal);
      console.log('🔍 Modal visible:', modal ? modal.style.display !== 'none' : false);
    }, 100);
  }

  closeAccountInfo(): void {
    this.showAccountModal = false;
  }

  isAdmin(): boolean {
    return this.currentUser?.role === 'Admin';
  }

  // Charger les techniciens supervisés par l'admin
  loadSupervisedTechnicians() {
    this.leaveRequestsService.getSupervisedTechnicians().subscribe({
      next: (technicians: any[]) => {
        this.supervisedTechnicians = technicians;
        console.log('Techniciens supervisés chargés:', this.supervisedTechnicians);
      },
      error: (error: any) => {
        console.error('Error loading supervised technicians:', error);
        this.supervisedTechnicians = [];
      }
    });
  }

  // Basculer entre les modes d'affichage pour les admins
  toggleAdminViewMode() {
    this.adminViewMode = this.adminViewMode === 'all' ? 'supervised' : 'all';
    this.loadRequests();
  }

  // Vérifier si l'admin est le superviseur du technicien
  canManageRequest(request: LeaveRequestResponse): boolean {
    if (!this.isAdmin()) {
      return false;
    }
    
    // En mode "supervised", toutes les demandes affichées peuvent être gérées
    if (this.adminViewMode === 'supervised') {
      return true;
    }
    
    // En mode "all", vérifier si le technicien est supervisé
    if (request.technician && this.supervisedTechnicians.length > 0) {
      return this.supervisedTechnicians.some(tech => 
        (tech.firstName + ' ' + tech.lastName).trim() === request.technician!.trim()
      );
    }
    
    // Si pas de techniciens supervisés chargés ou pas de technicien spécifié, 
    // ne pas permettre la gestion par défaut
    return false;
  }

  loadRequests() {
    this.loading = true;
    
    if (this.isAdmin()) {
      // Pour les admins, charger selon le mode d'affichage
      if (this.adminViewMode === 'all') {
        this.leaveRequestsService.getAllRequests().subscribe({
          next: (requests: LeaveRequestResponse[]) => {
            this.requests = requests;
            this.filteredRequests = this.requests;
            this.updatePagination();
            this.loading = false;
          },
          error: (error: any) => {
            console.error('Error loading all requests:', error);
            this.loading = false;
          }
        });
      } else {
        this.leaveRequestsService.getSupervisedRequests().subscribe({
          next: (requests: LeaveRequestResponse[]) => {
            this.requests = requests;
            this.filteredRequests = this.requests;
            this.updatePagination();
            this.loading = false;
          },
          error: (error: any) => {
            console.error('Error loading supervised requests:', error);
            this.loading = false;
          }
        });
      }
    } else {
      // Pour les techniciens, charger leurs propres demandes
      this.leaveRequestsService.getMyLeaveRequests().subscribe({
        next: (requests: LeaveRequestResponse[]) => {
          this.requests = requests;
          this.filteredRequests = this.requests;
          this.updatePagination();
          this.loading = false;
        },
        error: (error: any) => {
          console.error('Error loading my requests:', error);
          this.loading = false;
        }
      });
    }
  }

  loadLeaveBalance() {
    if (!this.isAdmin()) {
      this.leaveRequestsService.getMyBalance().subscribe({
        next: (balance: LeaveBalance) => {
          this.leaveBalance = balance;
        },
        error: (error: any) => {
          console.error('Error loading leave balance:', error);
        }
      });
    }
  }

  // Nouveau formulaire de demande
  showCreateForm() {
    this.showCreateFormFlag = true;
    this.resetNewRequest();
  }

  cancelCreateForm() {
    this.showCreateFormFlag = false;
    this.resetNewRequest();
  }

  resetNewRequest() {
    this.newRequest = {
      startDate: '',
      duration: 1,
      leaveType: '',
      userComment: ''
    };
  }

  submitLeaveRequest() {
    if (!this.newRequest.startDate || !this.newRequest.leaveType || this.newRequest.duration < 1) {
      return;
    }

    this.submitting = true;
    this.leaveRequestsService.createLeaveRequest(this.newRequest).subscribe({
      next: (response: any) => {
        console.log('Demande de congé créée:', response);
        this.submitting = false;
        this.showCreateFormFlag = false;
        this.resetNewRequest();
        this.loadRequests(); // Recharger la liste
        this.loadLeaveBalance(); // Recharger le solde
      },
      error: (error: any) => {
        console.error('Error creating leave request:', error);
        this.submitting = false;
      }
    });
  }

  // Application du statut quotidien (Admin)
  applyTodayStatus() {
    this.applyingStatus = true;
    this.leaveRequestsService.applyTodayStatus().subscribe({
      next: (response: any) => {
        console.log('Statut quotidien appliqué:', response);
        this.applyingStatus = false;
        // Optionnel : recharger les données
        this.loadRequests();
      },
      error: (error: any) => {
        console.error('Error applying today status:', error);
        this.applyingStatus = false;
      }
    });
  }

  filterRequests() {
    this.filteredRequests = this.requests.filter(request => {
      const matchesSearch = !this.searchTerm || 
        (request.technician && request.technician.toLowerCase().includes(this.searchTerm.toLowerCase()));
      
      const matchesStatus = !this.selectedStatus || 
        request.status === this.selectedStatus;
      
      const matchesDate = !this.startDate || !this.endDate ||
        (new Date(request.startDate) >= new Date(this.startDate) && 
         new Date(request.end) <= new Date(this.endDate));
      
      return matchesSearch && matchesStatus && matchesDate;
    });
    
    this.currentPage = 1;
    this.updatePagination();
  }

  updatePagination() {
    this.totalPages = Math.ceil(this.filteredRequests.length / this.pageSize);
    this.paginatedRequests = this.filteredRequests.slice(
      (this.currentPage - 1) * this.pageSize,
      this.currentPage * this.pageSize
    );
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagination();
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePagination();
    }
  }

  viewDetails(request: LeaveRequestResponse) {
    this.selectedRequest = request;
    this.detailDialogVisible = true;
  }

  approveRequest(request: LeaveRequestResponse) {
    this.selectedRequest = request;
    this.actionType = 'approve';
    this.actionDialogTitle = 'Approve Request';
    this.actionComment = '';
    this.actionDialogVisible = true;
  }

  rejectRequest(request: LeaveRequestResponse) {
    this.selectedRequest = request;
    this.actionType = 'reject';
    this.actionDialogTitle = 'Reject Request';
    this.actionComment = '';
    this.actionDialogVisible = true;
  }

  confirmAction() {
    if (!this.selectedRequest) return;

    const status = this.actionType === 'approve' ? 'Approved' : 'Rejected';
    
    this.leaveRequestsService.updateRequestStatus(
      this.selectedRequest.id, 
      status, 
      this.actionComment
    ).subscribe({
      next: () => {
        // Update local data
        const index = this.requests.findIndex(r => r.id === this.selectedRequest!.id);
        if (index !== -1) {
          this.requests[index].status = status;
          this.requests[index].supervisorComment = this.actionComment;
          this.filterRequests();
        }
        
        this.actionDialogVisible = false;
        this.selectedRequest = null;
        this.actionComment = '';
      },
      error: (error: any) => {
        console.error('Error updating request:', error);
      }
    });
  }

  closeDetailDialog(event: Event) {
    if (event.target === event.currentTarget) {
      this.detailDialogVisible = false;
    }
  }

  closeActionDialog(event: Event) {
    if (event.target === event.currentTarget) {
      this.actionDialogVisible = false;
    }
  }

} 