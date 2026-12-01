import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MQ, useMotion } from '../../motion/use-motion';

interface Scene { title: string; text: string; image: string; alt: string; }

@Component({
  selector: 'app-journey',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './journey.component.html',
  styleUrl: './journey.component.css',
})
export class JourneyComponent {
  readonly scenes: Scene[] = [
    {
      title: 'Primer paso',
      text: 'Llegas sin saber nada. Te vas contando hasta ocho.',
      image: 'assets/images/clase_salsa.avif',
      alt: 'Alumnos aprendiendo el paso básico en clase de salsa',
    },
    {
      title: 'El ritmo',
      text: 'Aprendes a escuchar la música antes que a mover los pies.',
      image: 'assets/images/salsa.avif',
      alt: 'Pareja bailando salsa al ritmo de la música',
    },
    {
      title: 'En pareja',
      text: 'Guiar, seguir y confiar. Bailar es una conversación.',
      image: 'assets/images/landing/camino-pareja.avif',
      alt: 'Pareja de alumnos bailando en clase de Estilo D\' MuA',
    },
    {
      title: 'La pista',
      text: 'Y un día sales a bailar en sociales y eventos con la comunidad.',
      image: 'assets/images/landing/camino-pista.avif',
      alt: 'Alumnos de Estilo D\' MuA bailando rueda de casino en la pista',
    },
  ];

  readonly pad = (n: number) => String(n).padStart(2, '0');

  constructor() {
    useMotion(({ gsap }, mm, root) => {
      const section = root.querySelector<HTMLElement>('.journey')!;
      const stage = root.querySelector<HTMLElement>('.stage')!;
      const scenes = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('.scene'));
      const n = scenes.length;

      // Escritorio: sección fija, las escenas avanzan con el scroll
      mm.add(MQ.desktop, () => {
        section.classList.add('is-pinned');
        const media = scenes.map((s) => s.querySelector<HTMLElement>('.scene-media')!);
        const imgs = scenes.map((s) => s.querySelector<HTMLElement>('img')!);
        const texts = scenes.map((s) => s.querySelector<HTMLElement>('.scene-text')!);
        const strip = root.querySelector<HTMLElement>('.counter-strip')!;
        const bar = root.querySelector<HTMLElement>('.progress-bar')!;

        gsap.set(media.slice(1), { autoAlpha: 0 });
        gsap.set(texts.slice(1), { autoAlpha: 0, y: 48 });
        gsap.set(imgs, { scale: 1.12 });
        gsap.set(imgs[0], { scale: 1 });
        gsap.set(bar, { scaleX: 1 / n });

        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut', duration: 1 },
          scrollTrigger: {
            trigger: stage,
            pin: true,
            start: 'top top',
            end: () => '+=' + window.innerHeight * (n - 1) * 0.9,
            scrub: 0.6,
            snap: { snapTo: 'labels', duration: { min: 0.3, max: 0.8 }, ease: 'power2.inOut', delay: 0.05 },
            invalidateOnRefresh: true,
          },
        });

        tl.addLabel('s0');
        for (let i = 1; i < n; i++) {
          const at = `s${i - 1}+=0.15`;
          tl.to(texts[i - 1], { autoAlpha: 0, y: -40, duration: 0.5 }, at)
            .to(media[i], { autoAlpha: 1, duration: 0.8 }, at)
            .to(imgs[i], { scale: 1, duration: 1 }, at)
            .to(imgs[i - 1], { scale: 1.06, duration: 0.8 }, at)
            .to(texts[i], { autoAlpha: 1, y: 0, duration: 0.6 }, `${at}+=0.35`)
            .to(strip, { yPercent: (-100 / n) * i, duration: 0.7 }, at)
            .to(bar, { scaleX: (i + 1) / n, duration: 0.8 }, at)
            .addLabel(`s${i}`, '+=0.15');
        }

        return () => section.classList.remove('is-pinned');
      });

      // Móvil: lista simple; cada imagen se asienta al entrar
      mm.add(MQ.mobile, () => {
        scenes.forEach((s) => {
          gsap.from(s.querySelector('img'), {
            scale: 1.15, duration: 1.2, ease: 'expo.out',
            scrollTrigger: { trigger: s, start: 'top 85%' },
          });
          gsap.from(s.querySelector('.scene-text'), {
            y: 24, opacity: 0, duration: 0.9,
            scrollTrigger: { trigger: s, start: 'top 80%' },
          });
        });
      });
    });
  }
}
