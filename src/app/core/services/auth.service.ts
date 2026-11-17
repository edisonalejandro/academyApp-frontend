import { Injectable, signal, computed, inject, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import { environment } from '../../../environments/environment';
import { 
  LoginRequest,
  RegisterRequest,
  JwtResponse,
  LogoutResponse
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly baseUrl = `${environment.apiUrl}/auth`;
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  
  // Signals para estado reactivo
  private currentUserSignal = signal<JwtResponse | null>(null);
  private isAuthenticatedSignal = signal<boolean>(false);
  private isLoadingSignal = signal<boolean>(false);
  
  // Computed properties
  public currentUser = this.currentUserSignal.asReadonly();
  public isAuthenticated = this.isAuthenticatedSignal.asReadonly();
  public isLoading = this.isLoadingSignal.asReadonly();
  
  // Computed para roles (acepta tanto ADMIN como ROLE_ADMIN)
  public userRoles = computed(() => this.currentUserSignal()?.roles || []);
  public isAdmin = computed(() => {
    const roles = this.userRoles();
    return roles.includes('ROLE_ADMIN') || roles.includes('ADMIN');
  });
  public isTeacher = computed(() => {
    const roles = this.userRoles();
    return roles.includes('ROLE_TEACHER') || roles.includes('TEACHER') || this.isAdmin();
  });
  public isStudent = computed(() => {
    const roles = this.userRoles();
    return roles.includes('ROLE_STUDENT') || roles.includes('STUDENT');
  });
  
  // Información del usuario
  public userId = computed(() => this.currentUserSignal()?.id);
  public userEmail = computed(() => this.currentUserSignal()?.email);
  public userName = computed(() => {
    const user = this.currentUserSignal();
    return user ? `${user.firstName} ${user.lastName}` : '';
  });

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.initializeAuth();
  }

  /**
   * Inicializar autenticación al cargar la app
   */
  private initializeAuth(): void {
    if (this.isBrowser) {
      const token = localStorage.getItem(environment.tokenKey);
      const userDataStr = localStorage.getItem('academy_user');

      if (token && userDataStr) {
        // Si el access token expiró y no hay refresh token, la sesión no es recuperable:
        // limpiarla ahora en vez de dejar que el guard deje pasar una petición condenada.
        // Si hay refresh token, se mantiene autenticado y el interceptor lo renueva solo en el próximo 401.
        if (this.isTokenExpired() && !this.getRefreshToken()) {
          this.clearAuth();
          return;
        }
        try {
          const userData = JSON.parse(userDataStr) as JwtResponse;
          this.currentUserSignal.set(userData);
          this.isAuthenticatedSignal.set(true);
        } catch (error) {
          console.error('Error parsing user data:', error);
          this.clearAuth();
        }
      }
    }
  }

  /**
   * Iniciar sesión
   */
  login(credentials: LoginRequest): Observable<JwtResponse> {
    this.isLoadingSignal.set(true);
    
    return this.http.post<JwtResponse>(`${this.baseUrl}/login`, credentials).pipe(
      tap(response => {
        this.saveAuth(response);
        this.isLoadingSignal.set(false);
      }),
      catchError(error => {
        this.isLoadingSignal.set(false);
        return throwError(() => error);
      })
    );
  }

  /**
   * Registrar nuevo usuario
   */
  register(userData: RegisterRequest): Observable<JwtResponse> {
    this.isLoadingSignal.set(true);
    
    return this.http.post<JwtResponse>(`${this.baseUrl}/register`, userData).pipe(
      tap(response => {
        this.saveAuth(response);
        this.isLoadingSignal.set(false);
      }),
      catchError(error => {
        this.isLoadingSignal.set(false);
        return throwError(() => error);
      })
    );
  }

  /**
   * Cerrar sesión
   */
  logout(): Observable<LogoutResponse> {
    return this.http.post<LogoutResponse>(`${this.baseUrl}/logout`, {}).pipe(
      tap(() => {
        this.clearAuth();
        this.router.navigate(['/auth/login']);
      }),
      catchError(error => {
        // Incluso si falla el logout en el servidor, limpiar el cliente
        this.clearAuth();
        this.router.navigate(['/auth/login']);
        return throwError(() => error);
      })
    );
  }

  /**
   * Cerrar sesión local (sin llamar al servidor)
   */
  logoutLocal(): void {
    this.clearAuth();
    this.router.navigate(['/auth/login']);
  }

  /**
   * Guardar datos de autenticación
   */
  private saveAuth(response: JwtResponse): void {
    if (this.isBrowser) {
      localStorage.setItem(environment.tokenKey, response.token);
      localStorage.setItem('academy_user', JSON.stringify(response));
      if (response.refreshToken) {
        localStorage.setItem('academy_refresh_token', response.refreshToken);
      }
    }
    this.currentUserSignal.set(response);
    this.isAuthenticatedSignal.set(true);
  }

  /**
   * Limpiar datos de autenticación
   */
  private clearAuth(): void {
    if (this.isBrowser) {
      localStorage.removeItem(environment.tokenKey);
      localStorage.removeItem('academy_user');
      localStorage.removeItem('academy_refresh_token');
    }
    this.currentUserSignal.set(null);
    this.isAuthenticatedSignal.set(false);
  }

  /**
   * Obtener el token actual
   */
  getToken(): string | null {
    if (this.isBrowser) {
      return localStorage.getItem(environment.tokenKey);
    }
    return null;
  }

  /**
   * Obtener el refresh token actual
   */
  getRefreshToken(): string | null {
    if (this.isBrowser) {
      return localStorage.getItem('academy_refresh_token');
    }
    return null;
  }

  /**
   * Verificar si el access token expiró, decodificando el claim `exp` del JWT.
   */
  isTokenExpired(): boolean {
    const token = this.getToken();
    if (!token) {
      return true;
    }
    const expirationMs = this.getTokenExpirationMs(token);
    if (expirationMs === null) {
      return true;
    }
    return Date.now() >= expirationMs;
  }

  /**
   * Decodifica el payload de un JWT y devuelve su claim `exp` en milisegundos.
   * Devuelve null si el token está malformado o no trae `exp`.
   */
  private getTokenExpirationMs(token: string): number | null {
    try {
      const payload = token.split('.')[1];
      const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
      const decoded = JSON.parse(atob(normalized));
      return typeof decoded.exp === 'number' ? decoded.exp * 1000 : null;
    } catch {
      return null;
    }
  }

  /**
   * Solicitar enlace de restablecimiento de contraseña
   */
  forgotPassword(email: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/forgot-password`, { email });
  }

  /**
   * Restablecer contraseña usando token recibido por email
   */
  resetPassword(token: string, newPassword: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/reset-password`, { token, newPassword });
  }

  /**
   * Renueva el access token usando el refresh token almacenado.
   * Si el refresh también expiró, hace logout.
   */
  refreshAccessToken(): Observable<JwtResponse> {
    const stored = this.getRefreshToken();
    if (!stored) {
      this.logoutLocal();
      return throwError(() => new Error('No refresh token available'));
    }
    return this.http.post<JwtResponse>(`${this.baseUrl}/refresh-token`, { refreshToken: stored }).pipe(
      tap(response => this.saveAuth(response)),
      catchError(error => {
        this.logoutLocal();
        return throwError(() => error);
      })
    );
  }
}
