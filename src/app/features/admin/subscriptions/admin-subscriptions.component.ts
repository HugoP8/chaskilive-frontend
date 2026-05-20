import { Component, OnInit, inject, signal } from '@angular/core';
import { NgFor, NgIf, NgClass, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminApiService } from '../../../core/services/admin-api.service';

@Component({
  selector: 'app-admin-subscriptions',
  standalone: true,
  imports: [NgFor, NgIf, NgClass, DatePipe, FormsModule],
  template: `
    <div class="space-y-4 animate-fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title">Suscripciones</h1>
          <p class="text-surface-400 text-sm">Gestión de planes y pagos</p>
        </div>
        <button (click)="activateModal.set(true)" class="btn-primary">
          + Activar suscripción
        </button>
      </div>

      <!-- Table -->
      <div class="glass-card overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-surface-100">
                <th class="px-4 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">Tienda</th>
                <th class="px-4 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">Plan</th>
                <th class="px-4 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">Estado</th>
                <th class="px-4 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">Monto</th>
                <th class="px-4 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">Vence</th>
                <th class="px-4 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">Pago ref.</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-surface-100/40">
              <tr *ngFor="let sub of subscriptions()" class="hover:bg-surface-100/20 transition-colors">
                <td class="px-4 py-3">
                  <p class="font-semibold text-white text-sm">{{ sub.store?.name }}</p>
                  <p class="text-xs text-surface-400">{{ sub.store?.slug }}</p>
                </td>
                <td class="px-4 py-3">
                  <span class="badge text-[10px]" [ngClass]="getPlanClass(sub.plan)">
                    {{ getPlanLabel(sub.plan) }}
                  </span>
                </td>
                <td class="px-4 py-3">
                  <span class="badge text-[10px]" [ngClass]="getStatusClass(sub.status)">
                    {{ getStatusLabel(sub.status) }}
                  </span>
                </td>
                <td class="px-4 py-3 font-semibold text-white text-sm">Bs {{ sub.priceAmount }}</td>
                <td class="px-4 py-3 text-sm text-surface-400">{{ sub.expiresAt | date:'dd/MM/yyyy' }}</td>
                <td class="px-4 py-3 text-xs text-surface-500 font-mono">{{ sub.paymentReference || '—' }}</td>
              </tr>
              <tr *ngIf="subscriptions().length === 0">
                <td colspan="6" class="px-4 py-8 text-center text-surface-400">Sin suscripciones</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Activate Subscription Modal -->
    <div *ngIf="activateModal()" class="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" (click)="activateModal.set(false)">
      <div class="glass-card w-full max-w-lg p-6 animate-scale-in" (click)="$event.stopPropagation()">
        <h3 class="font-bold text-white text-lg mb-1">Activar suscripción</h3>
        <p class="text-surface-400 text-sm mb-5">Confirma el pago y activa el plan para una tienda</p>

        <div *ngIf="activateError()" class="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {{ activateError() }}
        </div>

        <div class="space-y-4">
          <div>
            <label class="label">ID de la Tienda *</label>
            <input type="text" class="input" placeholder="cjld2cyuq..." [(ngModel)]="activateForm.storeId" />
            <p class="text-xs text-surface-500 mt-1">Puedes obtenerlo desde la lista de tiendas</p>
          </div>

          <div>
            <label class="label">Plan *</label>
            <div class="grid grid-cols-3 gap-2">
              <button *ngFor="let p of planOptions"
                type="button"
                (click)="activateForm.plan = p.value"
                [ngClass]="activateForm.plan === p.value ? 'glass-card p-3 text-center cursor-pointer transition-all border border-brand-500 bg-brand-500/10' : 'glass-card p-3 text-center cursor-pointer transition-all'"
              >
                <div class="text-xl">{{ p.icon }}</div>
                <div class="text-xs font-bold mt-1" [class.text-brand-400]="activateForm.plan === p.value" [class.text-white]="activateForm.plan !== p.value">{{ p.label }}</div>
                <div class="text-xs text-surface-400">{{ p.price }}</div>
              </button>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="label">Método de pago</label>
              <select class="input" [(ngModel)]="activateForm.paymentMethod">
                <option value="QR">QR / Transferencia</option>
                <option value="CASH">Efectivo</option>
                <option value="BANK">Depósito bancario</option>
                <option value="OTHER">Otro</option>
              </select>
            </div>
            <div>
              <label class="label">Referencia pago</label>
              <input type="text" class="input" placeholder="Nro. comprobante" [(ngModel)]="activateForm.paymentReference" />
            </div>
          </div>

          <div>
            <label class="label">Notas (opcional)</label>
            <input type="text" class="input" placeholder="Notas internas..." [(ngModel)]="activateForm.notes" />
          </div>

          <!-- Live Single extra -->
          <div *ngIf="activateForm.plan === 'LIVE_SINGLE'">
            <label class="label">ID del Live (opcional)</label>
            <input type="text" class="input" placeholder="ID del live específico..." [(ngModel)]="activateForm.linkedLiveId" />
            <p class="text-xs text-surface-500 mt-1">Si ya existe el live, vincularlo aquí</p>
          </div>
        </div>

        <div class="flex gap-3 mt-6">
          <button (click)="activateModal.set(false)" class="btn-secondary flex-1">Cancelar</button>
          <button (click)="doActivate()" class="btn-primary flex-1" [disabled]="!activateForm.storeId || !activateForm.plan || activating()">
            <span *ngIf="!activating()">✓ Activar y notificar</span>
            <span *ngIf="activating()">Procesando...</span>
          </button>
        </div>
      </div>
    </div>
  `,
})
export class AdminSubscriptionsComponent implements OnInit {
  private adminApi = inject(AdminApiService);

