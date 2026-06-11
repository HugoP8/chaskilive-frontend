import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  // Public routes (no auth required)
  {
    path: 'manual',
    loadComponent: () => import('./features/manual/manual.component').then((m) => m.ManualComponent),
    title: 'Manual de Uso — ChaskiLIVE',
  },
  // Auth
  {
    path: 'auth',
    canActivate: [guestGuard],
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  // Super Admin panel (separate shell)
  {
    path: 'admin',
    canActivate: [authGuard],
    loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  // Main app
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell/shell.component').then((m) => m.ShellComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
        title: 'Dashboard — ChaskiLIVE',
      },
      {
        path: 'live',
        loadChildren: () => import('./features/live/live.routes').then((m) => m.LIVE_ROUTES),
        title: 'Lives — ChaskiLIVE',
      },
      {
        path: 'sales',
        loadChildren: () => import('./features/sales/sales.routes').then((m) => m.SALES_ROUTES),
        title: 'Ventas — ChaskiLIVE',
      },
      {
        path: 'inventory',
        loadChildren: () => import('./features/inventory/inventory.routes').then((m) => m.INVENTORY_ROUTES),
        title: 'Inventario — ChaskiLIVE',
      },
      {
        path: 'logistics',
        loadComponent: () => import('./features/logistics/logistics.component').then((m) => m.LogisticsComponent),
        title: 'Logística — ChaskiLIVE',
      },
      {
        path: 'customers',
        loadChildren: () => import('./features/customers/customers.routes').then((m) => m.CUSTOMERS_ROUTES),
        title: 'Clientes — ChaskiLIVE',
      },
      {
        path: 'analytics',
        loadComponent: () => import('./features/analytics/analytics.component').then((m) => m.AnalyticsComponent),
        title: 'Analytics — ChaskiLIVE',
      },
      // Profile
      {
        path: 'profile',
        loadComponent: () => import('./features/profile/profile.component').then((m) => m.ProfileComponent),
        title: 'Mi Perfil — ChaskiLIVE',
      },
      // Subscription pages
      {
        path: 'subscription',
        children: [
          {
            path: 'pricing',
            loadComponent: () => import('./features/subscription/pricing.component').then((m) => m.PricingComponent),
            title: 'Planes — ChaskiLIVE',
          },
          {
            path: 'my-plan',
            loadComponent: () => import('./features/subscription/my-plan.component').then((m) => m.MyPlanComponent),
            title: 'Mi Suscripción — ChaskiLIVE',
          },
          { path: '', redirectTo: 'my-plan', pathMatch: 'full' },
        ],
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
