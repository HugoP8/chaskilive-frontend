import { Routes } from '@angular/router';
import { superAdminGuard } from '../../core/guards/super-admin.guard';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    canActivate: [superAdminGuard],
    loadComponent: () => import('./admin-shell/admin-shell.component').then((m) => m.AdminShellComponent),
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./dashboard/admin-dashboard.component').then((m) => m.AdminDashboardComponent),
        title: 'Admin Dashboard — ChaskiLIVE',
      },
      {
        path: 'users',
        loadComponent: () => import('./users/admin-users.component').then((m) => m.AdminUsersComponent),
        title: 'Usuarios — Admin ChaskiLIVE',
      },
      {
        path: 'stores',
        loadComponent: () => import('./stores/admin-stores.component').then((m) => m.AdminStoresComponent),
        title: 'Tiendas — Admin ChaskiLIVE',
      },
      {
        path: 'stores/:id',
        loadComponent: () => import('./store-detail/admin-store-detail.component').then((m) => m.AdminStoreDetailComponent),
        title: 'Tienda — Admin ChaskiLIVE',
      },
      {
        path: 'subscriptions',
        loadComponent: () => import('./subscriptions/admin-subscriptions.component').then((m) => m.AdminSubscriptionsComponent),
        title: 'Suscripciones — Admin ChaskiLIVE',
      },
      {
        path: 'data-retention',
        loadComponent: () => import('./data-retention/admin-data-retention.component').then((m) => m.AdminDataRetentionComponent),
        title: 'Retención de Datos — Admin ChaskiLIVE',
      },
    ],
  },
];