  subscriptions = signal<any[]>([]);
  loading = signal(true);
  activateModal = signal(false);
  activating = signal(false);
  activateError = signal('');

  activateForm = {
    storeId: '',
    plan: 'MONTHLY',
    paymentMethod: 'QR',
    paymentReference: '',
    notes: '',
    linkedLiveId: '',
  };

  planOptions = [
    { value: 'MONTHLY', label: 'Mensual', price: 'Bs 150', icon: '📅' },
    { value: 'ANNUAL', label: 'Anual', price: 'Bs 1,500', icon: '🏆' },
    { value: 'LIVE_SINGLE', label: 'Por Live', price: 'Bs 50', icon: '🔴' },
  ];

  ngOnInit() {
    this.adminApi.getSubscriptions().subscribe({
      next: (d) => { this.subscriptions.set(d.subscriptions); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  doActivate() {
    if (!this.activateForm.storeId || !this.activateForm.plan) return;
    this.activating.set(true);
    this.activateError.set('');

    this.adminApi.activateSubscription({
      storeId: this.activateForm.storeId,
      plan: this.activateForm.plan,
      paymentMethod: this.activateForm.paymentMethod,
      paymentReference: this.activateForm.paymentReference || undefined,
      notes: this.activateForm.notes || undefined,
      linkedLiveId: this.activateForm.linkedLiveId || undefined,
    }).subscribe({
      next: (sub) => {
        this.subscriptions.update((s) => [sub, ...s]);
        this.activateModal.set(false);
        this.activating.set(false);
        this.activateForm = { storeId: '', plan: 'MONTHLY', paymentMethod: 'QR', paymentReference: '', notes: '', linkedLiveId: '' };
      },
      error: (e) => {
        this.activateError.set(e.error?.message || 'Error al activar');
        this.activating.set(false);
      },
    });
  }

  getPlanLabel(p: string) { return ({ MONTHLY: 'Mensual', ANNUAL: 'Anual', LIVE_SINGLE: 'Por Live', FREE: 'Gratis' } as any)[p] || p; }
  getPlanClass(p: string) { return ({ MONTHLY: 'badge-paid', ANNUAL: 'badge bg-yellow-500/20 text-yellow-400 border-yellow-500/30', LIVE_SINGLE: 'badge-live', FREE: 'badge-cancelled' } as any)[p] || 'badge-cancelled'; }
  getStatusLabel(s: string) { return ({ ACTIVE: 'Activo', EXPIRED: 'Vencido', GRACE_PERIOD: 'Gracia', CANCELLED: 'Cancelado', PENDING_PAYMENT: 'Pendiente pago', SUSPENDED: 'Suspendido' } as any)[s] || s; }
  getStatusClass(s: string) { return ({ ACTIVE: 'badge-paid', EXPIRED: 'badge-cancelled', GRACE_PERIOD: 'badge-pending', CANCELLED: 'badge-cancelled', PENDING_PAYMENT: 'badge-pending' } as any)[s] || 'badge-cancelled'; }
}
