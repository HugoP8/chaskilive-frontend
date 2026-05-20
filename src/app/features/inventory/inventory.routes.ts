import { Routes } from '@angular/router';

export const INVENTORY_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./product-list/product-list.component').then((m) => m.ProductListComponent),
  },
  {
    path: 'products/new',
    loadComponent: () => import('./product-form/product-form.component').then((m) => m.ProductFormComponent),
  },
  {
    path: 'products/:id',
    loadComponent: () => import('./product-detail/product-detail.component').then((m) => m.ProductDetailComponent),
  },
];
