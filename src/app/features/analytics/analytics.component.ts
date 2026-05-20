import { Component, OnInit, inject, signal } from '@angular/core';
import { NgFor, NgIf, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [NgFor, NgIf, DecimalPipe, FormsModule],
  template: `
    <div class="space-y-6 animate-fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title">Analytics</h1>
          <p class="text-surface-400 text-sm">Rendimiento de tu negocio</p>
        </div>
        <div class="flex gap-2">
          <button *ngFor="let p of periods" (click)="period.set(p.value); loadData()"
            class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
            [class]="period() === p.value ? 'bg-brand-500 text-white' : 'bg-surface-100 text-surface-400 hover:text-white'"
          >{{ p.label }}</button>
        </div>
      </div>

      <div *ngIf="loading()" class="space-y-4">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div *ngFor="let i of [1,2,3,4]" class="skeleton h-20 rounded-xl"></div>
        </div>
        <div class="skeleton h-48 rounded-xl"></div>
      </div>

      <div *ngIf="!loading() && data()" class="space-y-6">
        <!-- Summary -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div class="stat-card">
            <div class="text-xl mb-1">💰</div>
            <div class="stat-value text-success">Bs {{ data().summary.revenue | number:'1.0-0' }}</div>
            <div class="stat-label">Ingresos</div>
          </div>
          <div class="stat-card">
            <div class="text-xl mb-1">🛒</div>
            <div class="stat-value">{{ data().summary.paidOrders }}</div>
            <div class="stat-label">Ventas</div>
          </div>
          <div class="stat-card">
            <div class="text-xl mb-1">🎯</div>
            <div class="stat-value">{{ data().summary.conversionRate | number:'1.0-0' }}%</div>
            <div class="stat-label">Conversión</div>
          </div>
          <div class="stat-card">
            <div class="text-xl mb-1">👥</div>
            <div class="stat-value">{{ data().summary.newCustomers }}</div>
            <div class="stat-label">Nuevos clientes</div>
          </div>
        </div>

        <!-- Revenue breakdown -->
        <div class="grid grid-cols-2 gap-3">
          <div class="stat-card">
            <div class="stat-label">Ingresos Live 🔴</div>
            <div class="stat-value text-live">Bs {{ data().summary.liveRevenue | number:'1.0-0' }}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Ingresos POS 🛒</div>
            <div class="stat-value">Bs {{ data().summary.posRevenue | number:'1.0-0' }}</div>
          </div>
        </div>

        <!-- Revenue by day -->
        <div class="glass-card p-4">
          <h3 class="section-title">Ingresos por día</h3>
          <div class="space-y-2">
            <div *ngFor="let day of data().revenueByDay" class="flex items-center gap-3">
              <span class="text-xs text-surface-400 w-20 flex-shrink-0">{{ day.date }}</span>
              <div class="flex-1 bg-surface-100 rounded-full h-2 overflow-hidden">
                <div class="bg-brand-500 h-full rounded-full transition-all duration-500"
                  [style.width.%]="getBarWidth(day.revenue)"
                ></div>
              </div>
              <span class="text-xs font-bold text-white w-24 text-right flex-shrink-0">Bs {{ day.revenue | number:'1.0-0' }}</span>
            </div>
            <p *ngIf="!data().revenueByDay?.length" class="text-sm text-surface-400 text-center py-4">Sin datos</p>
          </div>
        </div>

        <!-- Top products -->
        <div class="glass-card p-4">
          <h3 class="section-title">Productos más vendidos</h3>
          <div class="space-y-2">
            <div *ngFor="let item of data().topProducts; let i = index" class="flex items-center gap-3">
              <span class="text-surface-400 font-bold text-sm w-6">{{ i + 1 }}</span>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-semibold text-white truncate">{{ item.product?.name }}</p>
                <p class="text-xs text-surface-400">{{ item.totalQuantity }} unidades vendidas</p>
              </div>
              <span class="font-bold text-brand-400 text-sm">Bs {{ item.totalRevenue | number:'1.0-0' }}</span>
            </div>
            <p *ngIf="!data().topProducts?.length" class="text-sm text-surface-400 text-center py-4">Sin datos</p>
          </div>
        </div>

        <!-- Best lives -->
        <div *ngIf="liveData().length" class="glass-card p-4">
          <h3 class="section-title">Mejores lives</h3>
          <div class="space-y-3">
            <div *ngFor="let live of liveData()" class="flex items-start gap-3 py-2 border-b border-surface-100/30 last:border-0">
              <div class="w-8 h-8 rounded-lg bg-live/10 flex items-center justify-center text-live flex-shrink-0">🔴</div>
              <div class="flex-1 min-w-0">
                <p class="font-semibold text-white text-sm truncate">{{ live.title }}</p>
                <p class="text-xs text-surface-400">{{ live.durationMinutes }}min · {{ live.paidOrders }} ventas · {{ live.conversionRate | number:'1.0-0' }}% conversión</p>
              </div>
              <span class="font-bold text-success text-sm flex-shrink-0">Bs {{ live.revenue | number:'1.0-0' }}</span>
            </div>
          </div>
        </div>

        <!-- Lot performance -->
        <div *ngIf="lotData().length" class="glass-card p-4">
          <h3 class="section-title">Rentabilidad por lote</h3>
          <div class="space-y-3">
            <div *ngFor="let lot of lotData()" class="flex items-center gap-3">
              <div class="flex-1 min-w-0">
                <p class="font-semibold text-white text-sm">{{ lot.name }}</p>
                <div class="flex gap-3 text-xs text-surface-400 mt-0.5">
                  <span>Inv: Bs {{ lot.investment | number:'1.0-0' }}</span>
                  <span>Rev: Bs {{ lot.revenue | number:'1.0-0' }}</span>
                  <span>Stock: {{ lot.remainingStock }}</span>
                </div>
              </div>
              <div class="text-right">
                <p class="font-bold text-sm" [class.text-success]="lot.profit >= 0" [class.text-error]="lot.profit < 0">
                  Bs {{ lot.profit | number:'1.0-0' }}
                </p>
                <p class="text-xs text-surface-400">{{ lot.margin | number:'1.0-0' }}% margen</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class AnalyticsComponent implements OnInit {
  private apiService = inject(ApiService);

  data = signal<any>(null);
  liveData = signal<any[]>([]);
  lotData = signal<any[]>([]);
  loading = signal(true);
  period = signal<'day' | 'week' | 'month'>('month');

  periods: { label: string; value: 'day' | 'week' | 'month' }[] = [
    { label: 'Hoy', value: 'day' },
    { label: 'Semana', value: 'week' },
    { label: 'Mes', value: 'month' },
  ];

  maxRevenue = 0;

  ngOnInit() {
    this.loadData();
    this.apiService.getLiveAnalytics().subscribe((d) => this.liveData.set(d));
    this.apiService.getLotAnalytics().subscribe((d) => this.lotData.set(d));
  }

  loadData() {
    this.loading.set(true);
    this.apiService.getAnalytics(this.period()).subscribe({
      next: (d) => {
        this.data.set(d);
        this.maxRevenue = Math.max(...(d.revenueByDay?.map((r: any) => r.revenue) || [1]), 1);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  getBarWidth(revenue: number): number {
    return Math.round((revenue / this.maxRevenue) * 100);
  }
}
