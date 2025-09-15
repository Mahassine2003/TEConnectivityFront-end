import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-unified-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="main-nav">
      <div class="nav-content">
        <div class="nav-left">
          <div class="logo">
            <img src="assets/brand/te-logo.png.jpg" alt="TE Connectivity" style="height:60px;width:auto;">
          </div>
          <div class="nav-links">
            <a routerLink="/dashboard" routerLinkActive="active" class="nav-link">Dashboard</a>
            <a routerLink="/users" routerLinkActive="active" class="nav-link">Users</a>
            <a routerLink="/planning" routerLinkActive="active" class="nav-link">Planning</a>
            <a routerLink="/leave-requests" routerLinkActive="active" class="nav-link">Requests</a>
          </div>
        </div>
        <div class="nav-right">
          <span class="welcome-text">Welcome, {{ userName || 'User' }}</span>
          <button *ngIf="showAccountButton" (click)="handleAccountClick()" class="te-badge te-badge--admin">My Profile</button>
          <span *ngIf="!showAccountButton" class="te-badge te-badge--admin">{{ userRole }}</span>
          <button (click)="handleLogout()" class="logout-btn">Logout</button>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .main-nav {
      background: #f5f5f5;
      padding: 1.5rem 0;
      border-radius: 1rem;
      margin-bottom: 2rem;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
      border: 1px solid #e5e7eb;
    }

    .nav-content {
      max-width: 1400px;
      margin: 0 auto;
      padding: 0 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .nav-left {
      display: flex;
      align-items: center;
      gap: 3rem;
    }

    .logo {
      display: flex;
      align-items: center;
    }

    .nav-links {
      display: flex;
      gap: 1.5rem;

      .nav-link {
        color: #4b5563;
        text-decoration: none;
        font-weight: 600;
        padding: 0.75rem 1.5rem;
        border-radius: 0.75rem;
        transition: all 0.2s ease-in-out;
        position: relative;
        background: #f3f4f6;

        &.active {
          color: #E98300;
          background: rgba(233, 131, 0, 0.15);
          box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
        }

        &:hover {
          background: rgba(233, 131, 0, 0.1);
        }
      }
    }

    .nav-right {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }

    .welcome-text {
      color: #374151;
      font-weight: 600;
      font-size: 1rem;
      padding: 0.75rem 1.25rem;
      background: #f3f4f6;
      border-radius: 0.75rem;
      border-left: 3px solid #E98300;
    }

    .te-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0.75rem 1.5rem;
      border-radius: 12px;
      font-size: 0.875rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      transition: all 0.3s ease-in-out;
      cursor: pointer;
      border: none;
      text-decoration: none;
      position: relative;
      overflow: hidden;
      
      &.te-badge--admin {
        background: linear-gradient(135deg, #E98300, #ff6b35);
        color: white;
        box-shadow: 0 4px 12px rgba(233, 131, 0, 0.3);
        
        &:hover {
          background: linear-gradient(135deg, #ff6b35, #E98300);
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(233, 131, 0, 0.4);
        }
        
        &::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
          transition: left 0.5s;
        }
        
        &:hover::before {
          left: 100%;
        }
      }
    }

    .logout-btn {
      background: linear-gradient(135deg, #1E3A8A, #1e40af);
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 12px;
      cursor: pointer;
      font-size: 0.875rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      transition: all 0.3s ease-in-out;
      position: relative;
      overflow: hidden;
      box-shadow: 0 4px 12px rgba(30, 58, 138, 0.3);
      
      &:hover {
        background: linear-gradient(135deg, #1e40af, #1E3A8A);
        transform: translateY(-2px);
        box-shadow: 0 8px 20px rgba(30, 58, 138, 0.4);
      }
      
      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
        transition: left 0.5s;
      }
      
      &:hover::before {
        left: 100%;
      }
    }

    @media (max-width: 768px) {
      .nav-content {
        flex-direction: column;
        gap: 1rem;
        text-align: center;
      }

      .nav-left {
        flex-direction: column;
        gap: 1rem;
      }

      .nav-links {
        flex-wrap: wrap;
        justify-content: center;
      }

      .nav-right {
        flex-direction: column;
        gap: 1rem;
      }
    }
  `]
})
export class UnifiedNavbarComponent {
  @Input() userName: string = '';
  @Input() userRole: string = '';
  @Input() showAccountButton: boolean = false;
  
  @Output() accountClick = new EventEmitter<void>();
  @Output() logout = new EventEmitter<void>();

  handleAccountClick(): void {
    console.log('🔍 Navbar: Bouton Admin cliqué');
    console.log('🔍 Navbar: showAccountButton =', this.showAccountButton);
    this.accountClick.emit();
  }

  handleLogout(): void {
    console.log('🔍 Navbar: Bouton Logout cliqué');
    this.logout.emit();
  }
}
