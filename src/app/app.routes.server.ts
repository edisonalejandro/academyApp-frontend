import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // La landing se prerenderiza en el build: el HTML llega listo y el
  // navegador pinta el hero sin esperar a que arranque Angular.
  {
    path: '',
    renderMode: RenderMode.Prerender
  },
  // El resto de la app (dashboard, auth, pagos…) sigue siendo CSR puro.
  {
    path: '**',
    renderMode: RenderMode.Client
  }
];
