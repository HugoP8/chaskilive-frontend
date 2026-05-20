import { Component, OnInit, inject, signal } from '@angular/core';
import { NgIf, NgFor, NgClass, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-my-plan',
  standalone: true,
  imports: [NgIf, NgFor, NgClass, DatePipe, RouterLink],
  template: `
    <div class="max-w-2xl mx-auto space-y-5 animate-fade-in">
      <div class="page-header">
        <h1 class="page-title">Mi Suscripción</h1>
        <a routerLink="/subscription/pricing" class="btn-primary text-sm">Ver planes</a>
      </div>

      <!-- Loading -->
      <div *ngIf="loading()" class="space-y-3">
        <div class="skeleton h-32 rounded-xl"></div>
        <div class="skeleton h-24 rounded-xl"></div>
      </div>

      <div *ngIf="!loading() && status()">
        <!-- Current plan card -->
        <div class="glass-card p-5 relative overflow-hidden"
          [ngClass]="getPlanCardClass()"
        >
          <div class="absolute top-0 left-0 right-0 h-1" [ngClass]="getPlanBarClass()"></div>

          <div class="flex items-start justify-between">
            <div>
              <span class="badge text-xs mb-2 inline-block" [ngClass]="getPlanBadgeClass()">
                {{ getPlanLabel(status().currentPlan) }}
              </span>
              <h2 class="text-2xl font-black text-white">{{ getPlanLabel(status().currentPlan) }}</h2>
              <p class="text-surface-400 text-sm mt-1">{{ getPlanDescription() }}</p>
            </div>
            <span class="text-4xl">{{ getPlanIcon() }}</span>
          </div>

          <!-- Subscription details -->
          <div *ngIf="status().subscription" class="mt-4 grid grid-cols-2 gap-3">
            <div class="glass-card p-3">
              <p class="text-xs text-surface-400">Estado</p>
              <p class="font-bold text-white text-sm">{{ getStatusLabel(status().subscription.status) }}</p>
            </div>
            <div class="glass-card p-3">
              <p class="text-xs text-surface-400">Vence</p>
              <p class="font-bold text-white text-sm">{{ status().subscription.expiresAt | date:'dd/MM/yyyy' }}</p>
            </div>
          </div>

          <!-- Timer bar -->
          <div *ngIf="status().daysUntilExpiry !== null && status().daysUntilExpiry >= 0" class="mt-4">
            <div class="flex justify-between text-xs mb-1">
              <span class="text-surface-400">Tiempo restante</span>
              <span [class.text-error]="status().daysUntilExpiry <= 3"
                    [class.text-warning]="status().daysUntilExpiry <= 7 && status().daysUntilExpiry > 3"
                    [class.text-success]="status().daysUntilExpiry > 7"
                    class="font-semibold">
                {{ status().daysUntilExpiry }} días
              </span>
            </div>
            <div class="w-full bg-surface-100 rounded-full h-2">
              <div class="h-2 rounded-full transition-all"
                [class.bg-success]="status().daysUntilExpiry > 15"
                [class.bg-warning]="status().daysUntilExpiry <= 15 && status().daysUntilExpiry > 3"
                [class.bg-error]="status().daysUntilExpiry <= 3"
                [style.width.%]="getExpiryPercent()"
              ></div>
            </div>
          </div>
        </div>

        <!-- Expiring warning -->
        <div *ngIf="status().isExpiringSoon" class="glass-card p-4 border-l-4 border-warning">
          <div class="flex items-start gap-3">
            <span class="text-2xl">⏰</span>
            <div class="flex-1">
              <p class="font-semibold text-white">Tu suscripción vence en {{ status().daysUntilExpiry }} días</p>
              <p class="text-sm text-surface-400 mt-1">Renueva ahora para no perder el acceso a tus datos y funciones</p>
            </div>
            <a routerLink="/subscription/pricing" class="btn-primary text-sm flex-shrink-0">Renovar</a>
          </div>
        </div>

        <!-- Grace period warning -->
        <div *ngIf="status().isInGrace" class="glass-card p-4 border-l-4 border-error">
          <div class="flex items-start gap-3">
            <span class="text-2xl">⚠️</span>
            <div class="flex-1">
              <p class="font-semibold text-white">Estás en período de gracia</p>
              <p class="text-sm text-surface-400 mt-1">
                Acceso de solo lectura. Te quedan {{ status().daysUntilGraceEnd }} días para renovar.
                <br>Después tus datos quedarán suspendidos.
              </p>
            </div>
            <a routerLink="/subscription/pricing" class="btn-primary text-sm flex-shrink-0">Renovar ya</a>
          </div>
        </div>

        <!-- Data retention warning -->
        <div *ngIf="status().dataRetentionWarned" class="glass-card p-4 border-l-4 border-error bg-error/5">
          <div class="flex items-start gap-3">
            <span class="text-2xl">🚨</span>
            <div class="flex-1">
              <p class="font-semibold text-white">Tus datos están en riesgo de eliminación</p>
              <p class="text-sm text-surface-400 mt-1">
                Tu cuenta ha estado inactiva. Activa cualquier plan para proteger tus datos permanentemente.
              </p>
            </div>
            <a routerLink="/subscription/pricing" class="btn-primary text-sm flex-shrink-0">Proteger datos</a>
          </div>
        </div>

        <!-- Access summary -->
        <div class="glass-card p-4">
          <h3 class="section-title">Tu nivel de acceso</h3>
          <div class="grid grid-cols-2 gap-2">
            <div *ngFor="let feature of features" class="flex items-center gap-2 text-sm">
              <span [class.text-success]="hasFeature(feature.key)" [class.text-surface-500]="!hasFeature(feature.key)">
                {{ hasFeature(feature.key) ? '✓' : '✗' }}
              </span>
              <span [class.text-white]="hasFeature(feature.key)" [class.text-surface-500]="!hasFeature(feature.key)">
                {{ feature.label }}
              </span>
            </div>
          </div>
          <div *ngIf="status().access?.isReadOnly" class="mt-3 p-2 rounded-lg bg-warning/10 border border-warning/20 text-warning text-xs">
            ⚠ Modo lectura: {{ status().access?.reason }}
          </div>
        </div>

        <!-- History -->
        <div *ngIf="status().history?.length" class="glass-card p-4">
          <h3 class="section-title">Historial de planes</h3>
          <div class="space-y-2">
            <div *ngFor="let sub of status().history" class="flex items-center gap-3 py-2 border-b border-surface-100/30 last:border-0">
              <span class="badge text-[10px]" [ngClass]="getPlanBadgeClass(sub.plan)">{{ getPlanLabel(sub.plan) }}</span>
              <div class="flex-1 text-xs text-surface-400">
                {{ sub.startsAt | date:'dd/MM/yyyy' }} → {{ sub.expiresAt | date:'dd/MM/yyyy' }}
                <span *ngIf="sub.priceAmount"> · Bs {{ sub.priceAmount }}</span>
              </div>
              <span class="text-xs" [class.text-success]="sub.status === 'ACTIVE'" [class.text-surface-500]="sub.status !== 'ACTIVE'">
                {{ getStatusLabel(sub.status) }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- No subscription -->
      <div *ngIf="!loading() && !status()?.subscription" class="glass-card p-8 text-center">
        <p class="text-4xl mb-3">💳</p>
        <h3 class="font-bold text-white mb-2">Sin suscripción activa</h3>
        <p class="text-surface-400 text-sm mb-4">Activa un plan para usar todas las funciones</p>
        <a routerLink="/subscription/pricing" class="btn-primary">Ver planes</a>
      </div>
    </div>
  `,
})
export class MyPlanComponent implements OnInit {
  private http = inject(HttpClient);
  status = signal<any>(null);
  loading = signal(true);

