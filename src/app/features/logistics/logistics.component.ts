import { Component, OnInit, inject, signal } from '@angular/core';
import { NgFor, NgIf, NgClass, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { SocketService } from '../../core/services/socket.service';
import { Order } from '../../core/models';

interface KanbanColumn {
  id: string;
  label: string;
  color: string;
  orders: Order[];
}

@Component({
  selector: 'app-logistics',
  standalone: true,
  imports: [NgFor, NgIf, NgClass, DecimalPipe],
  template: `
    <div class="space-y-4 animate-fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title">Logística</h1>
          <p class="text-surface-400 text-sm">Cola operativa de pedidos</p>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-sm text-surface-400">{{ totalOrders() }} pedidos activos</span>
          <button (click)="loadKanban()" class="btn-secondary text-xs">↻ Actualizar</button>
        </div>
      </div>

      <!-- Alerts -->
      <div *ngIf="alerts() && alerts().total > 0" class="glass-card p-4 border-l-4 border-error">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="text-error font-bold">⚠ {{ alerts().total }} alertas</span>
            <span class="text-sm text-surface-400">que requieren atención</span>
          </div>
          <button (click)="showAlerts.set(!showAlerts())" class="text-xs text-surface-400">
            {{ showAlerts() ? 'Ocultar' : 'Ver' }}
          </button>
        </div>

        <div *ngIf="showAlerts()" class="mt-3 space-y-2">
          <div *ngFor="let alert of alerts().paidNotShipped" class="flex items-center gap-2 p-2 rounded-lg bg-warning/10">
            <span class="text-warning text-sm">⏰</span>
            <span class="text-sm text-white">{{ alert.orderNumber }} — Pagado, sin enviar (3+ días)</span>
          </div>
          <div *ngFor="let alert of alerts().paymentExpired" class="flex items-center gap-2 p-2 rounded-lg bg-error/10">
            <span class="text-error text-sm">💸</span>
            <span class="text-sm text-white">{{ alert.orderNumber }} — Pago expirado</span>
          </div>
          <div *ngFor="let alert of alerts().notPickedUp" class="flex items-center gap-2 p-2 rounded-lg bg-surface-100">
            <span class="text-surface-400 text-sm">📦</span>
            <span class="text-sm text-white">{{ alert.orderNumber }} — No recogido (7+ días)</span>
          </div>
        </div>
      </div>

      <!-- Kanban Board -->
      <div *ngIf="loading()" class="flex gap-4 overflow-x-auto pb-4">
        <div *ngFor="let i of [1,2,3,4,5,6]" class="kanban-column flex-shrink-0">
          <div class="skeleton h-8 rounded-lg mb-3"></div>
          <div class="space-y-2">
            <div *ngFor="let j of [1,2]" class="skeleton h-24 rounded-xl"></div>
          </div>
        </div>
      </div>

      <div *ngIf="!loading()" class="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
        <div
          *ngFor="let column of columns()"
          class="kanban-column flex-shrink-0"
          (dragover)="onDragOver($event)"
          (drop)="onDrop($event, column.id)"
        >
          <!-- Column header -->
          <div class="flex items-center gap-2 mb-3 px-1">
            <div class="w-2.5 h-2.5 rounded-full flex-shrink-0" [style.background]="column.color"></div>
            <span class="font-semibold text-white text-sm">{{ column.label }}</span>
            <span class="ml-auto text-xs font-bold text-surface-400 bg-surface-100 px-2 py-0.5 rounded-full">
              {{ column.orders.length }}
            </span>
          </div>

          <!-- Cards -->
          <div class="space-y-2 min-h-[100px]">
            <div
              *ngFor="let order of column.orders"
              class="kanban-card"
              draggable="true"
              (dragstart)="onDragStart($event, order)"
            >
              <!-- Order header -->
              <div class="flex items-start justify-between gap-2 mb-2">
                <span class="font-mono text-xs text-surface-400">{{ order.orderNumber }}</span>
                <span class="badge text-[10px]" [ngClass]="order.paymentStatus === 'PAID' ? 'badge-paid' : 'badge-pending'">
                  {{ order.paymentStatus === 'PAID' ? '✓ Pagado' : '⏳ Pago' }}
                </span>
              </div>

              <!-- Customer -->
              <p class="text-sm font-semibold text-white truncate">
                {{ order.customer?.name || order.customer?.phone || 'Sin cliente' }}
              </p>

              <!-- Items -->
              <p class="text-xs text-surface-400 truncate mt-0.5">
                {{ order.items[0]?.name }}
                <span *ngIf="order.items.length > 1">+{{ order.items.length - 1 }} más</span>
              </p>

              <!-- Amount -->
              <div class="flex items-center justify-between mt-2">
                <span class="font-bold text-white text-sm">Bs {{ order.total | number:'1.0-0' }}</span>
                <div class="flex gap-1">
                  <button (click)="quickMove(order, getNextStatus(column.id))"
                    class="text-xs px-2 py-1 rounded bg-surface-100 hover:bg-surface-200 text-surface-400 hover:text-white transition-colors">
                    →
                  </button>
                </div>
              </div>

              <!-- Source badge -->
              <div class="mt-2">
                <span class="badge bg-surface-100/60 text-surface-500 text-[9px] border-0">
                  {{ order.source === 'LIVE' ? '🔴 Live' : '🛒 POS' }}
                </span>
              </div>
            </div>

            <!-- Empty state -->
            <div *ngIf="column.orders.length === 0"
              class="h-16 rounded-lg border-2 border-dashed border-surface-100/30 flex items-center justify-center text-surface-500 text-xs"
            >
              Vacío
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class LogisticsComponent implements OnInit {
  private apiService = inject(ApiService);
  private socketService = inject(SocketService);

  columns = signal<KanbanColumn[]>([]);
  alerts = signal<any>(null);
  loading = signal(true);
  showAlerts = signal(true);

  private draggedOrder: Order | null = null;

  totalOrders = signal(0);

  ngOnInit() {
    this.loadKanban();
    this.loadAlerts();
    this.subscribeSocket();
  }

  loadKanban() {
    this.loading.set(true);
    this.apiService.getKanban().subscribe({
      next: (data) => {
        this.columns.set(data.columns);
        this.totalOrders.set(data.columns.reduce((s: number, c: KanbanColumn) => s + c.orders.length, 0));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  loadAlerts() {
    this.apiService.getAlerts().subscribe((alerts) => this.alerts.set(alerts));
  }

  onDragStart(event: DragEvent, order: Order) {
    this.draggedOrder = order;
    event.dataTransfer?.setData('orderId', order.id);
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.dataTransfer!.dropEffect = 'move';
  }

  onDrop(event: DragEvent, targetColumnId: string) {
    event.preventDefault();
    const orderId = event.dataTransfer?.getData('orderId');
    if (!orderId || !this.draggedOrder) return;

    this.moveOrder(this.draggedOrder, targetColumnId);
    this.draggedOrder = null;
  }

  quickMove(order: Order, nextStatus: string | null) {
    if (!nextStatus) return;
    this.moveOrder(order, nextStatus);
  }

  moveOrder(order: Order, newStatus: string) {
    this.apiService.moveOrder(order.id, newStatus).subscribe(() => {
      this.columns.update((cols) =>
        cols.map((col) => ({
          ...col,
          orders:
            col.id === order.status
              ? col.orders.filter((o) => o.id !== order.id)
              : col.id === newStatus
              ? [...col.orders, { ...order, status: newStatus as any }]
              : col.orders,
        }))
      );
    });
  }

  getNextStatus(currentStatus: string): string | null {
    const flow: Record<string, string> = {
      PENDING_DATA: 'PAID',
      PAID: 'PREPARING',
      PREPARING: 'READY',
      READY: 'SHIPPED',
      SHIPPED: 'DELIVERED',
    };
    return flow[currentStatus] || null;
  }

  private subscribeSocket() {
    this.socketService.events.subscribe(({ event, data }) => {
      if (event === 'order:status:changed') {
        this.loadKanban();
      }
    });
  }
}
