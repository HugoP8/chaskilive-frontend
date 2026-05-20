import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgFor, NgIf, NgClass, DecimalPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { Order } from '../../../core/models';

@Component({
  selector: 'app-sales-list',
  standalone: true,
  imports: [RouterLink, NgFor, NgIf, NgClass, DecimalPipe, DatePipe, FormsModule],
  template: `
    <div class="space-y-4 animate-fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title">Ventas</h1>
          <p class="text-surface-400 text-sm">{{ total() }} pedidos total</p>
        </div>
        <button class="btn-primary" (click)="posModal.set(true)">+ Venta POS</button>
      </div>

      <!-- Filters -->
      <div class="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        <button *ngFor="let f of filters" (click)="activeFilter.set(f.value); loadOrders()"
          class="flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
          [class]="activeFilter() === f.value ? 'bg-brand-500 text-white' : 'bg-surface-100 text-surface-400 hover:text-white'"
        >{{ f.label }}</button>
      </div>

      <!-- Search -->
      <div>
        <input
          type="search"
          class="input"
          placeholder="Buscar por número, cliente, teléfono..."
          [(ngModel)]="searchQuery"
          (input)="onSearch()"
        />
      </div>

      <!-- Orders list -->
      <div *ngIf="loading()" class="space-y-2">
        <div *ngFor="let i of [1,2,3,4,5]" class="skeleton h-20 rounded-xl"></div>
      </div>

      <div *ngIf="!loading()" class="glass-card divide-y divide-surface-100/40">
        <a *ngFor="let order of orders()" [routerLink]="['/sales', order.id]"
          class="flex items-center gap-3 px-4 py-3 hover:bg-surface-100/30 transition-colors block"
        >
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="font-mono text-xs text-surface-400">{{ order.orderNumber }}</span>
              <span class="badge text-[10px]" [ngClass]="getStatusClass(order.status)">{{ getStatusLabel(order.status) }}</span>
              <span *ngIf="order.source === 'LIVE'" class="badge badge-live text-[10px]">Live</span>
            </div>
            <p class="text-sm font-semibold text-white truncate mt-0.5">
              {{ order.customer?.name || order.customer?.phone || 'Sin cliente' }}
            </p>
            <p class="text-xs text-surface-400">{{ order.createdAt | date:'dd/MM/yyyy HH:mm' }}</p>
          </div>
          <div class="text-right flex-shrink-0">
            <p class="font-bold text-white">Bs {{ order.total | number:'1.0-0' }}</p>
            <span class="text-xs" [ngClass]="order.paymentStatus === 'PAID' ? 'text-success' : 'text-warning'">
              {{ order.paymentStatus === 'PAID' ? '✓ Pagado' : '⏳ Pendiente' }}
            </span>
          </div>
        </a>

        <div *ngIf="orders().length === 0" class="py-12 text-center text-surface-400">
          <p class="text-3xl mb-2">🛒</p>
          <p>No se encontraron pedidos</p>
        </div>
      </div>
    </div>
  `,
})
export class SalesListComponent implements OnInit {
  private apiService = inject(ApiService);

  orders = signal<Order[]>([]);
  total = signal(0);
  loading = signal(true);
  activeFilter = signal('');
  searchQuery = '';
  posModal = signal(false);

  filters = [
    { label: 'Todos', value: '' },
    { label: 'Pendiente', value: 'PENDING_DATA' },
    { label: 'Pagados', value: 'PAID' },
    { label: 'Preparando', value: 'PREPARING' },
    { label: 'Enviados', value: 'SHIPPED' },
    { label: 'Cancelados', value: 'CANCELLED' },
  ];

  ngOnInit() { this.loadOrders(); }

  loadOrders() {
    this.loading.set(true);
    const params: any = { limit: 50 };
    if (this.activeFilter()) params.status = this.activeFilter();
    if (this.searchQuery) params.search = this.searchQuery;

    this.apiService.getOrders(params).subscribe({
      next: (data) => {
        this.orders.set(data.orders);
        this.total.set(data.total);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onSearch() {
    clearTimeout(this._searchTimer);
    this._searchTimer = setTimeout(() => this.loadOrders(), 400);
  }

  private _searchTimer: any;

  getStatusLabel(status: string): string {
    return ({ PENDING_DATA: 'Pendiente', PAID: 'Pagado', PREPARING: 'Preparando', READY: 'Listo', SHIPPED: 'Enviado', DELIVERED: 'Entregado', NOT_PICKED: 'No recogido', CANCELLED: 'Cancelado' } as any)[status] || status;
  }

  getStatusClass(status: string): string {
    return ({ PENDING_DATA: 'badge-pending', PAID: 'badge-paid', SHIPPED: 'badge-shipped', CANCELLED: 'badge-cancelled' } as any)[status] || 'badge bg-surface-200/30 text-surface-400';
  }
}
