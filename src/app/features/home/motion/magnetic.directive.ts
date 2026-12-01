import { Directive, ElementRef, NgZone, afterNextRender, inject, input, DestroyRef } from '@angular/core';
import { MotionService } from './motion.service';

/**
 * Botón magnético: el elemento se desplaza levemente hacia el puntero.
 * Se aplica a un envoltorio (no al <button>), porque styles.css ya transiciona
 * `transform` en todos los botones y las dos cosas se pelearían.
 * Solo con mouse fino y sin movimiento reducido.
 */
@Directive({ selector: '[appMagnetic]', standalone: true })
export class MagneticDirective {
  readonly strength = input(0.3, { alias: 'appMagnetic', transform: (v: unknown) => {
    const n = Number(v);
    return v === '' || v == null || Number.isNaN(n) ? 0.3 : n;
  } });

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const motion = inject(MotionService);
    const zone = inject(NgZone);
    let cleanup: (() => void) | undefined;
    inject(DestroyRef).onDestroy(() => cleanup?.());

    afterNextRender(async () => {
      if (!motion.finePointer) return;
      const libs = await motion.load();
      if (!libs) return;
      zone.runOutsideAngular(() => {
        const { gsap } = libs;
        const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
        const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          xTo((e.clientX - (r.left + r.width / 2)) * this.strength());
          yTo((e.clientY - (r.top + r.height / 2)) * this.strength());
        };
        const leave = () => { xTo(0); yTo(0); };
        el.addEventListener('pointermove', move);
        el.addEventListener('pointerleave', leave);
        cleanup = () => {
          el.removeEventListener('pointermove', move);
          el.removeEventListener('pointerleave', leave);
          gsap.killTweensOf(el);
        };
      });
    });
  }
}
