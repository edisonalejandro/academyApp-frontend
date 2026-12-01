import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MagneticDirective } from '../../motion/magnetic.directive';
import { useMotion } from '../../motion/use-motion';

@Component({
  selector: 'app-location',
  standalone: true,
  imports: [MagneticDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './location.component.html',
  styleUrl: './location.component.css',
})
export class LocationComponent {
  readonly whatsappUrl =
    'https://wa.me/56933842904?text=' + encodeURIComponent('Hola, quiero reservar una clase en Estilo D\' MuA.');

  constructor() {
    useMotion(({ gsap }, _mm, root) => {
      const svg = root.querySelector('.map');
      const tl = gsap.timeline({ scrollTrigger: { trigger: svg, start: 'top 75%' } });
      tl.from(root.querySelectorAll('.map-land'), { opacity: 0, duration: 1 })
        .from(root.querySelector('.map-road'), { opacity: 0, y: -16, duration: 0.9 }, '<0.1')
        .from(root.querySelectorAll('.pin-city'), {
          opacity: 0, scale: 0.4, transformOrigin: '50% 50%', stagger: 0.12, duration: 0.6,
        }, '-=0.4')
        .from(root.querySelector('.pin-home'), {
          opacity: 0, scale: 0.3, transformOrigin: '50% 50%', duration: 0.8, ease: 'expo.out',
        }, '-=0.2')
        .from(root.querySelectorAll('.map-label'), { opacity: 0, duration: 0.6, stagger: 0.06 }, '-=0.5');
    });
  }
}
