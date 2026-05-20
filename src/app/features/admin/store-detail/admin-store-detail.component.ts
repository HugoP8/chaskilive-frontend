import { Component, OnInit, inject, signal, Input } from '@angular/core';
import { NgFor, NgIf, NgClass, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AdminApiService } from '../../../core/services/admin-api.service';

@Component({
  selector: 'app-admin-store-detail',
  standalone: true,
  imports: [NgFor, NgIf, NgClass, DatePipe, RouterLink, FormsModule],
  template: `
    <div *ngIf="store()" class="space-y-5 animate-fade-in">
      <div class="flex items-center gap-3">
        <a routerLink="/admin/stores" class="btn-ghost">← Volver</a>
        <h1 class="page-title mb-0">{{ store()!.name }}</h1>
        <span class="badge text-xs" [ngClass]="getPlanClass(store()!.plan)">{{ getPlanLabel(store()!.plan) }}</span>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div class="stat-card"><div class="stat-value">{{ store()!._count?.orders }}</div><div class="stat-label">Pedidos</div></div>
        <div class="stat-card"><div class="stat-value">{{ store()!._count?.lives }}</div><div class="stat-label">Lives</div></div>
        <div class="stat-card"><div class="stat-value">{{ store()!._count?.customers }}</div><div class="stat-label">Clientes</div></div>
        <div class="stat-card"><div class="stat-value">{{ store()!._count?.products }}</div><div class="stat-label">Productos</div></div>
      </div>

      <!-- Subscription -->
      <div class="glass-card p-4">
        <div class="flex items-center justify-between mb-3">
          <h3 class="section-title mb-0">Suscripción actual</h3>
          <button (click)="loadSubscription()" class="btn-ghost text-xs">↻</button>
        </div>
        <div *ngIf="subscription()">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
            <div class="stat-card"><div class="stat-label">Plan</div><div class="font-bold text-white">{{ getPlanLabel(subscription()!.currentPlan) }}</div></div>
            <div class="stat-card"><div class="stat-label">Estado</div><div class="font-bold text-white">{{ getStatusLabel(subscription()!.subscription?.status) }}</div></div>
            <div class="stat-card"><div class="stat-label">Días restantes</div><div class="font-bold" [class.text-warning]="subscription()!.daysUntilExpiry <= 7" [class.text-white]="subscription()!.daysUntilExpiry > 7">{{ subscription()!.daysUntilExpiry ?? '—' }}</div></div>
            <div class="stat-card"><div class="stat-label">Vence</div><div class="font-bold text-white text-sm">{{ subscription()!.subscription?.expiresAt | date:'dd/MM/yyyy' }}</div></div>
          </div>

          <div *ngIf="subscription()!.isExpiringSoon" class="p-3 rounded-lg bg-warning/10 border border-warning/20 text-warning text-sm mb-3">
            ⚠ La suscripción vence pronto. Considera contactar al cliente para renovación.
          </div>
          <div *ngIf="subscription()!.isScheduledForDeletion" class="p-3 rounded-lg bg-error/10 border border-error/20 text-error text-sm mb-3">
            🚨 Esta tienda está programada para eliminación el {{ subscription()!.scheduledDeletionAt | date:'dd/MM/yyyy' }}
            <button (click)="rescueStore()" class="btn-primary text-xs ml-2">Rescatar</button>
          </div>
        </div>

        <div class="flex gap-2">
          <button (click)="activateModalOpen.set(true)" class="btn-primary text-sm">+ Activar plan</button>
        </div>
      </div>

      <!-- Users -->
      <div class="glass-card p-4">
        <h3 class="section-title">Usuarios</h3>
        <div class="space-y-2">
          <div *ngFor="let user of store()!.users" class="flex items-center gap-3 py-2 border-b border-surface-100/30 last:border-0">
            <div class="w-8 h-8 rounded-full bg-gradient-brand flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
              {{ user.name[0] }}
            </div>
            <div class="flex-1">
              <p class="text-sm font-semibold text-white">{{ user.name }}</p>
              <p class="text-xs text-surface-400">{{ user.email }}</p>
            </div>
            <span class="badge text-[10px]" [ngClass]="{ 'badge-paid': user.role === 'ADMIN', 'badge-pending': user.role === 'OPERATOR' }">{{ user.role }}</span>
          </div>
        </div>
      </div>

      <!-- Subscription history -->
      <div class="glass-card p-4">
        <h3 class="section-title">Historial de suscripciones</h3>
        <div class="space-y-2">
          <div *ngFor="let sub of store()!.subscriptions" class="flex items-center gap-3 py-2 border-b border-surface-100/30 last:border-0">
            <div class="flex-1">
              <span class="badge text-[10px]" [ngClass]="getPlanClass(sub.plan)">{{ getPlanLabel(sub.plan) }}</span>
              <span class="text-xs text-surface-400 ml-2">Bs {{ sub.priceAmount }}</span>
            </div>
            <div class="text-right text-xs text-surface-400">
              <p>{{ sub.startsAt | date:'dd/MM/yyyy' }} → {{ sub.expiresAt | date:'dd/MM/yyyy' }}</p>
              <p>{{ getStatusLabel(sub.status) }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Activate Modal -->
    <div *ngIf="activateModalOpen()" class="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" (click)="activateModalOpen.set(false)">
      <div class="glass-card w-full max-w-md p-5 animate-scale-in" (click)="$event.stopPropagation()">
        <h3 class="font-bold text-white mb-4">Activar plan para {{ store()?.name }}</h3>
        <div class="space-y-3 mb-4">
          <div>
            <label class="label">Plan</label>
            <select class="input" [(ngModel)]="activatePlan">
              <option value="MONTHLY">Mensual — Bs 150</option>
              <option value="ANNUAL">Anual — Bs 1,500</option>
              <option value="LIVE_SINGLE">Por Live — Bs 50</option>
            </select>
          </div>
          <div>
            <label class="label">Referencia de pago</label>
            <input type="text" class="input" [(ngModel)]="activateRef" placeholder="Nro. comprobante..." />
          </div>
        </div>
        <div class="flex gap-2">
          <button (click)="activateModalOpen.set(false)" class="btn-secondary flex-1">Cancelar</button>
          <button (click)="doActivate()" class="btn-primary flex-1" [disabled]="activating()">
            {{ activating() ? 'Activando...' : 'Activar' }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class AdminStoreDetailComponent implements OnInit {
  @Input() id!: string;
  private adminApi = inject(AdminApiService);

  store = signal<any>(null);
  subscription = signal<any>(null);
  activateModalOpen = signal(false);
  activating = signal(false);
  activatePlan = 'MONTHLY';
  activateRef = '';
  private _ngModel: any;

  ngOnInit() {
    this.adminApi.getStore(this.id).subscribe((s) => this.store.set(s));
    this.loadSubscription();
  }

  loadSubscription() {
    this.adminApi.getStoreSubscription(this.id).subscribe((s) => this.subscription.set(s));
  }

  doActivate() {
    this.activating.set(true);
    this.adminApi.activateSubscription({
      storeId: this.id,
      plan: this.activatePlan,
      paymentReference: this.activateRef || undefined,
    }).subscribe({
      next: () => {
        this.activateModalOpen.set(false);
        this.activating.set(false);
        this.loadSubscription();
      },
      error: () => this.activating.set(false),
    });
  }

  rescueStore() {
    this.adminApi.rescueStore(this.id).subscribe(() => this.loadSubscription());
  }

  getPlanLabel(p: string) { return ({ MONTHLY: 'Mensual', ANNUAL: 'Anual', LIVE_SINGLE: 'Por Live', FREE: 'Gratis' } as any)[p] || p; }
  getPlanClass(p: string) { return ({ MONTHLY: 'badge-paid', ANNUAL: 'badge bg-yellow-500/20 text-yellow-400 border-yellow-500/30', LIVE_SINGLE: 'badge-live', FREE: 'badge-cancelled' } as any)[p] || 'badge-cancelled'; }
  getStatusLabel(s: string) { return ({ ACTIVE: 'Activo', EXPIRED: 'Vencido', GRACE_PERIOD: 'Período gracia', CANCELLED: 'Cancelado', PENDING_PAYMENT: 'Pago pendiente', SUSPENDED: 'Suspendido' } as any)[s || ''] || (s || '—'); }
}
