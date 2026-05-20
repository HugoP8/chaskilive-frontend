import { Component, OnInit, inject, signal, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgFor, NgIf, DecimalPipe, DatePipe } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-customer-detail',
  standalone: true,
  imports: [RouterLink, NgFor, NgIf, DecimalPipe, DatePipe],
  template: `
    <div *ngIf="customer()" class="space-y-4 max-w-2xl animate-fade-in">
      <div class="flex items-center gap-3">
        <a routerLink="/customers" class="btn-ghost">← Volver</a>
        <h1 class="page-title mb-0">{{ customer()!.name || customer()!.phone }}</h1>
      </div>

      <!-- Profile card -->
      <div class="glass-card p-4">
        <div class="flex items-center gap-4">
          <div class="w-16 h-16 rounded-2xl bg-gradient-brand flex items-center justify-center text-white font-black text-2xl flex-shrink-0">
            {{ (customer()!.name || customer()!.phone)[0].toUpperCase() }}
          </div>
          <div class="flex-1">
            <h2 class="font-bold text-white text-lg">{{ customer()!.name || 'Sin nombre' }}</h2>
            <p class="text-surface-400">📱 {{ customer()!.phone }}</p>
            <p *ngIf="customer()!.email" class="text-surface-400 text-sm">✉ {{ customer()!.email }}</p>
          </div>
        </div>

        <!-- Tags -->
        <div *ngIf="customer()!.tags?.length" class="flex flex-wrap gap-2 mt-3">
          <span *ngFor="let tag of customer()!.tags" class="badge bg-brand-500/20 text-brand-400 border-brand-500/30">
            {{ getTagLabel(tag) }}
          </span>
        </div>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-3 gap-3">
        <div class="stat-card text-center">
          <div class="stat-value">{{ customer()!.totalOrders }}</div>
          <div class="stat-label">Pedidos</div>
        </div>
        <div class="stat-card text-center">
          <div class="stat-value text-success">Bs {{ customer()!.totalSpent | number:'1.0-0' }}</div>
          <div class="stat-label">Total gastado</div>
        </div>
        <div class="stat-card text-center">
          <div class="stat-value">
            {{ customer()!.totalOrders > 0 ? (customer()!.totalSpent / customer()!.totalOrders | number:'1.0-0') : 0 }}
          </div>
          <div class="stat-label">Ticket promedio</div>
        </div>
      </div>

      <!-- Address -->
      <div *ngIf="customer()!.city || customer()!.address" class="glass-card p-4">
        <h3 class="section-title">Dirección</h3>
        <p class="text-sm text-white" *ngIf="customer()!.city">{{ customer()!.city }}{{ customer()!.zone ? ', ' + customer()!.zone : '' }}</p>
        <p class="text-sm text-surface-400" *ngIf="customer()!.address">{{ customer()!.address }}</p>
      </div>

      <!-- Order history -->
      <div class="glass-card p-4">
        <h3 class="section-title">Historial de pedidos</h3>
        <div class="space-y-2">
          <a *ngFor="let order of customer()!['orders']" [routerLink]="['/sales', order.id]"
            class="flex items-center gap-3 py-2 border-b border-surface-100/30 last:border-0 hover:bg-surface-100/20 rounded-lg px-2 transition-colors"
          >
            <div class="flex-1 min-w-0">
              <span class="font-mono text-xs text-surface-400">{{ order.orderNumber }}</span>
              <p class="text-sm text-white truncate">{{ order.items?.[0]?.name }}</p>
            </div>
            <div class="text-right text-sm">
              <p class="font-bold text-white">Bs {{ order.total | number:'1.0-0' }}</p>
              <p class="text-xs text-surface-400">{{ order.createdAt | date:'dd/MM/yy' }}</p>
            </div>
          </a>
          <p *ngIf="!customer()!['orders']?.length" class="text-sm text-surface-400 text-center py-4">Sin pedidos</p>
        </div>
      </div>
    </div>
  `,
})
export class CustomerDetailComponent implements OnInit {
  @Input() id!: string;
  private apiService = inject(ApiService);
  customer = signal<any>(null);

  ngOnInit() {
    this.apiService.getCustomer(this.id).subscribe((c) => this.customer.set(c));
  }

  getTagLabel(tag: string): string {
    return ({ FREQUENT: '⭐ Frecuente', PREMIUM: '💎 Premium', CONFLICTIVE: '⚠ Conflictivo', DEFAULTER: '💸 Moroso', LIVE_FREQUENT: '🔴 Live fan', NEW: '🆕 Nuevo', VIP: '👑 VIP' } as any)[tag] || tag;
  }
}
