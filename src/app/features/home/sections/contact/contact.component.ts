import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MagneticDirective } from '../../motion/magnetic.directive';
import { useMotion } from '../../motion/use-motion';

type Field = 'name' | 'email' | 'phone' | 'interest';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [ReactiveFormsModule, MagneticDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css',
})
export class ContactComponent {
  private readonly fb = inject(FormBuilder);
  private readonly successHeading = viewChild<ElementRef<HTMLElement>>('successHeading');

  readonly whatsappUrl =
    'https://wa.me/56933842904?text=' + encodeURIComponent('Hola, quiero reservar una clase en Estilo D\' MuA.');

  readonly interests = ['Salsa cubana', 'Bachata', 'Ambas', 'Aún no lo sé'];

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.pattern(/^[+\d][\d\s-]{7,15}$/)]],
    interest: ['', Validators.required],
    message: ['', Validators.maxLength(500)],
  });

  readonly sent = signal(false);
  readonly sentName = signal('');
  readonly sentUrl = signal('');

  private readonly messages: Record<Field, Record<string, string>> = {
    name: { required: 'Escribe tu nombre.', minlength: 'Escribe tu nombre completo.' },
    email: { required: 'Escribe tu email.', email: 'Revisa el email: falta la @ o el dominio.' },
    phone: { pattern: 'Escribe solo números, por ejemplo +56 9 1234 5678.' },
    interest: { required: 'Elige qué te gustaría bailar.' },
  };

  constructor() {
    // Al enviar, el foco pasa al mensaje de éxito (lectores de pantalla)
    afterRenderEffect(() => {
      if (this.sent()) this.successHeading()?.nativeElement.focus();
    });

    useMotion(({ gsap }, _mm, root) => {
      gsap.from(root.querySelectorAll('.cta-line-text'), {
        yPercent: 105, duration: 1.1, stagger: 0.1, ease: 'expo.out',
        scrollTrigger: { trigger: root.querySelector('.cta-title'), start: 'top 82%' },
      });
      gsap.from(root.querySelector('.card'), {
        y: 40, opacity: 0, duration: 1,
        scrollTrigger: { trigger: root.querySelector('.card'), start: 'top 85%' },
      });
    });
  }

  error(field: Field): string | null {
    const ctrl = this.form.controls[field];
    if (!ctrl.invalid || !ctrl.touched || !ctrl.errors) return null;
    const key = Object.keys(ctrl.errors)[0];
    return this.messages[field][key] ?? 'Revisa este campo.';
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      // Lleva el foco al primer campo con error
      const first = (['name', 'email', 'phone', 'interest'] as Field[]).find((f) => this.form.controls[f].invalid);
      if (first) document.getElementById('cf-' + first)?.focus();
      return;
    }
    // Sin endpoint de contacto en el backend: la solicitud se entrega por
    // WhatsApp con el mensaje ya escrito (así nunca se pierde una reserva).
    const v = this.form.getRawValue();
    const text = [
      `Hola, soy ${v.name.trim()} y quiero reservar una clase en Estilo D' MuA.`,
      `Me interesa: ${v.interest}.`,
      `Email: ${v.email.trim()}`,
      v.phone ? `Teléfono: ${v.phone.trim()}` : '',
      v.message ? `Mensaje: ${v.message.trim()}` : '',
    ].filter(Boolean).join('\n');
    this.sentUrl.set('https://wa.me/56933842904?text=' + encodeURIComponent(text));
    this.sentName.set(v.name.trim().split(' ')[0]);
    window.open(this.sentUrl(), '_blank', 'noopener');
    this.sent.set(true);
  }

  reset(): void {
    this.form.reset();
    this.sent.set(false);
  }
}
