import { Routes } from '@angular/router';
import { WelcomePageComponent } from './core/components/welcome-page.component';

export const routes: Routes = [
  {
    path: '',
    component: WelcomePageComponent
  },
  {
    path: 'welcome',
    component: WelcomePageComponent
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'technician-dashboard',
    loadComponent: () => import('./features/dashboard/technician-dashboard.component').then(m => m.TechnicianDashboardComponent)
  },
  {
    path: 'users',
    loadComponent: () => import('./features/users/users.component').then(m => m.UsersComponent)
  },
  {
    path: 'planning',
    loadComponent: () => import('./features/planning/planning.component').then(m => m.PlanningComponent)
  },
  {
    path: 'leave-requests',
    loadComponent: () => import('./features/leave-requests/leave-requests.component').then(m => m.LeaveRequestsComponent)
  },
  {
    path: 'profile',
    loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
