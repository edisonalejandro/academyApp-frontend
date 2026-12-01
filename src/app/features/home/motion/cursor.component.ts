import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, NgZone, afterNextRender, inject, viewChild } from '@angular/core';
import { MotionService } from './motion.service';

/**
 * Cursor acompañante: un aro dorado que sigue al puntero con algo de inercia
 * y crece sobre elementos interactivos. El cursor nativo se mantiene (no se
 * oculta), así nunca se pierde precisión ni accesibilidad.
 */
@Component({
  selector: 'app-cursor',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div #ring class="ring" aria-hidden="true"></div>`,
  styles: [`
    :host { position: fixed; inset: 0; pointer-events: none; z-index: 60; }
    .ring {
      position: absolute; top: 0; left: 0;
      width: 34px; height: 34px; margin: -17px 0 0 -17px;
      border: 1px solid color-mix(in srgb, var(--c-gold) 70%, transparent);
      border-radius: 50%;
      opacity: 0;
      transition: opacity .3s ease, border-color .3s ease, background-color .3s ease;
    }
    .ring.is-visible { opacity: 1; }
    .ring.is-active {
      border-color: var(--c-gold);
      background-color: color-mix(in srgb, var(--c-gold) 12%, transparent);
    }
  `],
})
export class CursorComponent {
  private readonly ring = viewChild.required<ElementRef<HTMLElement>>('ring');

  constructor() {
    const motion = inject(MotionService);
    const zone = inject(NgZone);
    let cleanup: (() => void) | undefined;
    inject(DestroyRef).onDestroy(() => cleanup?.());

    afterNextRender(async () => {
      if (!motion.finePointer) return;
      const libs = await motion.load();
      if (!libs) return;
      const el = this.ring().nativeElement;
      zone.runOutsideAngular(() => {
        const { gsap } = libs;
        const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
        const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });
        const sTo = gsap.quickTo(el, 'scale', { duration: 0.5, ease: 'power3.out' });
        const interactive = 'a, button, [role="tab"], input, select, textarea, label';

        const move = (e: PointerEvent) => {
          el.classList.add('is-visible');
          xTo(e.clientX);
          yTo(e.clientY);
          const hit = (e.target as Element | null)?.closest?.(interactive);
          el.classList.toggle('is-active', !!hit);
          sTo(hit ? 1.6 : 1);
        };
        const out = () => el.classList.remove('is-visible');
        window.addEventListener('pointermove', move, { passive: true });
        document.documentElement.addEventListener('pointerleave', out);
        cleanup = () => {
          window.removeEventListener('pointermove', move);
          document.documentElement.removeEventListener('pointerleave', out);
          gsap.killTweensOf(el);
        };
      });
    });
  }
}
