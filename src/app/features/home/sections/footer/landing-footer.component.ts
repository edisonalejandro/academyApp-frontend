import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MotionService } from '../../motion/motion.service';

@Component({
  selector: 'app-landing-footer',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="footer">
      <div class="lp-container inner">
        <a class="brand" href="#inicio" (click)="go($event, 'inicio')">
          <img src="assets/images/logo_nuevo.avif" alt="Estilo D' MuA, volver al inicio" width="495" height="164" loading="lazy">
        </a>
        <nav class="links" aria-label="Pie de página">
          <a class="lp-link" href="#nosotros" (click)="go($event, 'nosotros')">Nosotros</a>
          <a class="lp-link" href="#clases" (click)="go($event, 'clases')">Clases</a>
          <a class="lp-link" href="#contacto" (click)="go($event, 'contacto')">Contacto</a>
          <a class="lp-link" href="https://www.instagram.com/estilodmua/" target="_blank" rel="noopener">Instagram</a>
          <a class="lp-link" routerLink="/auth/register">Crear cuenta</a>
        </nav>
      </div>
      <div class="lp-container base">
        <p>© {{ year }} Estilo D' MuA, academia de baile en Linares.</p>
        <p>
          Diseño y desarrollo por
          <a class="lp-link lp-link--gold" href="https://flowbit.cl" target="_blank" rel="noopener">Flowbit</a>
        </p>
      </div>
    </footer>
  `,
  styles: [`
    .footer {
      padding: clamp(48px, 6vw, 80px) 0 28px;
      background: var(--c-black);
      border-top: 1px solid color-mix(in srgb, var(--c-ivory) 10%, transparent);
    }
    .inner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 32px;
      flex-wrap: wrap;
      padding-bottom: 40px;
    }
    .brand img { height: 44px; width: auto; display: block; }
    .links { display: flex; flex-wrap: wrap; gap: 12px 28px; }
    .links a { color: color-mix(in srgb, var(--c-ivory) 78%, transparent); }
    .base {
      display: flex;
      justify-content: space-between;
      gap: 12px 32px;
      flex-wrap: wrap;
      padding-top: 24px;
      /* Línea alineada al contenido (no al borde del contenedor) */
      background: linear-gradient(color-mix(in srgb, var(--c-ivory) 10%, transparent), color-mix(in srgb, var(--c-ivory) 10%, transparent))
        top center / calc(100% - 2 * var(--gutter)) 1px no-repeat;
      font-size: 0.88rem;
      color: color-mix(in srgb, var(--c-ivory) 60%, transparent);
    }
    .base p { margin: 0; }
  `],
})
export class LandingFooterComponent {
  private readonly motion = inject(MotionService);
  readonly year = new Date().getFullYear();

  go(event: Event, id: string): void {
    event.preventDefault();
    this.motion.scrollTo(id);
  }
}
