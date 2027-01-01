import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Vinoteca 72 | Vinos de colección a la venta' },
  { path: 'vino/:slug', loadComponent: () => import('./wine/wine.component').then((m) => m.WineComponent) },
  {
    path: 'seleccion',
    title: 'Tu selección | Vinoteca 72',
    loadComponent: () => import('./selection/selection.component').then((m) => m.SelectionComponent),
  },
  { path: '**', redirectTo: '' },
];
