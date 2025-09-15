import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  // Redirection vers la page de login avec l'URL de retour
  router.navigate(['/auth/login'], {
    queryParams: { returnUrl: state.url }
  });
  return false;
};

export const publicGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    // Si l'utilisateur est déjà connecté, redirection selon le rôle
    const currentUser = authService.getCurrentUserSync();
    let redirectUrl = '/dashboard';
    
    if (currentUser?.role === 'Technicien') {
      redirectUrl = '/technician-dashboard';
    }
    
    router.navigate([redirectUrl]);
    return false;
  }

  return true;
}; 