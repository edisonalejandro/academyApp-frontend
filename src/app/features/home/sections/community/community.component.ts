import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TiltDirective } from '../../motion/tilt.directive';
import { useMotion } from '../../motion/use-motion';

interface Post { url: string; image: string; alt: string; caption: string; }

@Component({
  selector: 'app-community',
  standalone: true,
  imports: [TiltDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './community.component.html',
  styleUrl: './community.component.css',
})
export class CommunityComponent {
  readonly instagramUrl = 'https://www.instagram.com/estilodmua/';
  readonly youtubeUrl = 'https://www.youtube.com/@EstiloDMuA';

  readonly posts: Post[] = [
    {
      url: 'https://www.instagram.com/estilodmua/reel/DcGv6rQxtt9/',
      image: 'assets/images/instagram/back-to-90s-purple.avif',
      alt: '2° aniversario Back to 90\'s de Estilo D\' MuA',
      caption: '2° aniversario, Back to 90\'s',
    },
    {
      url: 'https://www.instagram.com/estilodmua/reel/Db3FwNzN_zd/',
      image: 'assets/images/instagram/javi-adrian-lady-style.avif',
      alt: 'Javi y Adrián, lady style de salsa cubana',
      caption: 'Lady style con Javi y Adrián',
    },
    {
      url: 'https://www.instagram.com/estilodmua/reel/DcCpko3SlWd/',
      image: 'assets/images/instagram/back-to-90s-team.avif',
      alt: 'Equipo de Estilo D\' MuA en el 2° aniversario',
      caption: 'El equipo en el aniversario',
    },
    {
      url: 'https://www.instagram.com/estilodmua/reel/DbyfZijSUTa/',
      image: 'assets/images/instagram/cofradia-red.avif',
      alt: 'Cofradía Estudio de Baile en el 2° aniversario',
      caption: 'Con Cofradía Estudio de Baile',
    },
    {
      url: 'https://www.instagram.com/estilodmua/reel/DaLn7SgSr14/',
      image: 'assets/images/instagram/pista-baile.avif',
      alt: 'Alumnos bailando en la pista',
      caption: 'Noche de social',
    },
  ];

  constructor() {
    useMotion(({ gsap, ScrollTrigger }, _mm, root) => {
      const tiles = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('.tile'));
      gsap.set(tiles, { opacity: 0, y: 40 });
      tiles.forEach((t) => {
        const img = t.querySelector('img');
        if (img) gsap.set(img, { scale: 1.22 });
      });
      // Entran en tandas, a medida que aparecen en pantalla
      ScrollTrigger.batch(tiles, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, { opacity: 1, y: 0, duration: 1, stagger: 0.1, ease: 'power3.out' });
          gsap.to(batch.map((b) => b.querySelector('img')).filter(Boolean), {
            scale: 1, duration: 1.2, stagger: 0.1, ease: 'expo.out',
          });
        },
      });
    });
  }
}
