import { ChangeDetectionStrategy, Component, ElementRef, inject, signal, viewChildren } from '@angular/core';
import { MotionService } from '../../motion/motion.service';
import { useMotion } from '../../motion/use-motion';

type Foot = 'L' | 'R';
type Move = 'fwd' | 'back' | 'left' | 'right' | 'place' | 'tap' | 'pause';

interface Beat { count: number; foot?: Foot; move: Move; }

interface Dance {
  id: string;
  name: string;
  summary: string;
  stepName: string;
  stepNote: string;
  beats: Beat[];
}

/** Silueta de una suela (pie derecho), 28 × 64, punta hacia arriba. */
const FOOT_PATH =
  'M14 0C24 0 28 12 27 26C26 36 22 40 22 46C22 56 20 64 13 64C6 64 4 56 5 46C6 38 1 30 1 20C1 8 6 0 14 0Z';

@Component({
  selector: 'app-classes',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './classes.component.html',
  styleUrl: './classes.component.css',
})
export class ClassesComponent {
  private readonly motion = inject(MotionService);
  private readonly tabs = viewChildren<ElementRef<HTMLButtonElement>>('tab');

  readonly footPath = FOOT_PATH;
  readonly active = signal(0);

  readonly dances: Dance[] = [
    {
      id: 'salsa',
      name: 'Salsa cubana',
      summary: 'Salsa en pareja, con giros y figuras. Partimos por el paso básico y avanzamos a tu ritmo.',
      stepName: 'Paso básico adelante y atrás',
      stepNote: 'Contado del que guía. En el 4 y el 8 no se pisa: se espera.',
      beats: [
        { count: 1, foot: 'L', move: 'fwd' },
        { count: 2, foot: 'R', move: 'place' },
        { count: 3, foot: 'L', move: 'place' },
        { count: 4, move: 'pause' },
        { count: 5, foot: 'R', move: 'back' },
        { count: 6, foot: 'L', move: 'place' },
        { count: 7, foot: 'R', move: 'place' },
        { count: 8, move: 'pause' },
      ],
    },
    {
      id: 'bachata',
      name: 'Bachata',
      summary: 'Paso lateral, conexión y musicalidad. Un baile cercano, ideal para empezar desde cero.',
      stepName: 'Paso básico lateral',
      stepNote: 'Contado del que guía. En el 4 y el 8 el pie toca el piso sin cargar peso.',
      beats: [
        { count: 1, foot: 'L', move: 'left' },
        { count: 2, foot: 'R', move: 'place' },
        { count: 3, foot: 'L', move: 'left' },
        { count: 4, foot: 'R', move: 'tap' },
        { count: 5, foot: 'R', move: 'right' },
        { count: 6, foot: 'L', move: 'place' },
        { count: 7, foot: 'R', move: 'right' },
        { count: 8, foot: 'L', move: 'tap' },
      ],
    },
  ];

  constructor() {
    useMotion(({ gsap }, _mm, root) => {
      gsap.from(root.querySelectorAll('.reveal'), {
        y: 32, opacity: 0, stagger: 0.08, duration: 1,
        scrollTrigger: { trigger: root.querySelector('.panel-wrap'), start: 'top 78%' },
      });
    });
  }

  select(i: number, focus = false): void {
    this.active.set(i);
    if (focus) this.tabs()[i]?.nativeElement.focus();
  }

  onKey(event: KeyboardEvent): void {
    const n = this.dances.length;
    const keys: Record<string, number> = {
      ArrowRight: (this.active() + 1) % n,
      ArrowLeft: (this.active() - 1 + n) % n,
      Home: 0,
      End: n - 1,
    };
    if (event.key in keys) {
      event.preventDefault();
      this.select(keys[event.key], true);
    }
  }

  goContact(event: Event): void {
    event.preventDefault();
    this.motion.scrollTo('contacto');
  }

  /** Posición base de cada pie dentro de una celda de 80 × 100. */
  footTransform(foot: Foot, beat: Beat | null): string {
    const s = 0.5;
    let x = foot === 'L' ? 28 : 52;
    let y = 52;
    if (beat && beat.foot === foot) {
      if (beat.move === 'fwd') y -= 18;
      if (beat.move === 'back') y += 18;
      if (beat.move === 'left') x -= 14;
      if (beat.move === 'right') x += 14;
    }
    const tx = foot === 'L' ? x + 14 * s : x - 14 * s;
    const sx = foot === 'L' ? -s : s;
    return `translate(${tx} ${y - 32 * s}) scale(${sx} ${s})`;
  }

  beatLabel(b: Beat): string {
    if (b.move === 'pause') return `${b.count}: pausa`;
    const foot = b.foot === 'L' ? 'izquierdo' : 'derecho';
    const what: Record<Move, string> = {
      fwd: 'adelante', back: 'atrás', left: 'a la izquierda', right: 'a la derecha',
      place: 'en su lugar', tap: 'toque sin peso', pause: '',
    };
    return `${b.count}: pie ${foot} ${what[b.move]}`;
  }
}
