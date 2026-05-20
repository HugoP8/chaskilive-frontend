import { Component, OnInit, inject, signal } from '@angular/core';
import { NgFor, NgIf, NgClass, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminApiService } from '../../../core/services/admin-api.service';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [NgFor, NgIf, NgClass, DatePipe, FormsModule],
  template: `
    <div class="space-y-4 animate-fade-in">
      <div class="page-header">
        <h1 class="page-title">Usuarios</h1>
      </div>

      <input type="search" class="input" placeholder="Buscar usuario..." [(ngModel)]="search" (input)="onSearch()" />

      <div class="glass-card overflow-hidden">
        <table class="w-full">
          <thead>
            <tr class="border-b border-surface-100">
              <th class="px-4 py-3 text-left text-xs font-semibold text-surface-400 uppercase">Usuario</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-surface-400 uppercase">Rol</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-surface-400 uppercase">Tienda</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-surface-400 uppercase">Último acceso</th>
              <th class="px-4 py-3 text-left text-xs font-semibold text-surface-400 uppercase">Estado</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-100/40">
            <tr *ngFor="let user of users()" class="hover:bg-surface-100/20 transition-colors">
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <div class="w-8 h-8 rounded-full bg-gradient-brand flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                    {{ user.name[0].toUpperCase() }}
                  </div>
                  <div>
                    <p class="font-semibold text-white text-sm">{{ user.name }}</p>
                    <p class="text-xs text-surface-400">{{ user.email }}</p>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3">
                <span class="badge text-[10px]" [ngClass]="getRoleClass(user.role)">{{ user.role }}</span>
              </td>
              <td class="px-4 py-3 text-sm text-white">{{ user.store?.name || '—' }}</td>
              <td class="px-4 py-3 text-xs text-surface-400">{{ user.lastLoginAt ? (user.lastLoginAt | date:'dd/MM/yyyy HH:mm') : 'Nunca' }}</td>
              <td class="px-4 py-3">
                <span class="badge text-[10px]" [ngClass]="user.isActive ? 'badge-paid' : 'badge-cancelled'">
                  {{ user.isActive ? 'Activo' : 'Inactivo' }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
        <div *ngIf="loading()" class="p-4 space-y-2">
          <div *ngFor="let i of [1,2,3]" class="skeleton h-12 rounded"></div>
        </div>
      </div>
    </div>
  `,
})
export class AdminUsersComponent implements OnInit {
  private adminApi = inject(AdminApiService);
  users = signal<any[]>([]);
  loading = signal(true);
  search = '';
  private _timer: any;

  ngOnInit() { this.load(); }
  load() {
    this.loading.set(true);
    this.adminApi.getUsers({ page: 1, limit: 50, search: this.search }).subscribe({
      next: (d) => { this.users.set(d.users); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
  onSearch() { clearTimeout(this._timer); this._timer = setTimeout(() => this.load(), 350); }
  getRoleClass(r: string) { return ({ ADMIN: 'badge-paid', OPERATOR: 'badge-pending', VIEWER: 'badge-cancelled' } as any)[r] || 'badge-cancelled'; }
}
