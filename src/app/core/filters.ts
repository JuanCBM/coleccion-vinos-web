import { Wine, Zone, ZONES, zoneOf } from './wine';

export const AGINGS = ['Crianza', 'Reserva', 'Gran Reserva'] as const;
export const SORTS = {
  destacados: 'Destacados primero',
  antiguos: 'Más antiguos primero',
  recientes: 'Más recientes primero',
  nombre: 'Nombre, de la A a la Z',
  botellas: 'Más botellas disponibles',
} as const;
export type Sort = keyof typeof SORTS;

export interface Filters {
  text: string;
  zone: Zone | '';
  aging: string;
  sort: Sort;
}

export const NO_FILTERS: Filters = { text: '', zone: '', aging: '', sort: 'destacados' };

type Params = Record<string, string | undefined>;

export function filtersFromParams(params: Params): Filters {
  const sort = params['orden'] ?? '';
  return {
    text: params['buscar'] ?? '',
    zone: ZONES.find((zone) => zone === params['zona']) ?? '',
    aging: AGINGS.find((aging) => aging === params['tipo']) ?? '',
    sort: sort in SORTS ? (sort as Sort) : 'destacados',
  };
}

export const paramsFromFilters = (filters: Filters): Record<string, string | null> => ({
  buscar: filters.text.trim() || null,
  zona: filters.zone || null,
  tipo: filters.aging || null,
  orden: filters.sort === 'destacados' ? null : filters.sort,
});

const normalize = (text: string): string =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function applyFilters(wines: readonly Wine[], filters: Filters): Wine[] {
  const words = normalize(filters.text).split(/\s+/).filter(Boolean);
  const found = wines.filter((wine) => {
    const haystack = normalize([wine.name, wine.year ?? '', wine.winery, wine.region, wine.format].join(' '));
    return (
      words.every((word) => haystack.includes(word)) &&
      (!filters.zone || zoneOf(wine) === filters.zone) &&
      (!filters.aging || wine.aging === filters.aging)
    );
  });

  const byName = (a: Wine, b: Wine) => a.name.localeCompare(b.name, 'es');
  switch (filters.sort) {
    case 'nombre':
      return found.sort(byName);
    case 'recientes':
      return found.sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || byName(a, b));
    case 'botellas':
      return found.sort((a, b) => b.bottles - a.bottles || byName(a, b));
    case 'antiguos':
      return found;
    default:
      // Primero los destacados y al final los que tienen la etiqueta dañada
      return found.sort(
        (a, b) => (a.featured ?? 99) - (b.featured ?? 99) || Number(!!a.condition) - Number(!!b.condition),
      );
  }
}
