import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { catchError, switchMap, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);
  const authService = inject(AuthService);

  // Obtener token del localStorage solo si estamos en el navegador
  let token: string | null = null;
  if (isPlatformBrowser(platformId)) {
    token = localStorage.getItem(environment.tokenKey);
  }

  // Clonar la request con el token si existe
  const authReq = (token && req.url.startsWith(environment.apiUrl))
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((error) => {
      // Ignorar errores en las rutas de auth para evitar loops infinitos
      const isAuthUrl = req.url.includes('/api/auth/');
      
      if (error.status === 401 && !isAuthUrl) {
        const refreshToken = isPlatformBrowser(platformId)
          ? localStorage.getItem('academy_refresh_token')
          : null;

        if (refreshToken) {
          // Intentar renovar el access token con el refresh token
          return authService.refreshAccessToken().pipe(
            switchMap((newAuth) => {
              // Reintentar la petición original con el nuevo token
              const retryReq = req.clone({
                setHeaders: { Authorization: `Bearer ${newAuth.token}` }
              });
              return next(retryReq);
            }),
            catchError((refreshError) => {
              // Si el refresh también falla, hacer logout
              authService.logoutLocal();
              return throwError(() => refreshError);
            })
          );
        } else {
          // Sin refresh token: redirigir al login
          authService.logoutLocal();
        }
      }

      if (error.status === 403) {
        console.error('Acceso denegado: No tienes permisos para realizar esta acción');
      }

      return throwError(() => error);
    })
  );
};
