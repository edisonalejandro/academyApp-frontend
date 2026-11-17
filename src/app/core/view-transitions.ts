import { DOCUMENT } from '@angular/common';
import { inject } from '@angular/core';
import { Router, ViewTransitionInfo } from '@angular/router';

/**
 * Se llama por cada View Transition que crea el router.
 *
 * - Omite la transición cuando solo cambia el fragmento o los query params
 *   (p. ej. header → "#nosotros" estando ya en Home): ahí el usuario espera
 *   un scroll, no que la página entera se funda.
 * - Al terminar, mueve el foco al <main> para que lectores de pantalla y
 *   teclado no queden "perdidos" en un elemento que ya no existe.
 */
export function onViewTransitionCreated({ transition }: ViewTransitionInfo): void {
  const router = inject(Router);
  const document = inject(DOCUMENT);
  const target = router.getCurrentNavigation()?.finalUrl;

  if (
    target &&
    router.isActive(target, {
      paths: 'exact',
      matrixParams: 'exact',
      queryParams: 'ignored',
      fragment: 'ignored',
    })
  ) {
    transition.skipTransition();
    return;
  }

  transition.finished
    .then(() => {
      const main = document.getElementById('main-content');
      if (main && !main.contains(document.activeElement)) {
        main.focus({ preventScroll: true });
      }
    })
    .catch(() => {});
}
