import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';

export type ColorScheme = 'light' | 'dark';

const STORAGE_KEY = 'color-scheme';

/**
 * Modo día/noche.
 *
 * Fuente de verdad: <meta name="color-scheme"> ("light dark" = seguir al sistema,
 * "light"/"dark" = elección del usuario). styles.css lo refleja en `color-scheme`
 * y todos los tokens light-dark() cambian solos. El script inline de index.html
 * aplica la preferencia guardada antes del primer pintado.
 *
 * Interruptor de dos estados: si la elección coincide con el sistema se borra
 * (vuelve a "seguir al sistema"); si difiere, se guarda literal.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Esquema que se ve en pantalla ahora mismo. */
  readonly scheme = signal<ColorScheme>('dark');

  constructor() {
    if (!this.isBrowser) return;

    this.scheme.set(this.resolve());

    // Cambios del sistema (p. ej. modo automático por hora del día)
    this.systemQuery()?.addEventListener('change', () => this.scheme.set(this.resolve()));

    // Cambios hechos en otra pestaña
    window.addEventListener('storage', (e) => {
      if (e.key !== STORAGE_KEY) return;
      this.applyMeta(this.readStored());
      this.scheme.set(this.resolve());
    });
  }

  toggle(): void {
    if (!this.isBrowser) return;

    const target: ColorScheme = this.resolve() === 'dark' ? 'light' : 'dark';
    const system = this.systemScheme();
    const stored = target === system ? null : target;

    const apply = () => {
      this.writeStored(stored);
      this.applyMeta(stored);
      this.scheme.set(target);
    };

    // Fundido suave del brillo entre temas (sin saltos bruscos de luz)
    const doc = this.document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };
    if (!doc.startViewTransition) {
      apply();
      return;
    }
    const root = this.document.documentElement;
    root.classList.add('theme-switching');
    doc.startViewTransition(apply).finished.finally(() => root.classList.remove('theme-switching'));
  }

  private resolve(): ColorScheme {
    return this.readStored() ?? this.systemScheme();
  }

  private systemQuery(): MediaQueryList | null {
    return typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;
  }

  private systemScheme(): ColorScheme {
    return this.systemQuery()?.matches ? 'dark' : 'light';
  }

  private applyMeta(stored: ColorScheme | null): void {
    const meta = this.document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (meta) meta.content = stored ?? 'light dark';
  }

  private readStored(): ColorScheme | null {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      return v === 'light' || v === 'dark' ? v : null;
    } catch {
      return null;
    }
  }

  private writeStored(value: ColorScheme | null): void {
    try {
      if (value) localStorage.setItem(STORAGE_KEY, value);
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Sin almacenamiento (modo privado, datos bloqueados): el tema igual se aplica.
    }
  }
}
