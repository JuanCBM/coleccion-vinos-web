import { TestBed } from '@angular/core/testing';
import { NO_FILTERS, applyFilters, filtersFromParams, paramsFromFilters } from './core/filters';
import { SelectionService } from './core/selection.service';
import { WINES } from './core/wine';

describe('filtros', () => {
  it('busca sin tildes y por varias palabras', () => {
    const found = applyFilters(WINES, { ...NO_FILTERS, text: 'vina 2001' });
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((wine) => wine.name.startsWith('Viña') && wine.year === 2001)).toBeTrue();
  });

  it('combina zona y crianza', () => {
    const found = applyFilters(WINES, { ...NO_FILTERS, zone: 'Rioja', aging: 'Crianza' });
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((wine) => wine.region === 'Rioja' && wine.aging === 'Crianza')).toBeTrue();
  });

  it('no altera la lista original al ordenar', () => {
    const first = WINES[0];
    applyFilters(WINES, { ...NO_FILTERS, sort: 'nombre' });
    expect(WINES[0]).toBe(first);
  });

  it('ignora parámetros no válidos y conserva los válidos', () => {
    expect(filtersFromParams({ zona: 'Marte', orden: 'x' })).toEqual(NO_FILTERS);
    const filters = { ...NO_FILTERS, zone: 'Toro' as const, text: 'pintia' };
    const params = paramsFromFilters(filters);
    expect(filtersFromParams({ zona: params['zona']!, buscar: params['buscar']! })).toEqual(filters);
  });
});

describe('selección', () => {
  beforeEach(() => localStorage.clear());

  it('no pasa de las botellas disponibles y prepara el correo', () => {
    const selection = TestBed.inject(SelectionService);
    const wine = WINES.find((item) => item.bottles === 14)!;
    selection.set(wine, 99);
    expect(selection.totalBottles()).toBe(14);
    expect(selection.message()).toContain(`- ${wine.name} ${wine.year}: 14 botellas`);
    expect(selection.mailto()).toMatch(/^mailto:[^?]+\?subject=[^&]+&body=/);
    selection.set(wine, 0);
    expect(selection.items().length).toBe(0);
  });
});
