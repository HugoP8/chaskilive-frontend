import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

interface NavItem {
  icon: string;
  label: string;
  route: string;
  badge?: string;
  badgeType?: 'live' | 'count';
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NgClass, NgFor, NgIf],
  template: `
    <aside
      class="flex flex-col h-full bg-surface-50 border-r border-surface-100 transition-all duration-300 z-40"
      [ngClass]="collapsed ? 'w-16' : 'w-60'"
    >
      <!-- Logo -->
      <div class="flex items-center gap-3 px-4 py-5 border-b border-surface-100">
        <div class="w-8 h-8 rounded-lg bg-gradient-brand flex items-center justify-center flex-shrink-0">
          <span class="text-white font-black text-sm">C</span>
        </div>
        <span *ngIf="!collapsed" class="text-gradient font-black text-lg tracking-tight">
          ChaskiLIVE
        </span>
      </div>

      <!-- Nav items -->
      <nav class="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto no-scrollbar">
        <a
          *ngFor="let item of navItems"
          [routerLink]="item.route"
          routerLinkActive="active"
          class="nav-item group"
          [ngClass]="collapsed ? 'justify-center px-2' : ''"
          [title]="collapsed ? item.label : ''"
        >
          <span class="text-xl flex-shrink-0">{{ item.icon }}</span>
          <span *ngIf="!collapsed" class="flex-1 truncate">{{ item.label }}</span>
          <span
            *ngIf="!collapsed && item.badge === 'LIVE'"
            class="badge-live text-[10px] px-1.5 py-0.5"
          >LIVE</span>
        </a>
      </nav>

      <!-- Admin link -->
      <div *ngIf="isSuperAdmin" class="px-2 py-2 border-t border-surface-100/40">
        <a routerLink="/admin" class="nav-item text-xs bg-brand-500/10 border border-brand-500/20 text-brand-400"
          [ngClass]="collapsed ? 'justify-center px-2' : ''">
          <span>⚙</span>
          <span *ngIf="!collapsed">Panel Admin</span>
        </a>
      </div>

      <!-- User section -->
      <div class="border-t border-surface-100 p-3">
        <div class="flex items-center gap-3" [ngClass]="collapsed ? 'justify-center' : ''">
          <div class="w-8 h-8 rounded-full bg-gradient-brand flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
            {{ userInitials }}
          </div>
          <div *ngIf="!collapsed" class="flex-1 min-w-0">
            <p class="text-sm font-semibold text-white truncate">{{ userName }}</p>
            <p class="text-xs text-surface-400 truncate">{{ userRole }}</p>
          </div>
          <button
            *ngIf="!collapsed"
            (click)="logout()"
            class="btn-ghost p-1.5 text-xs"
            title="Cerrar sesión"
          >
            🚪
          </button>
        </div>
      </div>

      <!-- Collapse toggle -->
      <button
        (click)="toggleCollapse.emit()"
        class="absolute -right-3 top-20 w-6 h-6 rounded-full bg-surface-100 border border-surface-200 flex items-center justify-center text-xs text-surface-400 hover:text-white transition-colors"
      >
        {{ collapsed ? '›' : '‹' }}
      </button>
    </aside>
  `,
})
export class SidebarComponent {
  @Input() collapsed = false;
  @Output() toggleCollapse = new EventEmitter<void>();

  private authService = inject(AuthService);

  navItems: NavItem[] = [
    { icon: '🏠', label: 'Dashboard', route: '/dashboard' },
    { icon: '🔴', label: 'Live', route: '/live', badge: 'LIVE' },
    { icon: '🛒', label: 'Ventas', route: '/sales' },
    { icon: '📦', label: 'Inventario', route: '/inventory' },
    { icon: '🚚', label: 'Logística', route: '/logistics' },
    { icon: '👥', label: 'Clientes', route: '/customers' },
    { icon: '📊', label: 'Analytics', route: '/analytics' },
    { icon: '💳', label: 'Mi Plan', route: '/subscription/my-plan' },
    { icon: '📖', label: 'Manual', route: '/manual' },
  ];

  get isSuperAdmin(): boolean {
    return this.authService.currentUser()?.role === 'SUPER_ADMIN';
  }

  get userName(): string {
    return this.authService.currentUser()?.name || 'Usuario';
  }

  get userInitials(): string {
    return (this.authService.currentUser()?.name || 'U')
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  get userRole(): string {
    const roles: Record<string, string> = {
      SUPER_ADMIN: 'Super Admin',
      ADMIN: 'Admin',
      OPERATOR: 'Operador',
      VIEWER: 'Visualizador',
    };
    return roles[this.authService.currentUser()?.role || ''] || '';
  }

  logout() {
    this.authService.logout();
  }
}
