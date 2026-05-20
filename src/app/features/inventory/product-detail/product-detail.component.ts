import { Component, OnInit, inject, signal, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgFor, NgIf, DecimalPipe } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { Product } from '../../../core/models';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [RouterLink, NgFor, NgIf, DecimalPipe],
  template: `
    <div *ngIf="product()" class="space-y-4 max-w-2xl animate-fade-in">
      <div class="flex items-center gap-3">
        <a routerLink="/inventory" class="btn-ghost">← Volver</a>
        <h1 class="page-title mb-0 flex-1 truncate">{{ product()!.name }}</h1>
      </div>

      <div class="glass-card p-4">
        <div class="flex items-start gap-4">
          <div class="w-24 h-24 rounded-xl bg-surface-100 flex items-center justify-center text-4xl flex-shrink-0 overflow-hidden">
            <img *ngIf="product()!.imageUrl" [src]="product()!.imageUrl" class="w-full h-full object-cover" [alt]="product()!.name">
            <span *ngIf="!product()!.imageUrl">📦</span>
          </div>
          <div class="flex-1 space-y-2">
            <div class="grid grid-cols-3 gap-3">
              <div class="stat-card">
                <div class="stat-value text-success">Bs {{ product()!.salePrice | number:'1.0-0' }}</div>
                <div class="stat-label">Precio venta</div>
              </div>
              <div class="stat-card">
                <div class="stat-value">Bs {{ product()!.costPrice | number:'1.0-0' }}</div>
                <div class="stat-label">Costo</div>
              </div>
              <div class="stat-card">
                <div class="stat-value" [class.text-warning]="product()!.totalStock <= 5" [class.text-error]="product()!.totalStock === 0">
                  {{ product()!.totalStock }}
                </div>
                <div class="stat-label">Stock</div>
              </div>
            </div>
            <p *ngIf="product()!.sku" class="text-xs text-surface-400 font-mono">SKU: {{ product()!.sku }}</p>
          </div>
        </div>
        <p *ngIf="product()!.description" class="text-sm text-surface-400 mt-3">{{ product()!.description }}</p>
      </div>

      <!-- Variants -->
      <div *ngIf="product()!.variants?.length" class="glass-card p-4">
        <h3 class="section-title">Variantes</h3>
        <div class="space-y-2">
          <div *ngFor="let v of product()!.variants" class="flex items-center gap-3 py-2 border-b border-surface-100/40 last:border-0">
            <div class="flex-1">
              <span *ngIf="v.color" class="badge bg-surface-100 text-white border-0 mr-1">{{ v.color }}</span>
              <span *ngIf="v.size" class="badge bg-surface-100 text-white border-0">{{ v.size }}</span>
            </div>
            <span class="text-sm text-white font-semibold">{{ v.stock }} uds</span>
          </div>
        </div>
      </div>

      <!-- Stock movements -->
      <div *ngIf="getMovements()?.length" class="glass-card p-4">
        <h3 class="section-title">Movimientos recientes</h3>
        <div class="space-y-1">
          <div *ngFor="let m of getMovements()" class="flex items-center gap-3 text-sm py-1.5 border-b border-surface-100/30 last:border-0">
            <span class="font-mono text-xs" [class.text-success]="m.type === 'IN'" [class.text-error]="m.type === 'OUT'">
              {{ m.type === 'IN' ? '+' : m.type === 'OUT' ? '-' : '↔' }}{{ m.quantity }}
            </span>
            <span class="text-surface-400 flex-1">{{ m.type }}</span>
            <span class="text-xs text-surface-500">{{ m.notes }}</span>
          </div>
        </div>
      </div>
    </div>

    <div *ngIf="loading()" class="space-y-4 max-w-2xl">
      <div class="skeleton h-10 w-40 rounded-lg"></div>
      <div class="skeleton h-40 rounded-xl"></div>
    </div>
  `,
})
export class ProductDetailComponent implements OnInit {
  @Input() id!: string;
  private apiService = inject(ApiService);

  product = signal<any>(null);
  loading = signal(true);

  getMovements(): any[] {
    return (this.product() as any)?.stockMovements || [];
  }

  ngOnInit() {
    this.apiService.getProduct(this.id).subscribe({
      next: (p) => { this.product.set(p); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
