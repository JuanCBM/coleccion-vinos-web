import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CardComponent } from '../card/card.component';
import { AGINGS, Filters, NO_FILTERS, SORTS, Sort, applyFilters, filtersFromParams, paramsFromFilters } from '../core/filters';
import { TOTAL_BOTTLES, WINES, ZONES, Zone, bottleCount, fullName, photoUrl } from '../core/wine';

@Component({
  selector: 'app-home',
  imports: [RouterLink, CardComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  // Parámetros de la URL: una búsqueda se puede compartir y se conserva al volver
  readonly buscar = input<string>();
  readonly zona = input<string>();
  readonly tipo = input<string>();
  readonly orden = input<string>();

  readonly filters = linkedSignal<Filters>(() =>
    filtersFromParams({ buscar: this.buscar(), zona: this.zona(), tipo: this.tipo(), orden: this.orden() }),
  );
  readonly wines = computed(() => applyFilters(WINES, this.filters()));
  readonly bottles = computed(() => this.wines().reduce((sum, wine) => sum + wine.bottles, 0));
  readonly isFiltered = computed(() => {
    const { text, zone, aging } = this.filters();
    return !!(text.trim() || zone || aging);
  });

  /** El primer destacado ocupa la portada; los demás, la fila de destacadas */
  private readonly highlights = WINES.filter((wine) => wine.featured).sort((a, b) => a.featured! - b.featured!);
  readonly cover = this.highlights[0] ?? WINES[0];
  readonly featured = this.highlights.slice(1);
  readonly total = TOTAL_BOTTLES;
  readonly zones = ZONES;
  readonly agings = AGINGS;
  readonly sorts = Object.entries(SORTS) as [Sort, string][];
  readonly bottleCount = bottleCount;
  readonly photoUrl = photoUrl;
  readonly fullName = fullName;

  private readonly router = inject(Router);

  update(change: Partial<Filters>): void {
    const filters = { ...this.filters(), ...change };
    this.filters.set(filters);
    void this.router.navigate([], { queryParams: paramsFromFilters(filters), replaceUrl: true });
  }

  toggleZone(zone: Zone): void {
    this.update({ zone: this.filters().zone === zone ? '' : zone });
  }

  setSort(value: string): void {
    this.update({ sort: value as Sort });
  }

  clear(): void {
    this.update({ ...NO_FILTERS, sort: this.filters().sort });
  }

  goTo(id: string): void {
    document.getElementById(id)?.scrollIntoView();
  }
}
