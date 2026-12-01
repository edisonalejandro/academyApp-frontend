import { ChangeDetectionStrategy, Component, DestroyRef, ViewEncapsulation, afterNextRender, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { MotionService } from './motion/motion.service';
import { CursorComponent } from './motion/cursor.component';
import { LandingNavComponent } from './sections/nav/landing-nav.component';
import { HeroComponent } from './sections/hero/hero.component';
import { ManifestoComponent } from './sections/manifesto/manifesto.component';
import { JourneyComponent } from './sections/journey/journey.component';
import { ClassesComponent } from './sections/classes/classes.component';
import { CommunityComponent } from './sections/community/community.component';
import { LocationComponent } from './sections/location/location.component';
import { ContactComponent } from './sections/contact/contact.component';
import { LandingFooterComponent } from './sections/footer/landing-footer.component';

/**
 * Landing pública. Cada sección es un componente con su propia animación;
 * este componente solo las compone, arranca el scroll suave y limpia todo al salir.
 *
 * Los estilos son globales (ViewEncapsulation.None) pero quedan acotados a
 * `.lp`: definen los tokens de la marca y las piezas compartidas
 * (contenedor, títulos, enlaces, botones).
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CursorComponent,
    LandingNavComponent,
    HeroComponent,
    ManifestoComponent,
    JourneyComponent,
    ClassesComponent,
    CommunityComponent,
    LocationComponent,
    ContactComponent,
    LandingFooterComponent,
  ],
  providers: [MotionService],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="lp">
      <a class="lp-skip" href="#nosotros">Saltar al contenido</a>
      <app-landing-nav />
      <app-hero />
      <app-manifesto />
      <app-journey />
      <app-classes />
      <app-community />
      <app-location />
      <app-contact />
      <app-landing-footer />
      <app-cursor />
    </div>
  `,
  styleUrl: './home.component.css',
})
export class HomeComponent {
  private readonly motion = inject(MotionService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.destroyRef.onDestroy(() => this.motion.destroy());

    afterNextRender(async () => {
      await this.motion.start();

      // Los pins cambian el alto de la página: recalcular cuando cargan
      // fuentes e imágenes, y recién ahí saltar al ancla (/#contacto).
      await document.fonts?.ready;
      await this.motion.refresh();
      if (document.readyState !== 'complete') {
        window.addEventListener('load', () => this.motion.refresh(), { once: true });
      }

      this.route.fragment
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((fragment) => {
          if (fragment) requestAnimationFrame(() => this.motion.scrollTo(fragment));
        });
    });
  }
}
