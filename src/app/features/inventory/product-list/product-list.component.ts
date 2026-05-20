import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgFor, NgIf, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { Product } from '../../../core/models';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [RouterLink, NgFor, NgIf, DecimalPipe, FormsModule],
  template: `
    <div class="space-y-4 animate-fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title">Inventario</h1>
          <p class="text-surface-400 text-sm">{{ total() }} productos</p>
        </div>
        <a routerLink="/inventory/products/new" class="btn-primary">+ Producto</a>
      </div>

      <!-- Low stock alert -->
      <div *ngIf="lowStockProducts().length > 0" class="glass-card p-3 border-l-4 border-warning flex items-center gap-3">
        <span class="text-warning">⚠</span>
        <p class="text-sm text-white flex-1">
          <strong>{{ lowStockProducts().length }} producto(s)</strong> con stock bajo
        </p>
        <button (click)="showLowStock.set(!showLowStock())" class="text-xs text-surface-400">
          {{ showLowStock() ? 'Ocultar' : 'Ver' }}
        </button>
      </div>

      <div *ngIf="showLowStock() && lowStockProducts().length > 0" class="space-y-1">
        <div *ngFor="let p of lowStockProducts()" class="flex items-center gap-3 px-3 py-2 rounded-lg bg-warning/10">
          <span class="text-warning text-sm">⚠</span>
          <span class="text-sm text-white flex-1">{{ p.name }}</span>
          <span class="badge bg-warning/20 text-warning border-warning/30">{{ p.totalStock }} uds</span>
        </div>
      </div>

      <!-- Search -->
      <input type="search" class="input" placeholder="Buscar productos..." [(ngModel)]="searchQuery" (input)="onSearch()" />

      <!-- Products grid -->
      <div *ngIf="loading()" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        <div *ngFor="let i of [1,2,3,4,5,6,7,8]" class="skeleton h-40 rounded-xl"></div>
      </div>

      <div *ngIf="!loading()" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        <a *ngFor="let product of products()" [routerLink]="['/inventory/products', product.id]"
          class="glass-card-hover p-3 flex flex-col gap-2 block"
        >
          <div class="w-full aspect-square rounded-lg bg-surface-100 flex items-center justify-center text-3xl overflow-hidden">
            <img *ngIf="product.imageUrl" [src]="product.imageUrl" class="w-full h-full object-cover" [alt]="product.name">
            <span *ngIf="!product.imageUrl">📦</span>
          </div>
          <div>
            <p class="font-semibold text-white text-sm truncate">{{ product.name }}</p>
            <p class="text-brand-400 font-bold text-sm">Bs {{ product.salePrice | number:'1.0-0' }}</p>
            <div class="flex items-center justify-between mt-1">
              <span class="text-xs text-surface-400">Stock: {{ product.totalStock }}</span>
              <span *ngIf="product.totalStock <= 5" class="badge bg-warning/20 text-warning border-warning/30 text-[9px]">Bajo</span>
              <span *ngIf="product.totalStock === 0" class="badge bg-error/20 text-error border-error/30 text-[9px]">Agotado</span>
            </div>
          </div>
        </a>

        <div *ngIf="products().length === 0" class="col-span-full py-12 text-center text-surface-400">
          <p class="text-3xl mb-2">📦</p>
          <p>No se encontraron productos</p>
          <a routerLink="/inventory/products/new" class="btn-primary mt-4 inline-flex">Agregar producto</a>
        </div>
      </div>
    </div>
  `,
})
export class ProductListComponent implements OnInit {
  private apiService = inject(ApiService);

  products = signal<Product[]>([]);
  lowStockProducts = signal<Product[]>([]);
  total = signal(0);
  loading = signal(true);
  showLowStock = signal(true);
  searchQuery = '';
  private _timer: any;

  ngOnInit() {
    this.loadProducts();
    this.apiService.getLowStock().subscribe((ps) => this.lowStockProducts.set(ps));
  }

  loadProducts() {
    this.loading.set(true);
    const params: any = { limit: 100 };
    if (this.searchQuery) params.search = this.searchQuery;

    this.apiService.getProducts(params).subscribe({
      next: (data) => {
        this.products.set(data.products);
        this.total.set(data.total);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onSearch() {
    clearTimeout(this._timer);
    this._timer = setTimeout(() => this.loadProducts(), 350);
  }
}
