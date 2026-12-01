import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MQ, useMotion } from '../../motion/use-motion';

@Component({
  selector: 'app-manifesto',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './manifesto.component.html',
  styleUrl: './manifesto.component.css',
})
export class ManifestoComponent {
  private readonly text =
    'Bailamos porque vivimos. Estilo D\' MuA nació en Linares de una idea simple: ' +
    'el baile cambia vidas. No importa si nunca has bailado. Importa que llegues. ' +
    'Del resto se encarga la música.';

  /** Palabras sueltas para iluminarlas una a una al hacer scroll. */
  readonly words = this.text.split(' ');

  constructor() {
    useMotion(({ gsap }, mm, root) => {
      const words = root.querySelectorAll<HTMLElement>('.word');
      gsap.fromTo(words, { opacity: 0.16 }, {
        opacity: 1, ease: 'none', stagger: 0.08,
        scrollTrigger: { trigger: root.querySelector('.statement'), start: 'top 78%', end: 'bottom 50%', scrub: true },
      });

      const photo = root.querySelector<HTMLElement>('.teacher-photo img')!;
      mm.add(MQ.desktop, () => {
        gsap.fromTo(photo, { yPercent: -8, scale: 1.12 }, {
          yPercent: 8, scale: 1.12, ease: 'none',
          scrollTrigger: { trigger: root.querySelector('.teacher'), start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });
      gsap.from(root.querySelectorAll('.teacher-body > *'), {
        y: 24, opacity: 0, stagger: 0.08, duration: 0.9,
        scrollTrigger: { trigger: root.querySelector('.teacher'), start: 'top 70%' },
      });
    });
  }
}
