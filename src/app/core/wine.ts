import data from '../../generated/wines.json';

export interface Wine {
  slug: string;
  name: string;
  year: number | null;
  bottles: number;
  photos: string[];
  winery: string;
  region: string;
  aging: string;
  format: string;
  condition: string;
  featured: number | null;
}

/** Ordenados por añada, de la más antigua a la más reciente */
export const WINES: readonly Wine[] = data;

export const TOTAL_BOTTLES = WINES.reduce((sum, wine) => sum + wine.bottles, 0);

export const photoUrl = (photo: string, size: 'thumb' | 'card' | 'full'): string =>
  `assets/images-web/${size}/${photo}.webp`;

export const fullName = (wine: Wine): string => (wine.year ? `${wine.name} ${wine.year}` : wine.name);

export const bottleCount = (count: number): string => `${count} ${count === 1 ? 'botella' : 'botellas'}`;

/** Las zonas con pocos vinos se agrupan para el filtro y el botellero */
export const ZONES = ['Ribera del Duero', 'Rioja', 'Toro', 'Otras zonas'] as const;
export type Zone = (typeof ZONES)[number];

export const zoneOf = (wine: Wine): Zone =>
  ZONES.find((zone) => zone === wine.region) ?? 'Otras zonas';

export const ZONE_CLASS: Record<Zone, string> = {
  'Ribera del Duero': 'zone-ribera',
  Rioja: 'zone-rioja',
  Toro: 'zone-toro',
  'Otras zonas': 'zone-other',
};
