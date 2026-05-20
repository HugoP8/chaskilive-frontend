import { Component, OnInit, inject, signal } from '@angular/core';
import { NgFor, NgIf, NgClass, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AdminApiService } from '../../../core/services/admin-api.service';

@Component({
  selector: 'app-admin-stores',
  standalone: true,
  imports: [NgFor, NgIf, NgClass, DatePipe, RouterLink, FormsModule],
  template: `
    <div class="space-y-4 animate-fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title">Tiendas</h1>
          <p class="text-surface-400 text-sm">{{ total() }} tiendas registradas</p>
        </div>
      </div>

      <!-- Filters -->
      <div class="flex gap-3">
        <input type="search" class="input flex-1" placeholder="Buscar tienda..." [(ngModel)]="search" (input)="onSearch()" />
        <select class="input w-40" [(ngModel)]="planFilter" (change)="load()">
          <option value="">Todos los planes</option>
          <option value="FREE">Gratuito</option>
          <option value="MONTHLY">Mensual</option>
          <option value="ANNUAL">Anual</option>
          <option value="LIVE_SINGLE">Por Live</option>
        </select>
      </div>

      <!-- Table -->
      <div class="glass-card overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b border-surface-100">
                <th class="px-4 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">Tienda</th>
                <th class="px-4 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">Plan</th>
                <th class="px-4 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">Orders</th>
                <th class="px-4 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">Lives</th>
                <th class="px-4 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">Clientes</th>
                <th class="px-4 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">Creada</th>
                <th class="px-4 py-3 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-surface-100/40">
              <tr *ngFor="let store of stores()" class="hover:bg-surface-100/20 transition-colors">
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2">
                    <div class="w-8 h-8 rounded-lg bg-gradient-brand flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                      {{ store.name[0].toUpperCase() }}
                    </div>
                    <div>
                      <p class="font-semibold text-white text-sm">{{ store.name }}</p>
                      <p class="text-xs text-surface-400 font-mono">{{ store.id.slice(0, 12) }}...</p>
                    </div>
                  </div>
                </td>
                <td class="px-4 py-3">
                  <span class="badge text-[10px]" [ngClass]="getPlanClass(store.plan)">
                    {{ getPlanLabel(store.plan) }}
                  </span>
                </td>
                <td class="px-4 py-3 text-sm text-white font-semibold">{{ store._count?.orders || 0 }}</td>
                <td class="px-4 py-3 text-sm text-white">{{ store._count?.lives || 0 }}</td>
                <td class="px-4 py-3 text-sm text-white">{{ store._count?.customers || 0 }}</td>
                <td class="px-4 py-3 text-xs text-surface-400">{{ store.createdAt | date:'dd/MM/yyyy' }}</td>
                <td class="px-4 py-3">
                  <a [routerLink]="['/admin/stores', store.id]" class="btn-ghost text-xs py-1 px-2">
                    Ver →
                  </a>
                </td>
              </tr>
              <tr *ngIf="stores().length === 0 && !loading()">
                <td colspan="7" class="px-4 py-8 text-center text-surface-400">Sin tiendas</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div *ngIf="loading()" class="p-4 space-y-2">
          <div *ngFor="let i of [1,2,3,4,5]" class="skeleton h-12 rounded"></div>
        </div>
      </div>
    </div>
  `,
})
export class AdminStoresComponent implements OnInit {
  private adminApi = inject(AdminApiService);

  stores = signal<any[]>([]);
  total = signal(0);
  loading = signal(true);
  search = '';
  planFilter = '';
  private _timer: any;

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    const params: any = { page: 1, limit: 50 };
    if (this.search) params.search = this.search;
    if (this.planFilter) params.plan = this.planFilter;

    this.adminApi.getStores(params).subscribe({
      next: (d) => { this.stores.set(d.stores); this.total.set(d.total); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  onSearch() {
    clearTimeout(this._timer);
    this._timer = setTimeout(() => this.load(), 350);
  }

  getPlanLabel(p: string) { return ({ MONTHLY: 'Mensual', ANNUAL: 'Anual', LIVE_SINGLE: 'Por Live', FREE: 'Gratis' } as any)[p] || p; }
  getPlanClass(p: string) { return ({ MONTHLY: 'badge-paid', ANNUAL: 'badge bg-yellow-500/20 text-yellow-400 border-yellow-500/30', LIVE_SINGLE: 'badge-live', FREE: 'badge-cancelled' } as any)[p] || 'badge-cancelled'; }
}
