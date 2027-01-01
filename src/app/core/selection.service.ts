import { Injectable, computed, effect, signal } from '@angular/core';
import { WINES, Wine, bottleCount, fullName } from './wine';

const STORAGE_KEY = 'coleccion-vinos.seleccion';
export const CONTACT_EMAIL = 'jc-blazquez@hotmail.com';

/** Botellas que el visitante quiere consultar. Se guarda en su navegador. */
@Injectable({ providedIn: 'root' })
export class SelectionService {
  private readonly quantities = signal<Record<string, number>>(this.load());

  readonly items = computed(() =>
    WINES.filter((wine) => this.quantities()[wine.slug]).map((wine) => ({
      wine,
      quantity: this.quantities()[wine.slug],
    })),
  );
  readonly totalBottles = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));

  readonly message = computed(() => {
    const lines = this.items().map(({ wine, quantity }) => `- ${fullName(wine)}: ${bottleCount(quantity)}`);
    return [
      'Hola:',
      '',
      'Me interesan estos vinos de la colección:',
      '',
      ...lines,
      '',
      '¿Me indicas el precio y si siguen disponibles?',
      '',
      'Gracias.',
    ].join('\n');
  });
  readonly mailto = computed(() => {
    const subject = `Consulta de precio: ${bottleCount(this.totalBottles())}`;
    return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
      this.message().replace(/\n/g, '\r\n'),
    )}`;
  });

  constructor() {
    effect(() => {
      const value = JSON.stringify(this.quantities());
      try {
        localStorage.setItem(STORAGE_KEY, value);
      } catch {
        // Sin almacenamiento, la selección dura lo que la visita
      }
    });
  }

  quantityOf(wine: Wine): number {
    return this.quantities()[wine.slug] ?? 0;
  }

  set(wine: Wine, quantity: number): void {
    const next = { ...this.quantities() };
    const valid = Math.max(0, Math.min(wine.bottles, Math.round(quantity)));
    if (valid) {
      next[wine.slug] = valid;
    } else {
      delete next[wine.slug];
    }
    this.quantities.set(next);
  }

  clear(): void {
    this.quantities.set({});
  }

  private load(): Record<string, number> {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Record<string, unknown>;
      // Descarta vinos retirados y ajusta cantidades si han bajado las existencias
      return Object.fromEntries(
        WINES.filter((wine) => Number(saved?.[wine.slug]) >= 1).map((wine) => [
          wine.slug,
          Math.min(wine.bottles, Math.floor(Number(saved[wine.slug]))),
        ]),
      );
    } catch {
      return {};
    }
  }
}
