import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'users',
    loadComponent: () => import('./main-page/main-page.component').then((m) => m.MainPageComponent),
  },
  { path: '', redirectTo: '/users', pathMatch: 'full' },
];
