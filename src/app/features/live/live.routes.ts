import { Routes } from '@angular/router';

export const LIVE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./live-list/live-list.component').then((m) => m.LiveListComponent),
  },
  {
    path: 'new',
    loadComponent: () => import('./live-create/live-create.component').then((m) => m.LiveCreateComponent),
  },
  {
    path: ':id',
    loadComponent: () => import('./live-session/live-session.component').then((m) => m.LiveSessionComponent),
  },
];
