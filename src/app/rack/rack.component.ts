import { Component, ElementRef, afterNextRender, computed, inject, input, signal, DestroyRef } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { WINES, Wine, ZONE_CLASS, bottleCount, fullName, zoneOf } from '../core/wine';

interface Bottle {
  wine: Wine;
  zoneClass: string;
}

const BOTTLES: Bottle[] = WINES.flatMap((wine) =>
  Array.from({ length: wine.bottles }, () => ({ wine, zoneClass: ZONE_CLASS[zoneOf(wine)] })),
);
const ROW_HEIGHT = Math.sqrt(3) / 2;

/** La colección vista de frente, como en un botellero: un círculo por botella, las más viejas abajo. */
@Component({
  selector: 'app-rack',
  imports: [RouterLink],
  template: `
    <svg
      [attr.viewBox]="'0 0 ' + (columns() + 0.5) + ' ' + height()"
      aria-hidden="true"
      (pointerdown)="pick($event)"
      (pointermove)="pick($event)"
      (click)="open($event)"
    >
      @for (bottle of bottles(); track $index) {
        <g
          [attr.class]="bottle.zoneClass"
          [attr.data-slug]="bottle.wine.slug"
          [class.dim]="!visible().has(bottle.wine.slug)"
          [class.active]="bottle.wine === active()"
          [attr.transform]="'translate(' + bottle.x + ' ' + bottle.y + ')'"
        >
          <circle r="0.5" class="hit" />
          <circle r="0.45" class="cap" />
          <circle r="0.27" class="ring" />
        </g>
      }
    </svg>
    <p class="caption">
      @if (active(); as wine) {
        <a [routerLink]="['/vino', wine.slug]">{{ fullName(wine) }}</a>
        <span>{{ bottleCount(wine.bottles) }}</span>
      } @else {
        <span>Cada círculo es una botella, las más viejas abajo. Pasa el dedo o el ratón para ver cuál es.</span>
      }
    </p>
  `,
  styleUrl: './rack.component.css',
})
export class RackComponent {
  readonly visible = input.required<ReadonlySet<string>>();
  readonly active = signal<Wine | null>(null);
  readonly columns = signal(14);

  readonly fullName = fullName;
  readonly bottleCount = bottleCount;

  private readonly rows = computed(() => Math.ceil(BOTTLES.length / this.columns()));
  readonly height = computed(() => 1 + (this.rows() - 1) * ROW_HEIGHT);
  readonly bottles = computed(() =>
    BOTTLES.map((bottle, i) => {
      const row = Math.floor(i / this.columns());
      return {
        ...bottle,
        x: 0.5 + (i % this.columns()) + (row % 2) / 2,
        y: this.height() - 0.5 - row * ROW_HEIGHT,
      };
    }),
  );

  private readonly router = inject(Router);

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new ResizeObserver(([entry]) => {
        const width = entry.contentRect.width;
        this.columns.set(Math.max(10, Math.round(width / (width < 600 ? 25 : 31))));
      });
      observer.observe(host);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  pick(event: PointerEvent): void {
    const wine = this.wineAt(event);
    if (wine) this.active.set(wine);
  }

  /** Con ratón se abre la ficha; con el dedo solo se muestra el nombre, porque los círculos son pequeños. */
  open(event: MouseEvent): void {
    const wine = this.wineAt(event);
    if (wine && (event as PointerEvent).pointerType === 'mouse') {
      void this.router.navigate(['/vino', wine.slug]);
    }
  }

  private wineAt(event: MouseEvent): Wine | undefined {
    // En táctil el evento sigue ligado al primer círculo: se busca el que hay bajo el dedo
    const slug = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-slug]')?.getAttribute('data-slug');
    return WINES.find((wine) => wine.slug === slug);
  }
}
