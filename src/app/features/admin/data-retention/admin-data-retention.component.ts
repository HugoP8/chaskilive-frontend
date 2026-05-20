import { Component, OnInit, inject, signal } from '@angular/core';
import { NgFor, NgIf, NgClass, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminApiService } from '../../../core/services/admin-api.service';

@Component({
  selector: 'app-admin-data-retention',
  standalone: true,
  imports: [NgFor, NgIf, NgClass, DatePipe, RouterLink],
  template: `
    <div class="space-y-5 animate-fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title">Retención de datos</h1>
          <p class="text-surface-400 text-sm">Monitoreo de cuentas en riesgo</p>
        </div>
        <button (click)="load()" class="btn-secondary text-xs">↻ Actualizar</button>
      </div>

      <!-- Explanation -->
      <div class="glass-card p-4 bg-brand-500/5 border-brand-500/20">
        <h3 class="font-semibold text-brand-400 mb-2">📋 Política de retención</h3>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-3 text-sm">
          <div class="flex items-start gap-2">
            <span class="text-success text-lg">1.</span>
            <div><p class="font-semibold text-white">Activo</p><p class="text-surface-400 text-xs">Acceso completo con suscripción</p></div>
          </div>
          <div class="flex items-start gap-2">
            <span class="text-warning text-lg">2.</span>
            <div><p class="font-semibold text-white">Inactivo 3 meses</p><p class="text-surface-400 text-xs">Primer aviso por email</p></div>
          </div>
          <div class="flex items-start gap-2">
            <span class="text-error text-lg">3.</span>
            <div><p class="font-semibold text-white">+30 días sin renovar</p><p class="text-surface-400 text-xs">Aviso final — 7 días para salvar</p></div>
          </div>
          <div class="flex items-start gap-2">
            <span class="text-surface-400 text-lg">4.</span>
            <div><p class="font-semibold text-white">Eliminación</p><p class="text-surface-400 text-xs">Datos eliminados de forma permanente</p></div>
          </div>
        </div>
      </div>

      <!-- Summary cards -->
      <div *ngIf="data()" class="grid grid-cols-3 gap-3">
        <div class="stat-card border-l-4 border-warning">
          <div class="stat-value text-warning">{{ data()!.warned?.length }}</div>
          <div class="stat-label">1er aviso enviado</div>
        </div>
        <div class="stat-card border-l-4 border-error">
          <div class="stat-value text-error">{{ data()!.finalWarned?.length }}</div>
          <div class="stat-label">Aviso final enviado</div>
        </div>
        <div class="stat-card border-l-4 border-surface-300">
          <div class="stat-value">{{ data()!.scheduledDeletion?.length }}</div>
          <div class="stat-label">Prog. eliminación</div>
        </div>
      </div>

      <!-- First warning list -->
      <div *ngIf="data()?.warned?.length" class="glass-card p-4">
        <h3 class="section-title text-warning">⚠ Primer aviso enviado</h3>
        <div class="space-y-2">
          <div *ngFor="let store of data()!.warned" class="flex items-center gap-3 py-2 border-b border-surface-100/30 last:border-0">
            <div class="flex-1 min-w-0">
              <p class="font-semibold text-white text-sm truncate">{{ store.name }}</p>
              <p class="text-xs text-surface-400">
                Última actividad: {{ store.lastActivityAt ? (store.lastActivityAt | date:'dd/MM/yyyy') : 'Nunca' }}
                · Aviso enviado: {{ store.dataRetentionWarnedAt | date:'dd/MM/yyyy' }}
              </p>
            </div>
            <span class="badge text-[10px]" [ngClass]="getPlanClass(store.plan)">{{ getPlanLabel(store.plan) }}</span>
            <div class="flex gap-2">
              <a [routerLink]="['/admin/stores', store.id]" class="btn-ghost text-xs">Ver →</a>
              <button (click)="rescue(store.id)" class="btn-primary text-xs">Rescatar</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Final warning list -->
      <div *ngIf="data()?.finalWarned?.length" class="glass-card p-4">
        <h3 class="section-title text-error">🚨 Aviso final — próxima eliminación</h3>
        <div class="space-y-2">
          <div *ngFor="let store of data()!.finalWarned" class="flex items-center gap-3 py-2 border-b border-surface-100/30 last:border-0">
            <div class="flex-1 min-w-0">
              <p class="font-semibold text-white text-sm truncate">{{ store.name }}</p>
              <p class="text-xs text-error">Eliminación programada: {{ store.scheduledDeletionAt | date:'dd/MM/yyyy' }}</p>
            </div>
            <div class="flex gap-2">
              <a [routerLink]="['/admin/stores', store.id]" class="btn-ghost text-xs">Ver →</a>
              <button (click)="rescue(store.id)" class="btn-primary text-xs">🛡 Rescatar</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Scheduled deletion -->
      <div *ngIf="data()?.scheduledDeletion?.length" class="glass-card p-4 border border-error/30">
        <h3 class="section-title text-error">🔴 Programados para eliminación</h3>
        <div class="space-y-2">
          <div *ngFor="let store of data()!.scheduledDeletion" class="flex items-center gap-3 py-2 border-b border-surface-100/30 last:border-0">
            <div class="flex-1 min-w-0">
              <p class="font-semibold text-white text-sm truncate">{{ store.name }}</p>
              <p class="text-xs text-error font-bold">⚠ Se eliminará el {{ store.scheduledDeletionAt | date:'dd/MM/yyyy' }}</p>
            </div>
            <div class="flex gap-2">
              <a [routerLink]="['/admin/stores', store.id]" class="btn-ghost text-xs">Ver →</a>
              <button (click)="rescue(store.id)" class="btn-primary text-xs">🛡 Rescatar</button>
            </div>
          </div>
        </div>
      </div>

      <div *ngIf="data() && !data()!.warned?.length && !data()!.finalWarned?.length && !data()!.scheduledDeletion?.length"
        class="glass-card p-8 text-center text-surface-400"
      >
        <p class="text-3xl mb-2">✅</p>
        <p class="font-semibold text-white">No hay tiendas en riesgo</p>
        <p class="text-sm mt-1">Todas las cuentas están al día</p>
      </div>
    </div>
  `,
})
export class AdminDataRetentionComponent implements OnInit {
  private adminApi = inject(AdminApiService);
  data = signal<any>(null);
  loading = signal(true);

  ngOnInit() { this.load(); }

  load() {
    this.adminApi.getAtRiskStores().subscribe({
      next: (d) => { this.data.set(d); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  rescue(id: string) {
    this.adminApi.rescueStore(id).subscribe(() => this.load());
  }

  getPlanLabel(p: string) { return ({ MONTHLY: 'Mensual', ANNUAL: 'Anual', LIVE_SINGLE: 'Por Live', FREE: 'Gratis' } as any)[p] || p; }
  getPlanClass(p: string) { return ({ MONTHLY: 'badge-paid', ANNUAL: 'badge bg-yellow-500/20 text-yellow-400 border-yellow-500/30', LIVE_SINGLE: 'badge-live', FREE: 'badge-cancelled' } as any)[p] || 'badge-cancelled'; }
}
