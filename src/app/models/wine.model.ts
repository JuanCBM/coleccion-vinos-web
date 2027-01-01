export interface Wine {
  name: string;
  year: number;
  bottles: number;
  /** Miniatura para el listado */
  thumbnail?: string;
  /** Fotos optimizadas para el visor */
  images: string[];
}
