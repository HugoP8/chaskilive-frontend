import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgIf, DecimalPipe } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [FormsModule, RouterLink, NgIf, DecimalPipe],
  template: `
    <div class="max-w-lg mx-auto animate-fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title">Nuevo Producto</h1>
          <p class="text-surface-400 text-sm">Agrega un producto al inventario</p>
        </div>
        <a routerLink="/inventory" class="btn-ghost">← Volver</a>
      </div>

      <div class="glass-card p-6">
        <div *ngIf="error()" class="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {{ error() }}
        </div>

        <form (ngSubmit)="onSubmit()" class="space-y-4">
          <div>
            <label class="label">Nombre del producto *</label>
            <input type="text" class="input" placeholder="Ej: Polera Oversize Negra" [(ngModel)]="name" name="name" required />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="label">Precio de costo (Bs) *</label>
              <input type="number" class="input" placeholder="50" [(ngModel)]="costPrice" name="costPrice" min="0" step="0.01" required />
            </div>
            <div>
              <label class="label">Precio de venta (Bs) *</label>
              <input type="number" class="input" placeholder="100" [(ngModel)]="salePrice" name="salePrice" min="0" step="0.01" required />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="label">Stock inicial</label>
              <input type="number" class="input" placeholder="0" [(ngModel)]="totalStock" name="stock" min="0" />
            </div>
            <div>
              <label class="label">SKU / Código</label>
              <input type="text" class="input" placeholder="SKU-001" [(ngModel)]="sku" name="sku" />
            </div>
          </div>
          <div>
            <label class="label">Descripción</label>
            <textarea class="input h-20 resize-none" placeholder="Descripción del producto..." [(ngModel)]="description" name="description"></textarea>
          </div>

          <!-- Margin preview -->
          <div *ngIf="costPrice && salePrice" class="glass-card p-3 bg-success/5 border-success/20">
            <div class="flex justify-between text-sm">
              <span class="text-surface-400">Margen</span>
              <span class="font-bold text-success">
                Bs {{ salePrice - costPrice | number:'1.0-2' }}
                ({{ ((salePrice - costPrice) / costPrice * 100) | number:'1.0-0' }}%)
              </span>
            </div>
          </div>

          <div class="flex gap-3 pt-2">
            <a routerLink="/inventory" class="btn-secondary flex-1">Cancelar</a>
            <button type="submit" class="btn-primary flex-1" [disabled]="!name || !salePrice || loading()">
              <span *ngIf="!loading()">✓ Guardar producto</span>
              <span *ngIf="loading()">Guardando...</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class ProductFormComponent {
  private apiService = inject(ApiService);
  private router = inject(Router);

  name = '';
  costPrice = 0;
  salePrice = 0;
  totalStock = 0;
  sku = '';
  description = '';
  loading = signal(false);
  error = signal('');

  onSubmit() {
    this.loading.set(true);
    this.error.set('');
    this.apiService.createProduct({
      name: this.name,
      costPrice: this.costPrice,
      salePrice: this.salePrice,
      totalStock: this.totalStock,
      sku: this.sku,
      description: this.description,
    }).subscribe({
      next: (p) => this.router.navigate(['/inventory/products', p.id]),
      error: (e) => {
        this.error.set(e.error?.message || 'Error al crear producto');
        this.loading.set(false);
      },
    });
  }
}
