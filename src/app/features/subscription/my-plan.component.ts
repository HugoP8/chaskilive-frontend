import { Component, OnInit, inject, signal } from '@angular/core';
import { NgIf, NgFor, NgClass, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-my-plan',
  standalone: true,
  imports: [NgIf, NgFor, NgClass, DatePipe, RouterLink, FormsModule],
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
        <button (click)="openPayModal()" class="btn-primary">Activar plan con QR</button>
      </div>

      <!-- Pay / Renew button -->
      <div *ngIf="!loading() && status()" class="glass-card p-4 bg-brand-500/5 border-brand-500/20">
        <div class="flex items-center justify-between">
          <div>
            <p class="font-semibold text-white">¿Deseas renovar o cambiar de plan?</p>
            <p class="text-xs text-surface-400 mt-0.5">Paga con QR bancario boliviano — activamos en menos de 2 horas</p>
          </div>
          <button (click)="openPayModal()" class="btn-primary text-sm flex-shrink-0">Pagar con QR</button>
        </div>
      </div>
    </div>

    <!-- QR PAYMENT MODAL -->
    <div *ngIf="payModalOpen()" class="fixed inset-0 z-50 flex items-center justify-center p-4"
      style="background:rgba(0,0,0,0.75)" (click)="onModalBg($event)">
      <div class="glass-card w-full max-w-md max-h-[90vh] overflow-y-auto animate-slide-down" id="pay-modal">

        <div class="flex items-center justify-between p-5 border-b border-surface-100">
          <h2 class="font-black text-white text-lg">Pagar con QR Boliviano</h2>
          <button (click)="closePayModal()" class="btn-ghost p-1.5 text-xl">✕</button>
        </div>

        <div class="p-5 space-y-4">

          <!-- Step 1: Plan -->
          <div *ngIf="payStep() === 1">
            <p class="text-xs font-bold text-surface-400 uppercase tracking-wide mb-3">1 — Elige tu plan</p>
            <div class="space-y-2">
              <div *ngFor="let plan of payPlans"
                class="glass-card p-4 cursor-pointer border transition-all"
                [ngClass]="selectedPlan()?.key === plan.key ? 'border-brand-500 bg-brand-500/10' : 'border-transparent'"
                (click)="selectPlan(plan)">
                <div class="flex items-center justify-between">
                  <div>
                    <p class="font-bold text-white">{{ plan.label }}</p>
                    <p class="text-xs text-surface-400">{{ plan.desc }}</p>
                  </div>
                  <div class="text-right">
                    <p class="text-2xl font-black text-white">Bs {{ plan.price }}</p>
                    <p class="text-xs text-surface-400">{{ plan.period }}</p>
                  </div>
                </div>
                <div *ngIf="plan.key === 'ANNUAL'" class="mt-1.5 text-xs text-brand-400">
                  🏆 Ahorra Bs {{ 1800 - 1500 }} vs mensual (2 meses gratis)
                </div>
              </div>
            </div>
            <button class="btn-primary w-full mt-4" [disabled]="!selectedPlan() || payingLoading()"
              (click)="goToCirclePayment()">
              <span *ngIf="!payingLoading()">Pagar con QR →</span>
              <span *ngIf="payingLoading()">Generando pago...</span>
            </button>
            <p class="text-xs text-surface-500 text-center mt-2">
              Serás redirigido a Circle.bo para pagar con QR de cualquier banco boliviano
            </p>
          </div>

          <!-- Step 2: QR -->
          <div *ngIf="payStep() === 2">
            <p class="text-xs font-bold text-surface-400 uppercase tracking-wide mb-3">2 — Paga Bs {{ selectedPlan()?.price }}</p>

            <div class="text-center mb-4">
              <div *ngIf="paymentInfo()?.qrImageUrl" class="inline-block p-3 bg-white rounded-2xl shadow-lg">
                <img [src]="paymentInfo().qrImageUrl" alt="QR de pago" class="w-52 h-52 object-contain" />
              </div>
              <div *ngIf="!paymentInfo()?.qrImageUrl"
                class="inline-flex flex-col items-center gap-2 p-8 border-2 border-dashed border-surface-200 rounded-2xl">
                <span class="text-5xl">📱</span>
                <p class="text-sm font-semibold text-white">QR Bancario</p>
                <p class="text-xs text-surface-400">Usa los datos abajo o escribe al WhatsApp</p>
              </div>
            </div>

            <div class="glass-card p-4 space-y-2.5 text-sm mb-4">
              <div class="flex justify-between items-center">
                <span class="text-surface-400">Banco</span>
                <span class="text-white font-semibold">{{ paymentInfo()?.bankName }}</span>
              </div>
              <div *ngIf="paymentInfo()?.accountNumber" class="flex justify-between items-center">
                <span class="text-surface-400">Cuenta</span>
                <span class="font-mono text-white font-semibold">{{ paymentInfo()?.accountNumber }}</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-surface-400">Titular</span>
                <span class="text-white font-semibold">{{ paymentInfo()?.accountHolder }}</span>
              </div>
              <div class="flex justify-between items-center border-t border-surface-100 pt-2.5">
                <span class="text-surface-400">Monto EXACTO</span>
                <span class="text-brand-400 font-black text-xl">Bs {{ selectedPlan()?.price }}</span>
              </div>
            </div>

            <ol class="space-y-1.5 mb-4">
              <li *ngFor="let ins of paymentInfo()?.instructions; let i = index"
                class="flex gap-2 text-xs text-surface-400">
                <span class="text-brand-400 font-bold w-4 flex-shrink-0">{{ i + 1 }}.</span>
                {{ ins }}
              </li>
            </ol>

            <div class="p-3 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-between mb-4">
              <p class="text-sm text-surface-400">¿Prefieres Tigo Money?</p>
              <a [href]="getWaPayLink()" target="_blank"
                class="text-sm font-semibold text-green-400 hover:text-green-300">
                📱 WhatsApp {{ paymentInfo()?.phone }} →
              </a>
            </div>

            <div class="flex gap-2">
              <button class="btn-ghost flex-1" (click)="payStep.set(1)">← Volver</button>
              <button class="btn-primary flex-1" (click)="payStep.set(3)">Ya pagué →</button>
            </div>
          </div>

          <!-- Step 3: Referencia -->
          <div *ngIf="payStep() === 3">
            <p class="text-xs font-bold text-surface-400 uppercase tracking-wide mb-3">3 — Confirma tu pago</p>

            <div class="glass-card p-3 mb-4 text-sm flex justify-between items-center">
              <span class="text-surface-400">{{ selectedPlan()?.label }}</span>
              <span class="text-brand-400 font-black text-lg">Bs {{ selectedPlan()?.price }}</span>
            </div>

            <div class="mb-4">
              <label class="label">Número de referencia / transacción *</label>
              <input type="text" class="input" [(ngModel)]="payRef"
                placeholder="Ej: TXN-123456789" />
              <p class="text-xs text-surface-500 mt-1">Lo encuentras en el comprobante de tu banco o Tigo Money</p>
            </div>

            <div *ngIf="paySuccess()" class="p-4 rounded-xl bg-success/10 border border-success/20 text-center">
              <p class="text-3xl mb-2">✅</p>
              <p class="font-black text-white text-lg">¡Solicitud enviada!</p>
              <p class="text-sm text-surface-400 mt-1 mb-3">Activaremos tu plan en menos de 2 horas hábiles.</p>
              <a [href]="getWaConfirmLink()" target="_blank"
                class="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500 text-white font-bold text-sm">
                📱 Confirmar por WhatsApp
              </a>
            </div>

            <div *ngIf="payError()" class="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400 mb-3">
              {{ payError() }}
            </div>

            <div *ngIf="!paySuccess()" class="flex gap-2">
              <button class="btn-ghost flex-1" (click)="payStep.set(2)">← Volver</button>
              <button class="btn-primary flex-1" [disabled]="!payRef.trim() || payingLoading()"
                (click)="submitPayment()">
                <span *ngIf="!payingLoading()">Enviar solicitud ✓</span>
                <span *ngIf="payingLoading()">Enviando...</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  `,
})
export class MyPlanComponent implements OnInit {
  private http = inject(HttpClient);
  status = signal<any>(null);
  loading = signal(true);

  // QR Payment modal
  payModalOpen = signal(false);
  payStep = signal(1);
  selectedPlan = signal<any>(null);
  paymentInfo = signal<any>(null);
  payRef = '';
  paySuccess = signal(false);
  payError = signal('');
  payingLoading = signal(false);

  payPlans = [
    { key: 'MONTHLY', label: 'Plan Mensual', price: 150, period: '/mes', desc: 'Lives ilimitados + todos los módulos' },
    { key: 'ANNUAL',  label: 'Plan Anual',   price: 1500, period: '/año', desc: 'Todo mensual — 2 meses gratis' },
    { key: 'LIVE_SINGLE', label: 'Plan Por Live', price: 50, period: '/live', desc: '1 live completo, sin mensualidad' },
  ];

  openPayModal() {
    this.payModalOpen.set(true);
    this.payStep.set(1);
    this.selectedPlan.set(null);
    this.payRef = '';
    this.paySuccess.set(false);
    this.payError.set('');
    if (!this.paymentInfo()) {
      this.http.get<any>(`${environment.apiUrl}/v1/subscriptions/payment-info`).pipe(map(r => r.data)).subscribe({
        next: (info) => this.paymentInfo.set(info),
        error: () => {},
      });
    }
  }

  closePayModal() { this.payModalOpen.set(false); }
  onModalBg(e: MouseEvent) { if ((e.target as HTMLElement).id === undefined) {} } // handled by overlay click on container
  selectPlan(plan: any) { this.selectedPlan.set(plan); }

  getWaPayLink(): string {
    const plan = this.selectedPlan();
    const msg = encodeURIComponent(`Hola, quiero pagar el ${plan?.label || 'plan'} de ChaskiLIVE por Bs ${plan?.price || ''}`);
    return `https://wa.me/591${this.paymentInfo()?.phone?.replace(/\s/g,'')}?text=${msg}`;
  }

  getWaConfirmLink(): string {
    const plan = this.selectedPlan();
    const msg = encodeURIComponent(`Hola, acabo de solicitar el ${plan?.label} de ChaskiLIVE. Mi referencia de pago es: ${this.payRef}`);
    return `https://wa.me/591${this.paymentInfo()?.phone?.replace(/\s/g,'')}?text=${msg}`;
  }

  // Try Circle.bo automatic payment first; fall back to manual QR
  goToCirclePayment() {
    const plan = this.selectedPlan();
    if (!plan) return;
    this.payingLoading.set(true);
    this.payError.set('');
    this.http.post<any>(`${environment.apiUrl}/v1/subscriptions/checkout`, { plan: plan.key })
      .pipe(map(r => r.data))
      .subscribe({
        next: (res) => {
          this.payingLoading.set(false);
          if (res.method === 'CIRCLE_QR' && res.paymentUrl) {
            // Redirect to Circle.bo payment page
            window.location.href = res.paymentUrl;
          } else {
            // Circle not configured — show manual QR step
            this.payStep.set(2);
          }
        },
        error: () => { this.payingLoading.set(false); this.payStep.set(2); },
      });
  }

  submitPayment() {
    if (!this.payRef.trim()) return;
    this.payingLoading.set(true);
    this.payError.set('');
    const plan = this.selectedPlan();
    this.http.post<any>(`${environment.apiUrl}/v1/subscriptions/payment-request`, {
      plan: plan.key,
      reference: this.payRef.trim(),
      amount: plan.price,
    }).subscribe({
      next: () => { this.paySuccess.set(true); this.payingLoading.set(false); },
      error: (e) => { this.payError.set(e.error?.message || 'Error al enviar. Intenta de nuevo o escribe al WhatsApp.'); this.payingLoading.set(false); },
    });
  }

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
