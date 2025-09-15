import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-technician-navbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav class="main-nav">
      <div class="nav-content">
        <div class="nav-left">
          <div class="logo">
            <img src="assets/brand/te-logo.png.jpg" alt="TE Connectivity" style="height:60px;width:auto;">
          </div>
        </div>
        <div class="nav-right">
          <span class="welcome-text">Welcome, {{ userName || 'User' }}</span>
          <span class="te-badge te-badge--technician">{{ userRole }}</span>
          <button (click)="onLogout()" class="logout-btn">Logout</button>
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
    }

    .logo {
      display: flex;
      align-items: center;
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
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-size: 0.875rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      transition: all 0.2s ease-in-out;
      
      &.te-badge--technician {
        background: #E98300;
        color: white;
        box-shadow: 0 2px 4px rgba(233, 131, 0, 0.2);
        
        &:hover {
          background: #ff9900;
          transform: translateY(-1px);
          box-shadow: 0 4px 8px rgba(233, 131, 0, 0.3);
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
        align-items: center;
      }

      .nav-right {
        flex-direction: column;
        gap: 0.5rem;
      }
    }
  `]
})
export class TechnicianNavbarComponent {
  @Input() userName: string = 'User';
  @Input() userRole: string = 'Technicien';
  
  @Output() logout = new EventEmitter<void>();

  onLogout(): void {
    this.logout.emit();
  }
}