  features = [
    { key: 'canCreateLive', label: 'Crear lives' },
    { key: 'canManageLive', label: 'Gestionar lives' },
    { key: 'canManageInventory', label: 'Inventario' },
    { key: 'canManageCustomers', label: 'Clientes' },
    { key: 'canViewAnalytics', label: 'Analytics' },
    { key: 'canWrite', label: 'Crear ventas' },
  ];

  ngOnInit() {
    this.http.get<any>(`${environment.apiUrl}/v1/subscriptions/status`).pipe(map((r) => r.data)).subscribe({
      next: (s) => { this.status.set(s); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  isFullPlan() { return ['MONTHLY', 'ANNUAL'].includes(this.status()?.currentPlan); }
  isLiveSingle() { return this.status()?.currentPlan === 'LIVE_SINGLE'; }
  isExpiringSoon() { return this.status()?.isExpiringSoon; }

  getPlanCardClass(): string {
    if (this.isFullPlan()) return 'border border-brand-500';
    if (this.isLiveSingle()) return 'border border-red-500';
    if (this.isExpiringSoon()) return 'border border-yellow-500';
    return '';
  }

  getPlanBarClass(): string {
    if (this.isFullPlan()) return 'bg-brand-500';
    if (this.isLiveSingle()) return 'bg-red-500';
    if (this.isExpiringSoon()) return 'bg-yellow-500';
    return 'bg-surface-200';
  }
  hasFeature(key: string) { return this.status()?.access?.[key]; }

  getPlanLabel(p: string) { return ({ MONTHLY: 'Plan Mensual', ANNUAL: 'Plan Anual', LIVE_SINGLE: 'Plan Por Live', FREE: 'Sin plan' } as any)[p || ''] || 'Sin plan'; }
  getPlanIcon() { return ({ MONTHLY: '📅', ANNUAL: '🏆', LIVE_SINGLE: '🔴', FREE: '🆓' } as any)[this.status()?.currentPlan] || '💳'; }
  getPlanDescription() {
    return ({
      MONTHLY: 'Acceso completo a todos los módulos del sistema',
      ANNUAL: 'Acceso completo — el mejor valor para tu negocio',
      LIVE_SINGLE: 'Gestión activa del live comprado + lectura de datos anteriores',
      FREE: 'Activa un plan para usar ChaskiLIVE',
    } as any)[this.status()?.currentPlan] || '';
  }
  getPlanBadgeClass(p?: string) {
    const plan = p || this.status()?.currentPlan;
    return ({ MONTHLY: 'badge-paid', ANNUAL: 'badge bg-yellow-500/20 text-yellow-400 border-yellow-500/30', LIVE_SINGLE: 'badge-live', FREE: 'badge-cancelled' } as any)[plan] || 'badge-cancelled';
  }
  getStatusLabel(s: string) { return ({ ACTIVE: 'Activo', EXPIRED: 'Vencido', GRACE_PERIOD: 'Período gracia', CANCELLED: 'Cancelado', PENDING_PAYMENT: 'Pago pendiente' } as any)[s] || s; }
  getExpiryPercent() {
    const days = this.status()?.daysUntilExpiry;
    const plan = this.status()?.currentPlan;
    const maxDays = plan === 'ANNUAL' ? 365 : 30;
    return Math.max(0, Math.min(100, (days / maxDays) * 100));
  }
}
