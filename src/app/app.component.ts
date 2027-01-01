import { ViewportScroller } from '@angular/common';
import { Component, afterNextRender, inject, Injector } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink, RouterOutlet, Scroll } from '@angular/router';
import { SelectionService } from './core/selection.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  template: `
    <a class="skip" href="#contenido" (click)="skip($event)">Ir al contenido</a>
    <header class="bar">
      <a class="brand" routerLink="/" aria-label="Vinoteca 72, ir al inicio" (click)="toTop()">
        <svg viewBox="0 0 40 40" width="32" height="32" aria-hidden="true">
          <circle cx="20" cy="20" r="20" />
          <circle cx="20" cy="20" r="12.5" class="ring" />
        </svg>
        Vinoteca 72
      </a>
      <a class="selection" routerLink="/seleccion">
        Tu selección
        <span class="count" [class.filled]="selection.totalBottles()">{{ selection.totalBottles() }}</span>
      </a>
    </header>
    <main id="contenido" tabindex="-1"><router-outlet /></main>
    <footer>
      <p>Venta entre particulares, solo para mayores de 18 años. Bebe con moderación.</p>
      <p>© 2025-2027 Vinoteca 72, colección privada de vinos</p>
    </footer>
  `,
  styleUrl: './app.component.css',
})
export class AppComponent {
  readonly selection = inject(SelectionService);

  constructor() {
    const scroller = inject(ViewportScroller);
    const injector = inject(Injector);
    let path: string | undefined;

    // Al filtrar cambia la URL, pero la página no debe moverse. Al volver atrás,
    // se recupera la posición cuando la vista ya está pintada.
    inject(Router)
      .events.pipe(takeUntilDestroyed())
      .subscribe((event) => {
        if (!(event instanceof Scroll)) return;
        const next = ('urlAfterRedirects' in event.routerEvent ? event.routerEvent.urlAfterRedirects : event.routerEvent.url).split(/[?#]/)[0];
        const samePage = next === path;
        path = next;
        if (event.anchor || (samePage && !event.position)) return;
        afterNextRender(() => scroller.scrollToPosition(event.position ?? [0, 0]), { injector });
      });
  }

  /** En la propia portada el enlace no navega: al menos sube al principio */
  toTop(): void {
    window.scrollTo(0, 0);
  }

  skip(event: Event): void {
    event.preventDefault();
    document.getElementById('contenido')?.focus();
  }
}
