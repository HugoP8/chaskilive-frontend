import { Component, OnInit, inject, signal } from '@angular/core';
import { NgFor, NgIf, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminApiService } from '../../../core/services/admin-api.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [NgFor, NgIf, DecimalPipe, RouterLink],
  template: `
    <div class="space-y-6 animate-fade-in">

      <!-- Header -->
      <div class="page-header">
        <div>
          <h1 class="page-title">Admin Dashboard</h1>
          <p class="text-surface-400 text-sm">Métricas del SaaS ChaskiLIVE</p>
        </div>
        <div class="flex gap-2">
          <button (click)="load()" class="btn-secondary text-xs">↻ Actualizar</button>
        </div>
      </div>

      <!-- KPI Cards -->
      <div *ngIf="!loading()" class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <!-- MRR -->
        <div class="glass-card p-4">
          <div class="flex items-start justify-between mb-2">
            <span class="text-surface-400 text-xs font-semibold uppercase tracking-wider">MRR</span>
            <span class="text-xl">💰</span>
          </div>
          <p class="text-2xl font-black text-white">Bs {{ data()?.overview?.mrr | number:'1.0-0' }}</p>
          <p class="text-xs text-surface-500 mt-1">Ingresos mensuales recurrentes</p>
        </div>

        <!-- ARR -->
        <div class="glass-card p-4">
          <div class="flex items-start justify-between mb-2">
            <span class="text-surface-400 text-xs font-semibold uppercase tracking-wider">ARR</span>
            <span class="text-xl">📈</span>
          </div>
          <p class="text-2xl font-black text-white">Bs {{ data()?.overview?.arr | number:'1.0-0' }}</p>
          <p class="text-xs text-surface-500 mt-1">Ingresos anuales recurrentes</p>
        </div>

        <!-- Tiendas activas -->
        <div class="glass-card p-4">
          <div class="flex items-start justify-between mb-2">
            <span class="text-surface-400 text-xs font-semibold uppercase tracking-wider">Tiendas</span>
            <span class="text-xl">🏪</span>
          </div>
          <p class="text-2xl font-black text-white">{{ data()?.overview?.activeStores }}</p>
          <p class="text-xs text-surface-500 mt-1">de {{ data()?.overview?.totalStores }} totales</p>
        </div>

        <!-- Crecimiento -->
        <div class="glass-card p-4">
          <div class="flex items-start justify-between mb-2">
            <span class="text-surface-400 text-xs font-semibold uppercase tracking-wider">Crecimiento</span>
            <span class="text-xl">{{ (data()?.overview?.growthRate || 0) >= 0 ? '🚀' : '📉' }}</span>
          </div>
          <p class="text-2xl font-black"
            [class.text-success]="(data()?.overview?.growthRate || 0) >= 0"
            [class.text-error]="(data()?.overview?.growthRate || 0) < 0"
          >{{ data()?.overview?.growthRate | number:'1.0-1' }}%</p>
          <p class="text-xs text-surface-500 mt-1">vs mes anterior</p>
        </div>
      </div>

      <!-- Skeleton -->
      <div *ngIf="loading()" class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div *ngFor="let i of [1,2,3,4]" class="skeleton h-24 rounded-xl"></div>
      </div>

      <!-- Middle row -->
      <div *ngIf="!loading()" class="grid grid-cols-1 md:grid-cols-3 gap-4">

        <!-- Plan distribution -->
        <div class="glass-card p-4">
          <h3 class="section-title">Distribución de planes</h3>
          <div class="space-y-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded-full bg-brand-500"></div>
                <span class="text-sm text-white">Mensual</span>
              </div>
              <div class="text-right">
                <span class="font-bold text-white">{{ data()?.subscriptions?.monthly }}</span>
                <span class="text-xs text-surface-400 ml-1">× Bs 150</span>
              </div>
            </div>
            <div class="w-full bg-surface-100 rounded-full h-1.5">
              <div class="bg-brand-500 h-1.5 rounded-full transition-all"
                [style.width.%]="getPlanPercent('monthly')"></div>
            </div>

            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded-full bg-success"></div>
                <span class="text-sm text-white">Anual</span>
              </div>
              <div class="text-right">
                <span class="font-bold text-white">{{ data()?.subscriptions?.annual }}</span>
                <span class="text-xs text-surface-400 ml-1">× Bs 1,500</span>
              </div>
            </div>
            <div class="w-full bg-surface-100 rounded-full h-1.5">
              <div class="bg-success h-1.5 rounded-full transition-all"
                [style.width.%]="getPlanPercent('annual')"></div>
            </div>

            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <div class="w-3 h-3 rounded-full bg-live"></div>
                <span class="text-sm text-white">Por Live</span>
              </div>
              <div class="text-right">
                <span class="font-bold text-white">{{ data()?.subscriptions?.liveSingle }}</span>
                <span class="text-xs text-surface-400 ml-1">× Bs 50</span>
              </div>
            </div>
            <div class="w-full bg-surface-100 rounded-full h-1.5">
              <div class="bg-live h-1.5 rounded-full transition-all"
                [style.width.%]="getPlanPercent('liveSingle')"></div>
            </div>
          </div>

          <div class="mt-4 pt-3 border-t border-surface-100 flex justify-between">
            <span class="text-xs text-surface-400">Total activos</span>
            <span class="font-bold text-white">{{ data()?.subscriptions?.total }}</span>
          </div>
        </div>

        <!-- Alerts -->
        <div class="glass-card p-4">
          <h3 class="section-title">Alertas operativas</h3>
          <div class="space-y-3">
            <div class="flex items-center justify-between p-3 rounded-lg bg-warning/10 border border-warning/20">
              <div class="flex items-center gap-2">
                <span class="text-warning">⏰</span>
                <span class="text-sm text-white">Vencen en 7 días</span>
              </div>
              <span class="font-bold text-warning">{{ data()?.alerts?.expiringIn7Days }}</span>
            </div>
            <div class="flex items-center justify-between p-3 rounded-lg bg-surface-100 border border-surface-200/30">
              <div class="flex items-center gap-2">
                <span>🕐</span>
                <span class="text-sm text-white">En período gracia</span>
              </div>
              <span class="font-bold text-white">{{ data()?.alerts?.inGracePeriod }}</span>
            </div>
            <div class="flex items-center justify-between p-3 rounded-lg bg-error/10 border border-error/20">
              <div class="flex items-center gap-2">
                <span class="text-error">🗑️</span>
                <span class="text-sm text-white">Prog. eliminación</span>
              </div>
              <span class="font-bold text-error">{{ data()?.alerts?.scheduledForDeletion }}</span>
            </div>
            <a routerLink="/admin/data-retention" class="btn-secondary w-full text-xs text-center">
              Ver gestión de datos →
            </a>
          </div>
        </div>

        <!-- Growth -->
        <div class="glass-card p-4">
          <h3 class="section-title">Crecimiento</h3>
          <div class="space-y-3">
            <div>
              <p class="text-xs text-surface-400 mb-1">Nuevas tiendas este mes</p>
              <p class="text-3xl font-black text-white">{{ data()?.growth?.newStoresThisMonth }}</p>
            </div>
            <div class="flex items-center gap-2 p-2 rounded-lg bg-surface-100">
              <span class="text-sm" [class]="(data()?.overview?.growthRate || 0) >= 0 ? 'text-success' : 'text-error'">
                {{ (data()?.overview?.growthRate || 0) >= 0 ? '▲' : '▼' }}
                {{ data()?.overview?.growthRate | number:'1.0-1' }}%
              </span>
              <span class="text-xs text-surface-400">vs {{ data()?.growth?.newStoresLastMonth }} el mes pasado</span>
            </div>
            <div>
              <p class="text-xs text-surface-400 mb-1">Usuarios totales</p>
              <p class="text-2xl font-bold text-white">{{ data()?.overview?.totalUsers }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Revenue chart -->
      <div *ngIf="!loading() && revenueData()" class="glass-card p-4">
        <h3 class="section-title">Ingresos mensuales (Bs)</h3>
        <div class="space-y-2">
          <div *ngFor="let month of revenueData()?.months" class="flex items-center gap-3">
            <span class="text-xs text-surface-400 w-20 flex-shrink-0">{{ month.label }}</span>
            <div class="flex-1 bg-surface-100 rounded-full h-5 overflow-hidden flex">
              <div class="bg-brand-500/70 h-full rounded-l-full transition-all"
                [style.width.%]="getRevenuePercent(month.byPlan?.MONTHLY || 0, month.revenue)"
                [title]="'Mensual: Bs ' + month.byPlan?.MONTHLY"
              ></div>
              <div class="bg-success/70 h-full transition-all"
                [style.width.%]="getRevenuePercent(month.byPlan?.ANNUAL || 0, month.revenue)"
                [title]="'Anual: Bs ' + month.byPlan?.ANNUAL"
              ></div>
              <div class="bg-live/70 h-full rounded-r-full transition-all"
                [style.width.%]="getRevenuePercent(month.byPlan?.LIVE_SINGLE || 0, month.revenue)"
                [title]="'Live Single: Bs ' + month.byPlan?.LIVE_SINGLE"
              ></div>
            </div>
            <span class="text-xs font-bold text-white w-20 text-right flex-shrink-0">
              Bs {{ month.revenue | number:'1.0-0' }}
            </span>
          </div>
        </div>
        <div class="flex items-center gap-4 mt-3 text-xs text-surface-400">
          <span class="flex items-center gap-1"><span class="w-3 h-3 rounded-full bg-brand-500/70 inline-block"></span> Mensual</span>
          <span class="flex items-center gap-1"><span class="w-3 h-3 rounded-full bg-success/70 inline-block"></span> Anual</span>
          <span class="flex items-center gap-1"><span class="w-3 h-3 rounded-full bg-live/70 inline-block"></span> Por Live</span>
        </div>
        <div class="mt-3 pt-3 border-t border-surface-100 flex justify-between text-sm">
          <span class="text-surface-400">Total anual</span>
          <span class="font-bold text-white">Bs {{ revenueData()?.totalRevenue | number:'1.0-0' }}</span>
        </div>
      </div>

      <!-- Recent subscriptions -->
      <div *ngIf="!loading()" class="glass-card p-4">
        <div class="flex items-center justify-between mb-3">
          <h3 class="section-title mb-0">Suscripciones recientes</h3>
          <a routerLink="/admin/subscriptions" class="text-xs text-brand-400 hover:text-brand-300">Ver todas →</a>
        </div>
        <div class="space-y-1">
          <div *ngFor="let sub of data()?.recentSubscriptions" class="flex items-center gap-3 py-2 border-b border-surface-100/30 last:border-0">
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-white truncate">{{ sub.store?.name }}</p>
              <p class="text-xs text-surface-400">{{ sub.plan }} · Bs {{ sub.priceAmount }}</p>
            </div>
            <div class="text-right">
              <span class="badge badge-paid text-[10px]">ACTIVO</span>
            </div>
          </div>
          <p *ngIf="!data()?.recentSubscriptions?.length" class="text-sm text-surface-400 text-center py-4">Sin suscripciones</p>
        </div>
      </div>
    </div>
  `,
})
export class AdminDashboardComponent implements OnInit {
  private adminApi = inject(AdminApiService);

  data = signal<any>(null);
  revenueData = signal<any>(null);
  loading = signal(true);
  maxRevenue = 1;

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.adminApi.getDashboard().subscribe({
      next: (d) => { this.data.set(d); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
    this.adminApi.getRevenueAnalytics().subscribe({
      next: (d) => {
        this.revenueData.set(d);
        this.maxRevenue = Math.max(...(d.months?.map((m: any) => m.revenue) || [1]), 1);
      },
    });
  }

  getPlanPercent(plan: 'monthly' | 'annual' | 'liveSingle'): number {
    const total = this.data()?.subscriptions?.total || 1;
    const value = this.data()?.subscriptions?.[plan] || 0;
    return (value / total) * 100;
  }

  getRevenuePercent(amount: number, total: number): number {
    if (!total) return 0;
    return (amount / total) * 100;
  }
}
