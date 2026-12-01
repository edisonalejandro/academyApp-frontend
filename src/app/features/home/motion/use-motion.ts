import { DestroyRef, ElementRef, NgZone, afterNextRender, inject } from '@angular/core';
import { MotionLibs, MotionService } from './motion.service';

/** Breakpoints compartidos por todas las secciones. */
export const MQ = {
  desktop: '(min-width: 900px)',
  mobile: '(max-width: 899.98px)',
} as const;

export type MotionSetup = (
  libs: MotionLibs,
  mm: gsap.MatchMedia,
  root: HTMLElement,
  motion: MotionService,
) => void;

/**
 * Registra las animaciones de una sección. Llamar en el constructor.
 *
 * - Corre después del primer render, solo en el navegador y solo si el
 *   usuario no pidió movimiento reducido (si no, la sección queda estática).
 * - Todo lo creado dentro (tweens, ScrollTriggers, pins, matchMedia) se
 *   revierte al destruir el componente: nada se filtra a otras rutas.
 */
export function useMotion(setup: MotionSetup): void {
  const host = inject<ElementRef<HTMLElement>>(ElementRef);
  const motion = inject(MotionService);
  const zone = inject(NgZone);
  let ctx: gsap.Context | undefined;
  let mm: gsap.MatchMedia | undefined;
  let destroyed = false;

  inject(DestroyRef).onDestroy(() => {
    destroyed = true;
    mm?.revert();
    ctx?.revert();
  });

  afterNextRender(async () => {
    const libs = await motion.load();
    if (!libs || destroyed) return;
    zone.runOutsideAngular(() => {
      const root = host.nativeElement;
      mm = libs.gsap.matchMedia(root);
      ctx = libs.gsap.context(() => setup(libs, mm!, root, motion), root);
    });
  });
}
