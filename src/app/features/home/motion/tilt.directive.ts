import { DestroyRef, Directive, ElementRef, NgZone, afterNextRender, inject } from '@angular/core';
import { MotionService } from './motion.service';

/** Inclinación 3D leve (máx. ~5°) siguiendo al puntero. Solo mouse fino. */
@Directive({ selector: '[appTilt]', standalone: true })
export class TiltDirective {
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
        gsap.set(el, { transformPerspective: 900 });
        const rxTo = gsap.quickTo(el, 'rotationX', { duration: 0.7, ease: 'power3.out' });
        const ryTo = gsap.quickTo(el, 'rotationY', { duration: 0.7, ease: 'power3.out' });
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          ryTo(px * 10);
          rxTo(py * -10);
        };
        const leave = () => { rxTo(0); ryTo(0); };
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
