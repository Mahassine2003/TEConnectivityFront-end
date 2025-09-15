import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  const authService = inject(AuthService);
  const token = authService.getToken();

  console.log('🔍 Intercepteur - URL:', req.url);
  console.log('🔍 Intercepteur - Token présent:', !!token);

  // Si on a un token et que la requête n'est pas vers login/register
  if (token && !req.url.includes('/auth/login') && !req.url.includes('/auth/register')) {
    console.log('🔍 Intercepteur - Ajout du token à la requête');
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(authReq);
  }

  console.log('🔍 Intercepteur - Pas de token ou endpoint auth exclu');
  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      console.log('🔍 Intercepteur - Erreur HTTP:', error.status, error.message);
      // Si on reçoit une erreur 401 (non autorisé)
      if (error.status === 401) {
        console.log('🔍 Intercepteur - Erreur 401, déconnexion automatique');
        // Déconnexion automatique si le token est expiré
        authService.logout();
      }
      return throwError(() => error);
    })
  );
}; 