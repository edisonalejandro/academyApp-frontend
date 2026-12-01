import { Injectable, NgZone, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import type { gsap as GsapType } from 'gsap';
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger';
import type LenisType from 'lenis';

export interface MotionLibs {
  gsap: typeof GsapType;
  ScrollTrigger: typeof ScrollTriggerType;
}

/**
 * Motor de animación de la landing.
 *
 * - GSAP, ScrollTrigger y Lenis se cargan con import dinámico: no pesan en el
 *   bundle inicial ni en el resto de la app (dashboard, auth…).
 * - Con `prefers-reduced-motion: reduce` no se carga nada: `load()` devuelve
 *   null y cada sección se queda en su estado estático (todo visible).
 * - Todo corre fuera de NgZone: el scroll y el mouse no disparan detección
 *   de cambios.
 * - Se provee a nivel de HomeComponent, así su ciclo de vida es el de la página
 *   y `destroy()` limpia Lenis antes de ir a /dashboard o /auth.
 */
@Injectable()
export class MotionService {
  private readonly zone = inject(NgZone);
  readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly reduced = this.isBrowser
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Mouse o trackpad: habilita cursor, botones magnéticos, tilt y parallax. */
  readonly finePointer = this.isBrowser
    && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  private libs?: Promise<MotionLibs | null>;
  private lenis?: LenisType;
  private tick?: (time: number) => void;
  private destroyed = false;

  load(): Promise<MotionLibs | null> {
    if (!this.isBrowser || this.reduced) return Promise.resolve(null);
    this.libs ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
      .then(([g, st]) => {
        g.gsap.registerPlugin(st.ScrollTrigger);
        g.gsap.defaults({ ease: 'power3.out', duration: 0.9 });
        return { gsap: g.gsap, ScrollTrigger: st.ScrollTrigger };
      })
      .catch(() => null);
    return this.libs;
  }

  /** Scroll suave (solo rueda/trackpad; el touch sigue nativo). */
  async start(): Promise<void> {
    const libs = await this.load();
    if (!libs || this.destroyed) return;
    const { default: Lenis } = await import('lenis');
    if (this.destroyed) return;

    this.zone.runOutsideAngular(() => {
      this.lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4) });
      this.lenis.on('scroll', libs.ScrollTrigger.update);
      this.tick = (time) => this.lenis?.raf(time * 1000);
      libs.gsap.ticker.add(this.tick);
      libs.gsap.ticker.lagSmoothing(0);
    });
  }

  /** Recalcula posiciones (pins) cuando cambian fuentes o imágenes. */
  async refresh(): Promise<void> {
    const libs = await this.load();
    libs?.ScrollTrigger.refresh();
  }

  scrollTo(id: string): void {
    if (!this.isBrowser) return;
    const el = document.getElementById(id);
    if (!el) return;
    if (this.lenis) {
      this.lenis.scrollTo(el, { duration: 1.2 });
    } else {
      el.scrollIntoView({ behavior: this.reduced ? 'auto' : 'smooth' });
    }
    // Lleva el foco del teclado / lector de pantalla a la sección
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }

  destroy(): void {
    this.destroyed = true;
    this.lenis?.destroy();
    this.libs?.then((libs) => {
      if (libs && this.tick) libs.gsap.ticker.remove(this.tick);
    });
  }
}
