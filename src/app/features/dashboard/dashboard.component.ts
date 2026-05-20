import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIf, NgFor, DecimalPipe, DatePipe } from '@angular/common';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, NgIf, NgFor, DecimalPipe, DatePipe],
  template: `
    <div class="space-y-6 animate-fade-in">

      <!-- Page header -->
      <div class="page-header">
        <div>
          <h1 class="page-title">Dashboard</h1>
          <p class="text-surface-400 text-sm mt-0.5">{{ today | date:'EEEE, d MMMM':'':'es' }}</p>
        </div>
        <a routerLink="/live" class="btn-live text-sm px-4 py-2">
          ⚡ Iniciar Live
        </a>
      </div>

      <!-- Stats grid -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div class="stat-card animate-slide-up">
          <div class="text-2xl mb-1">💰</div>
          <div class="stat-value">
            <ng-container *ngIf="!loading(); else skeleton">
              Bs {{ stats()?.today?.revenue | number:'1.0-0' }}
            </ng-container>
          </div>
          <div class="stat-label">Ingresos hoy</div>
        </div>

        <div class="stat-card animate-slide-up" style="animation-delay:50ms">
          <div class="text-2xl mb-1">🛒</div>
          <div class="stat-value">
            <ng-container *ngIf="!loading(); else skeleton">{{ stats()?.today?.orders }}</ng-container>
          </div>
          <div class="stat-label">Pedidos hoy</div>
        </div>

        <div class="stat-card animate-slide-up" style="animation-delay:100ms">
          <div class="text-2xl mb-1">⏳</div>
          <div class="stat-value text-warning">
            <ng-container *ngIf="!loading(); else skeleton">{{ stats()?.alerts?.pendingPayment }}</ng-container>
          </div>
          <div class="stat-label">Pagos pendientes</div>
        </div>

        <div class="stat-card animate-slide-up" style="animation-delay:150ms">
          <div class="text-2xl mb-1">🚚</div>
          <div class="stat-value text-info">
            <ng-container *ngIf="!loading(); else skeleton">{{ stats()?.alerts?.pendingShip }}</ng-container>
          </div>
          <div class="stat-label">Por enviar</div>
        </div>
      </div>

      <!-- Alerts -->
      <div *ngIf="stats()?.alerts?.notPicked > 0" class="glass-card p-4 border-l-4 border-error">
        <div class="flex items-start gap-3">
          <span class="text-xl">⚠️</span>
          <div>
            <p class="font-semibold text-white">{{ stats()?.alerts?.notPicked }} pedido(s) no recogidos</p>
            <p class="text-sm text-surface-400 mt-0.5">Clientes con pedidos listos hace más de 7 días</p>
          </div>
          <a routerLink="/logistics" class="btn-secondary text-xs ml-auto flex-shrink-0">Ver</a>
        </div>
      </div>

      <!-- Quick actions -->
      <div>
        <h3 class="section-title">Acciones rápidas</h3>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <a routerLink="/live" class="glass-card-hover p-4 flex flex-col items-center gap-2 text-center cursor-pointer group">
            <span class="text-3xl group-hover:scale-110 transition-transform">🔴</span>
            <span class="text-sm font-semibold text-white">Nuevo Live</span>
            <span class="text-xs text-surface-400">Vender en TikTok</span>
          </a>
          <a routerLink="/sales" class="glass-card-hover p-4 flex flex-col items-center gap-2 text-center cursor-pointer group">
            <span class="text-3xl group-hover:scale-110 transition-transform">🛒</span>
            <span class="text-sm font-semibold text-white">POS Rápido</span>
            <span class="text-xs text-surface-400">Venta directa</span>
          </a>
          <a routerLink="/inventory/products/new" class="glass-card-hover p-4 flex flex-col items-center gap-2 text-center cursor-pointer group">
            <span class="text-3xl group-hover:scale-110 transition-transform">📦</span>
            <span class="text-sm font-semibold text-white">Agregar Producto</span>
            <span class="text-xs text-surface-400">Inventario</span>
          </a>
          <a routerLink="/logistics" class="glass-card-hover p-4 flex flex-col items-center gap-2 text-center cursor-pointer group">
            <span class="text-3xl group-hover:scale-110 transition-transform">🗂️</span>
            <span class="text-sm font-semibold text-white">Kanban</span>
            <span class="text-xs text-surface-400">Cola operativa</span>
          </a>
        </div>
      </div>

      <!-- Recent orders -->
      <div>
        <div class="flex items-center justify-between mb-3">
          <h3 class="section-title mb-0">Pedidos recientes</h3>
          <a routerLink="/sales" class="text-xs text-brand-400 hover:text-brand-300">Ver todos →</a>
        </div>

        <div *ngIf="loading()" class="space-y-2">
          <div *ngFor="let i of [1,2,3,4,5]" class="skeleton h-14 rounded-lg"></div>
        </div>

        <div *ngIf="!loading()" class="glass-card divide-y divide-surface-100/40">
          <div *ngFor="let order of recentOrders()" class="flex items-center gap-3 px-4 py-3 hover:bg-surface-100/30 transition-colors">
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2">
                <span class="font-mono text-xs font-semibold text-surface-400">{{ order.orderNumber }}</span>
                <span class="badge" [class]="getStatusBadgeClass(order.status)">{{ getStatusLabel(order.status) }}</span>
              </div>
              <p class="text-sm text-white truncate mt-0.5">
                {{ order.customer?.name || order.customer?.phone || 'Cliente sin nombre' }}
              </p>
            </div>
            <div class="text-right">
              <p class="font-semibold text-white text-sm">Bs {{ order.total | number:'1.0-2' }}</p>
              <p class="text-xs text-surface-400">{{ order.createdAt | date:'HH:mm' }}</p>
            </div>
          </div>
          <div *ngIf="recentOrders().length === 0" class="py-8 text-center text-surface-400 text-sm">
            No hay pedidos hoy
          </div>
        </div>
      </div>
    </div>

    <ng-template #skeleton>
      <div class="skeleton h-8 w-20 rounded"></div>
    </ng-template>
  `,
})
export class DashboardComponent implements OnInit {
  private apiService = inject(ApiService);

  today = new Date();
  loading = signal(true);
  stats = signal<any>(null);
  recentOrders = signal<any[]>([]);

  ngOnInit() {
    this.apiService.getDashboard().subscribe({
      next: (data) => {
        this.stats.set(data);
        this.recentOrders.set(data.recentOrders || []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      PENDING_DATA: 'Pendiente',
      PAID: 'Pagado',
      PREPARING: 'Preparando',
      READY: 'Listo',
      SHIPPED: 'Enviado',
      DELIVERED: 'Entregado',
      NOT_PICKED: 'No recogido',
      CANCELLED: 'Cancelado',
    };
    return labels[status] || status;
  }

  getStatusBadgeClass(status: string): string {
    const classes: Record<string, string> = {
      PENDING_DATA: 'badge-pending',
      PAID: 'badge-paid',
      SHIPPED: 'badge-shipped',
      CANCELLED: 'badge-cancelled',
    };
    return classes[status] || 'badge bg-surface-200/30 text-surface-400';
  }
}
