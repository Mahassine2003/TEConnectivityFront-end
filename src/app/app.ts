import { Component, OnInit, signal } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './core/services/auth.service';
import { User } from './core/models/user.model';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule],
  template: `
    <div class="app-container">
      <main class="app-main">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
    }

    .app-main {
      min-height: 100vh;
    }
  `]
})
export class App implements OnInit {
  protected readonly title = signal('TeConnect');
  protected readonly currentUser = signal<User | null>(null);
  protected readonly isAuthenticated = signal(false);

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.authState$.subscribe(state => {
      this.currentUser.set(state.user);
      this.isAuthenticated.set(state.isAuthenticated);
    });
  }

  isAdmin(): boolean {
    return this.currentUser()?.role === 'Admin';
  }

  isTechnician(): boolean {
    return this.currentUser()?.role === 'Technicien';
  }

  logout(): void {
    this.authService.logout();
  }
}
