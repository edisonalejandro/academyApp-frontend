import { ChangeDetectionStrategy, Component, ElementRef, PLATFORM_ID, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { DOCUMENT, isPlatformServer } from '@angular/common';
import { MotionService } from '../../motion/motion.service';
import { MagneticDirective } from '../../motion/magnetic.directive';
import { MQ, useMotion } from '../../motion/use-motion';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [MagneticDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css',
})
export class HeroComponent {
  private readonly motion = inject(MotionService);
  private readonly video = viewChild.required<ElementRef<HTMLVideoElement>>('video');

  readonly paused = signal(false);
  readonly muted = signal(true);
  private readonly volume = 0.2; // si llega a sonar, nunca a todo volumen

  /** El título se revela con CSS (no espera al chunk de GSAP). */
  readonly lines = ['Aprende salsa.', 'Baila bachata.', 'Vívelo.'];

  /** Primer fotograma del video: es el LCP de la página. */
  static readonly POSTER = 'assets/images/landing/hero-poster.avif';

  constructor() {
    // Al prerenderizar "/", deja el póster precargado con prioridad alta en el
    // <head> del HTML estático (solo en esta página, no en el resto de la app).
    if (isPlatformServer(inject(PLATFORM_ID))) {
      const doc = inject(DOCUMENT);
      const link = doc.createElement('link');
      link.setAttribute('rel', 'preload');
      link.setAttribute('as', 'image');
      link.setAttribute('type', 'image/avif');
      link.setAttribute('href', HeroComponent.POSTER);
      link.setAttribute('fetchpriority', 'high');
      doc.head.appendChild(link);
    }

    afterNextRender(() => {
      const v = this.video().nativeElement;
      v.muted = true;
      // Movimiento reducido: el video no arranca solo; se puede reproducir con el botón
      if (this.motion.reduced) {
        this.paused.set(true);
        return;
      }
      // El video (1,5–3 MB) se pide recién cuando la página terminó de cargar,
      // para no competir con el póster, las fuentes y el JS. Mientras tanto se
      // ve el póster, que es su primer fotograma.
      const start = () => v.play().catch(() => this.paused.set(true));
      if (document.readyState === 'complete') {
        setTimeout(start, 200);
      } else {
        window.addEventListener('load', () => setTimeout(start, 200), { once: true });
      }
    });

    useMotion(({ gsap }, mm, root, motion) => {
      const media = root.querySelector<HTMLElement>('.media')!;
      const content = root.querySelector<HTMLElement>('.content')!;

      // Profundidad al salir: el video baja más lento que el texto
      gsap.to(media, {
        yPercent: 18, ease: 'none',
        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to(content, {
        yPercent: -12, opacity: 0, ease: 'none',
        scrollTrigger: { trigger: root, start: '20% top', end: '85% top', scrub: true },
      });

      // Parallax leve con el mouse (solo escritorio con mouse)
      mm.add(MQ.desktop, () => {
        if (!motion.finePointer) return;
        const inner = root.querySelector<HTMLElement>('.media-inner')!;
        const xTo = gsap.quickTo(inner, 'x', { duration: 1.2, ease: 'power3.out' });
        const yTo = gsap.quickTo(inner, 'y', { duration: 1.2, ease: 'power3.out' });
        const move = (e: PointerEvent) => {
          xTo((e.clientX / window.innerWidth - 0.5) * -24);
          yTo((e.clientY / window.innerHeight - 0.5) * -16);
        };
        root.addEventListener('pointermove', move);
        return () => root.removeEventListener('pointermove', move);
      });
    });
  }

  go(event: Event): void {
    event.preventDefault();
    this.motion.scrollTo('contacto');
  }

  togglePlay(): void {
    const v = this.video().nativeElement;
    if (v.paused) {
      v.play().then(() => this.paused.set(false)).catch(() => this.paused.set(true));
    } else {
      v.pause();
      this.paused.set(true);
    }
  }

  toggleMute(): void {
    const v = this.video().nativeElement;
    v.muted = !v.muted;
    if (!v.muted) v.volume = this.volume;
    this.muted.set(v.muted);
  }
}
