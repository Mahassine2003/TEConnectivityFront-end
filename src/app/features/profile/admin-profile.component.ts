import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/user.model';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-admin-profile',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="dashboard-container">
      <!-- Navigation pour admin -->
      <nav class="main-nav">
        <div class="nav-content">
          <div class="nav-left">
            <div class="logo">
              <div class="te-logo">
                <div class="logo-symbol">
                  <div class="bar bar-1"></div>
                  <div class="bar bar-2"></div>
                  <div class="bar bar-3"></div>
                </div>
                <div class="logo-text">
                  <div class="te-main">TE</div>
                  <div class="te-sub">connectivity</div>
                </div>
              </div>
            </div>
            <div class="nav-links">
              <a routerLink="/dashboard" routerLinkActive="active" class="nav-link">Dashboard</a>
              <a routerLink="/users" routerLinkActive="active" class="nav-link">Users</a>
              <a routerLink="/planning" routerLinkActive="active" class="nav-link">Planning</a>
              <a routerLink="/leave-requests" routerLinkActive="active" class="nav-link">Leave Requests</a>
              <a routerLink="/admin-profile" routerLinkActive="active" class="nav-link">Profile</a>
            </div>
          </div>
          <div class="nav-right">
            <span class="welcome-text">Welcome, {{ currentUser?.firstName || 'User' }}</span>
            <span class="role-badge">{{ currentUser?.role }}</span>
            <button (click)="logout()" class="logout-btn">Logout</button>
          </div>
        </div>
      </nav>

      <!-- Contenu principal -->
      <div class="main-content">
        <div class="dashboard-card">
          <!-- Header -->
          <div class="page-header">
            <h1>Administrator Profile</h1>
            <p>View and manage your administrative profile information</p>
          </div>

          <!-- Profile Content -->
          <div class="profile-section">
            <!-- Loading State -->
            <div class="loading-state" *ngIf="isLoading">
              <p>Loading your profile...</p>
            </div>
            
            <!-- Error State -->
            <div class="error-state" *ngIf="errorMessage && !isLoading">
              <p class="error-message">{{ errorMessage }}</p>
              <button (click)="loadProfile()" class="retry-btn">Retry</button>
            </div>
            
            <!-- Profile Information -->
            <div class="profile-info" *ngIf="!isLoading && !errorMessage && currentUser">
              <!-- Personal Information -->
              <div class="info-card">
                <h3>Personal Information</h3>
                <div class="info-grid">
                  <div class="info-item">
                    <label>First Name</label>
                    <span>{{ currentUser.firstName || 'Not defined' }}</span>
                  </div>
                  <div class="info-item">
                    <label>Last Name</label>
                    <span>{{ currentUser.lastName || 'Not defined' }}</span>
                  </div>
                  <div class="info-item">
                    <label>Email</label>
                    <span>{{ currentUser.email }}</span>
                  </div>
                  <div class="info-item">
                    <label>TE ID</label>
                    <span>{{ currentUser.teId || 'Not defined' }}</span>
                  </div>
                </div>
              </div>

              <!-- Administrative Information -->
              <div class="info-card">
                <h3>Administrative Information</h3>
                <div class="info-grid">
                  <div class="info-item">
                    <label>Role</label>
                    <span class="role-badge admin">{{ currentUser.role }}</span>
                  </div>
                  <div class="info-item">
                    <label>Contract Type</label>
                    <span>{{ currentUser.contractType || 'Not defined' }}</span>
                  </div>
                  <div class="info-item">
                    <label>Start Date</label>
                    <span>{{ formatDate(currentUser.startDate) }}</span>
                  </div>
                  <div class="info-item">
                    <label>End Date</label>
                    <span>{{ formatDate(currentUser.endDate) || 'No end date' }}</span>
                  </div>
                </div>
              </div>

              <!-- System Access -->
              <div class="info-card">
                <h3>System Access & Permissions</h3>
                <div class="permissions-grid">
                  <div class="permission-item">
                    <span class="permission-icon">✓</span>
                    <span>User Management</span>
                  </div>
                  <div class="permission-item">
                    <span class="permission-icon">✓</span>
                    <span>Planning Management</span>
                  </div>
                  <div class="permission-item">
                    <span class="permission-icon">✓</span>
                    <span>Leave Request Approval</span>
                  </div>
                  <div class="permission-item">
                    <span class="permission-icon">✓</span>
                    <span>System Configuration</span>
                  </div>
                </div>
              </div>

              <!-- Leave Information -->
              <div class="info-card">
                <h3>Leave Information</h3>
                <div class="info-grid">
                  <div class="info-item">
                    <label>Leave Balance</label>
                    <span class="leave-balance">{{ currentUser.soldeDeConge || 0 }} days</span>
                  </div>
                  <div class="info-item">
                    <label>Account Status</label>
                    <span class="status-badge" [class]="'status-' + (currentUser.accountStatus || 'inactive')">
                      {{ currentUser.accountStatus || 'Inactive' }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Account Security -->
              <div class="info-card">
                <h3>Account Security</h3>
                <div class="security-info">
                  <p>Your administrator account is secured with JWT authentication.</p>
                  <p>Last login: {{ getCurrentTime() }}</p>
                  <p class="admin-note">As an administrator, you have full access to the system.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #ec7a00, #ff9900);
      padding: 20px;
      position: relative;
    }

    .main-nav {
      background: white;
      padding: 1rem 0;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      border-radius: 15px;
      margin-bottom: 2rem;
    }

    .nav-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .nav-left {
      display: flex;
      align-items: center;
      gap: 2rem;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .te-logo {
      display: flex;
      align-items: center;
      gap: 15px;
    }

    .logo-symbol {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .bar {
      height: 4px;
      border-radius: 2px;
      background: #ec7a00;
    }

    .bar-1 {
      width: 30px;
    }

    .bar-2 {
      width: 24px;
    }

    .bar-3 {
      width: 18px;
    }

    .logo-text {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
    }

    .te-main {
      font-size: 24px;
      font-weight: bold;
      color: #ec7a00;
      font-style: italic;
    }

    .te-sub {
      font-size: 12px;
      color: #ec7a00;
      font-style: italic;
      margin-top: -5px;
    }

    .nav-links {
      display: flex;
      gap: 1.5rem;
    }

    .nav-link {
      color: #333;
      text-decoration: none;
      font-weight: 600;
      font-size: 0.9rem;
      transition: color 0.2s ease;
      padding: 0.5rem 1rem;
      border-radius: 8px;
    }

    .nav-link:hover {
      color: #ec7a00;
      background: rgba(236, 122, 0, 0.1);
    }

    .nav-link.active {
      color: #ec7a00;
      background: rgba(236, 122, 0, 0.1);
    }

    .nav-right {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .welcome-text {
      color: #333;
      font-size: 0.9rem;
      font-weight: 600;
    }

    .role-badge {
      background: #ec7a00;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 15px;
      font-size: 0.8rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .role-badge.admin {
      background: #2E4957;
    }

    .logout-btn {
      background: #ec7a00;
      color: white;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 20px;
      cursor: pointer;
      font-size: 0.875rem;
      transition: all 0.3s ease;
    }

    .logout-btn:hover {
      background: #ff9900;
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(236, 122, 0, 0.3);
    }

    .main-content {
      display: flex;
      justify-content: center;
      align-items: flex-start;
      min-height: calc(100vh - 200px);
      padding-top: 2rem;
    }

    .dashboard-card {
      background: white;
      border-radius: 20px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      width: 100%;
      max-width: 1000px;
      padding: 40px;
      animation: fadeInUp 0.6s ease-out;
    }

    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .page-header {
      text-align: center;
      margin-bottom: 2rem;
    }

    .page-header h1 {
      color: #333;
      font-size: 2rem;
      font-weight: bold;
      margin-bottom: 0.5rem;
    }

    .page-header p {
      color: #666;
      font-size: 1.1rem;
      margin: 0;
    }

    .profile-section {
      background: #f8f9fa;
      padding: 2rem;
      border-radius: 15px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    }

    .loading-state,
    .error-state {
      text-align: center;
      padding: 3rem;
      color: #666;
    }

    .error-message {
      color: #e74c3c;
      margin-bottom: 1rem;
    }

    .retry-btn {
      background: #ec7a00;
      color: white;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.9rem;
    }

    .profile-info {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    .info-card {
      background: white;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
      transition: all 0.3s ease;
    }

    .info-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(236, 122, 0, 0.1);
    }

    .info-card h3 {
      color: #333;
      font-size: 1.25rem;
      font-weight: bold;
      margin: 0 0 1.5rem 0;
      padding-bottom: 0.5rem;
      border-bottom: 2px solid #ec7a00;
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
    }

    .info-item {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .info-item label {
      color: #666;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .info-item span {
      color: #333;
      font-weight: 600;
      font-size: 1rem;
    }

    .leave-balance {
      color: #ec7a00;
      font-size: 1.1rem;
      font-weight: bold;
    }

    .status-badge {
      padding: 0.25rem 0.75rem;
      border-radius: 15px;
      font-size: 0.8rem;
      font-weight: 600;
      text-transform: uppercase;
      display: inline-block;
      width: fit-content;
    }

    .status-Active {
      background: #d4edda;
      color: #155724;
    }

    .status-Inactive {
      background: #f8d7da;
      color: #721c24;
    }

    .permissions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }

    .permission-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem;
      background: #f8f9fa;
      border-radius: 8px;
      border-left: 4px solid #ec7a00;
    }

    .permission-icon {
      color: #ec7a00;
      font-size: 1.2rem;
      font-weight: bold;
    }

    .security-info {
      color: #666;
      line-height: 1.6;
    }

    .security-info p {
      margin: 0.5rem 0;
    }

    .admin-note {
      color: #2E4957;
      font-weight: 600;
      font-style: italic;
      margin-top: 1rem;
      padding: 0.75rem;
      background: rgba(46, 73, 87, 0.1);
      border-radius: 8px;
      border-left: 4px solid #2E4957;
    }

    @media (max-width: 768px) {
      .dashboard-card {
        margin: 1rem;
        padding: 2rem;
      }

      .info-grid {
        grid-template-columns: 1fr;
        gap: 1rem;
      }

      .permissions-grid {
        grid-template-columns: 1fr;
      }

      .info-card {
        padding: 1.5rem;
      }
    }
  `]
})
export class AdminProfileComponent implements OnInit {
  currentUser: User | null = null;
  isLoading: boolean = false;
  errorMessage: string = '';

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
        this.loadProfile();
      },
      error: (error) => {
        console.error('Error retrieving user information:', error);
        // Fallback to locally stored information
        this.authService.authState$.subscribe(state => {
          this.currentUser = state.user;
          this.loadProfile();
        });
      }
    });
  }

  loadProfile(): void {
    this.isLoading = true;
    this.errorMessage = '';
    
    // Load detailed user information from API
    this.http.get(`${environment.apiUrl}/users/me`).subscribe({
      next: (userData: any) => {
        console.log('Detailed user data loaded:', userData);
        // Update current user with detailed information
        if (this.currentUser) {
          this.currentUser = {
            ...this.currentUser,
            ...userData
          };
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading detailed user data:', error);
        // Continue with basic user info if detailed loading fails
        this.isLoading = false;
      }
    });
  }

  formatDate(dateString?: string): string {
    if (!dateString) return 'Not defined';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  getCurrentTime(): string {
    return new Date().toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  logout(): void {
    this.authService.logout();
  }
}
