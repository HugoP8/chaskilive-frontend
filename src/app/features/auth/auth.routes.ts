import { Routes } from '@angular/router';

export const AUTH_ROUTES: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./login/login.component').then((m) => m.LoginComponent),
    title: 'Iniciar sesión — ChaskiLIVE',
  },
  {
    path: 'register',
    loadComponent: () => import('./register/register.component').then((m) => m.RegisterComponent),
    title: 'Crear cuenta — ChaskiLIVE',
  },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
];
