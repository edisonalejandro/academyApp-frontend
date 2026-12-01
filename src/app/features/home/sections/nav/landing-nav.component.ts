import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { MotionService } from '../../motion/motion.service';
import { MagneticDirective } from '../../motion/magnetic.directive';

interface NavLink { id: string; label: string; }

@Component({
  selector: 'app-landing-nav',
  standalone: true,
  imports: [RouterLink, MagneticDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './landing-nav.component.html',
  styleUrl: './landing-nav.component.css',
})
export class LandingNavComponent {
  readonly auth = inject(AuthService);
  private readonly motion = inject(MotionService);

  readonly open = signal(false);
  readonly links: NavLink[] = [
    { id: 'nosotros', label: 'Nosotros' },
    { id: 'clases', label: 'Clases' },
    { id: 'redes', label: 'Comunidad' },
    { id: 'ubicacion', label: 'Ubicación' },
  ];

  go(event: Event, id: string): void {
    event.preventDefault();
    this.open.set(false);
    this.motion.scrollTo(id);
  }
}
