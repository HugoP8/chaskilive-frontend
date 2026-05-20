import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { NgFor } from '@angular/common';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NgFor],
  template: `
    <div class="flex h-dvh overflow-hidden bg-surface">
      <!-- Admin Sidebar -->
      <aside class="w-56 flex-shrink-0 bg-surface-50 border-r border-surface-100 flex flex-col">
        <!-- Logo -->
        <div class="p-4 border-b border-surface-100">
          <div class="flex items-center gap-2">
            <div class="w-7 h-7 rounded-lg bg-gradient-brand flex items-center justify-center">
              <span class="text-white font-black text-xs">C</span>
            </div>
            <div>
              <p class="text-xs font-black text-gradient">ChaskiLIVE</p>
              <p class="text-[10px] text-surface-400 font-semibold uppercase tracking-wider">Super Admin</p>
            </div>
          </div>
        </div>

        <!-- Nav -->
        <nav class="flex-1 p-3 space-y-0.5">
          <a *ngFor="let item of navItems"
            [routerLink]="item.route"
            routerLinkActive="active"
            class="nav-item text-sm"
          >
            <span>{{ item.icon }}</span>
            <span>{{ item.label }}</span>
          </a>

          <div class="pt-3 mt-3 border-t border-surface-100">
            <a routerLink="/" class="nav-item text-sm text-surface-500">
              <span>←</span>
              <span>Volver a la app</span>
            </a>
          </div>
        </nav>
      </aside>

      <!-- Content -->
      <div class="flex-1 overflow-y-auto">
        <div class="p-6 max-w-[1400px] mx-auto">
          <router-outlet />
        </div>
      </div>
    </div>
  `,
})
export class AdminShellComponent {
  navItems = [
    { icon: '📊', label: 'Dashboard', route: '/admin/dashboard' },
    { icon: '🏪', label: 'Tiendas', route: '/admin/stores' },
    { icon: '👥', label: 'Usuarios', route: '/admin/users' },
    { icon: '💳', label: 'Suscripciones', route: '/admin/subscriptions' },
    { icon: '🗑️', label: 'Retención datos', route: '/admin/data-retention' },
  ];
}
