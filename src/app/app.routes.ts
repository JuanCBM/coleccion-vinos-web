import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Colección privada de vinos a la venta | Ribera del Duero y Rioja' },
  { path: 'vino/:slug', loadComponent: () => import('./wine/wine.component').then((m) => m.WineComponent) },
  {
    path: 'seleccion',
    title: 'Tu selección | Colección privada de vinos',
    loadComponent: () => import('./selection/selection.component').then((m) => m.SelectionComponent),
  },
  { path: '**', redirectTo: '' },
];
