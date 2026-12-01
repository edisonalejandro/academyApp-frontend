import { Component, OnInit, computed, inject } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AuthService } from './core/services/auth.service';
import { HeaderComponent } from './layout/header/header.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    MatProgressSpinnerModule,
    HeaderComponent
  ],
  template: `
    <div class="loading-overlay" *ngIf="authService.isLoading(); else mainContent">
      <mat-spinner diameter="50"></mat-spinner>
      <p class="loading-text">Cargando...</p>
    </div>
    
    <ng-template #mainContent>
      <!-- La landing (/) trae su propia navegación en píldora -->
      <app-header *ngIf="!isLanding()"></app-header>
      <main id="main-content" class="main-content" [class.is-landing]="isLanding()" tabindex="-1">
        <router-outlet></router-outlet>
      </main>
    </ng-template>
  `,
  styles: [`
    .loading-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: var(--scrim);
      backdrop-filter: blur(20px) saturate(180%);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      gap: 16px;
    }

    .loading-text {
      margin: 0;
      color: var(--text-secondary);
      font-size: 16px;
    }

    .main-content {
      display: block;
      padding-top: 80px;
      min-height: 100vh;
    }

    .main-content.is-landing { padding-top: 0; }

    /* Destino de foco tras navegar (lectores de pantalla); sin anillo visible */
    .main-content:focus { outline: none; }

    @media (max-width: 480px) {
      .main-content:not(.is-landing) {
        padding-top: 70px;
      }
    }
  `]
})
export class AppComponent implements OnInit {
  title = 'academyApp-frontend';

  private readonly router = inject(Router);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    // Location.path() ya refleja la URL real al recargar (router.url es '/' hasta la 1ª navegación)
    { initialValue: inject(Location).path() || '/' },
  );
  /** Ruta raíz, con o sin #ancla o ?query. */
  readonly isLanding = computed(() => ['/', ''].includes(this.url().split(/[?#]/)[0]));

  constructor(public authService: AuthService) {}

  ngOnInit(): void {
    // El servicio de auth ya se inicializa automáticamente
    // Aquí podrías agregar inicializaciones adicionales
  }
}