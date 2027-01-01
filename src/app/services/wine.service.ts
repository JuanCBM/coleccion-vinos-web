import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Wine } from '../models/wine.model';

@Injectable({
  providedIn: 'root'
})
export class WineService {
  private csvUrl = '/coleccion-vinos-web/assets/data/wines.csv';

  constructor(private http: HttpClient) { }

  getWines(): Observable<Wine[]> {
    return this.http.get(this.csvUrl, { responseType: 'text' })
    .pipe(
      map(data => this.parseCSV(data))
    );
  }

  parseCSV(data: string): Wine[] {
    const lines = data.trim().split('\n');
    const result: Wine[] = [];
    for (let i = 1; i < lines.length; i++) {
      const [name, year, bottles, images] = lines[i].trim().split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(s => s.replace(/^"|"$/g, ''));
      const photos = images.split(',').map(img => img.trim()).filter(Boolean);
      result.push({
        name: name.trim(),
        year: Number(year),
        bottles: Number(bottles),
        thumbnail: photos.length ? `assets/images-web/thumb/${photos[0]}.webp` : undefined,
        images: photos.map(img => `assets/images-web/full/${img}.webp`)
      });
    }
    return result;
  }
}
