import { Component, Input, OnInit, inject, signal, HostListener } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { NgIf, NgFor, NgClass, DatePipe } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { ApiService } from '../../core/services/api.service';
import { Notification } from '../../core/models';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, NgIf, NgFor, NgClass, DatePipe],
  template: `
    <header class="h-14 flex items-center justify-between px-4 md:px-6 border-b border-surface-100 bg-surface-50/80 backdrop-blur-sm flex-shrink-0 relative z-30">

      <!-- Store name + plan -->
      <div class="flex items-center gap-3">
        <h2 class="font-semibold text-white text-sm hidden md:block truncate max-w-[180px]">
          {{ storeName }}
        </h2>
        <img src="assets/logo.png" alt="ChaskiLIVE" class="w-6 h-6 rounded object-cover hidden md:block" />
        <span class="badge text-[10px]" [class]="getPlanBadgeClass()">{{ plan }}</span>
      </div>

      <!-- Actions -->
      <div class="flex items-center gap-1.5">

        <!-- Quick Live Button -->
        <a routerLink="/live"
          class="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-live/10 border border-live/20 text-live text-xs font-semibold hover:bg-live/20 transition-colors">
          <span class="w-2 h-2 rounded-full bg-live animate-pulse flex-shrink-0"></span>
          Iniciar Live
        </a>

        <!-- Manual -->
        <a routerLink="/manual"
          class="hidden md:flex btn-ghost text-xs px-2.5 py-1.5 gap-1.5 items-center">
          <span>📖</span>
          <span>Manual</span>
        </a>

        <!-- Notifications -->
        <div class="relative">
          <button class="relative btn-ghost w-9 h-9 p-0 rounded-lg flex items-center justify-center"
            (click)="toggleNotifications()">
            <span class="text-lg">🔔</span>
            <span *ngIf="unreadCount() > 0"
              class="absolute -top-0.5 -right-0.5 w-4 h-4 bg-live rounded-full text-[9px] font-black text-white flex items-center justify-center">
              {{ unreadCount() > 9 ? '9+' : unreadCount() }}
            </span>
          </button>

          <!-- Notification panel -->
          <div *ngIf="notifOpen()"
            class="absolute right-0 top-12 w-80 glass-card shadow-glass z-50 overflow-hidden animate-slide-down">
            <div class="flex items-center justify-between px-4 py-3 border-b border-surface-100">
              <span class="font-semibold text-white text-sm">Notificaciones</span>
              <button (click)="markAllRead()" class="text-xs text-brand-400 hover:text-brand-300">
                Marcar todo leído
              </button>
            </div>

            <div class="max-h-80 overflow-y-auto divide-y divide-surface-100/40">
              <div *ngFor="let n of notifications()"
                class="flex gap-3 px-4 py-3 hover:bg-surface-100/30 transition-colors cursor-pointer"
                [ngClass]="!n.isRead ? 'bg-brand-500/5' : ''"
                (click)="markRead(n)">
                <span class="text-xl flex-shrink-0 mt-0.5">{{ getNotifIcon(n.type) }}</span>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-semibold text-white truncate">{{ n.title }}</p>
                  <p class="text-xs text-surface-400 leading-relaxed">{{ n.message }}</p>
                  <p class="text-xs text-surface-500 mt-0.5">{{ n.createdAt | date:'dd/MM HH:mm' }}</p>
                </div>
                <div *ngIf="!n.isRead" class="w-2 h-2 rounded-full bg-brand-500 mt-2 flex-shrink-0"></div>
              </div>

              <div *ngIf="notifications().length === 0" class="px-4 py-8 text-center text-surface-400">
                <p class="text-3xl mb-2">🔔</p>
                <p class="text-sm">Sin notificaciones nuevas</p>
              </div>
            </div>
          </div>
        </div>

        <!-- User menu -->
        <div class="relative">
          <button
            class="flex items-center gap-2 pl-1 pr-2 py-1 rounded-lg hover:bg-surface-100 transition-colors"
            (click)="toggleUserMenu()">
            <div class="w-7 h-7 rounded-full bg-gradient-brand flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
              {{ initials }}
            </div>
            <span class="hidden md:block text-sm text-white font-medium max-w-[100px] truncate">{{ userName }}</span>
            <span class="text-surface-400 text-xs">▾</span>
          </button>

          <!-- User dropdown -->
          <div *ngIf="userMenuOpen()"
            class="absolute right-0 top-12 w-56 glass-card shadow-glass z-50 overflow-hidden animate-slide-down">

            <!-- User info -->
            <div class="px-4 py-3 border-b border-surface-100">
              <p class="font-semibold text-white text-sm">{{ userName }}</p>
              <p class="text-xs text-surface-400">{{ userEmail }}</p>
              <p class="text-xs text-brand-400 mt-0.5">{{ roleLabel }}</p>
            </div>

            <!-- Menu items -->
            <div class="py-1">
              <a routerLink="/profile" (click)="userMenuOpen.set(false)"
                class="flex items-center gap-3 px-4 py-2.5 text-sm text-surface-400 hover:text-white hover:bg-surface-100/60 transition-colors">
                <span>👤</span> Mi perfil y tienda
              </a>
              <a routerLink="/subscription/my-plan" (click)="userMenuOpen.set(false)"
                class="flex items-center gap-3 px-4 py-2.5 text-sm text-surface-400 hover:text-white hover:bg-surface-100/60 transition-colors">
                <span>💳</span> Mi suscripción
              </a>
              <a routerLink="/manual" (click)="userMenuOpen.set(false)"
                class="flex items-center gap-3 px-4 py-2.5 text-sm text-surface-400 hover:text-white hover:bg-surface-100/60 transition-colors">
                <span>📖</span> Manual de uso
              </a>
              <div class="border-t border-surface-100/40 my-1"></div>
              <button (click)="logout()"
                class="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors text-left">
                <span>🚪</span> Cerrar sesión
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  `,
})
export class HeaderComponent implements OnInit {
  @Input() sidebarCollapsed = false;

  private authService = inject(AuthService);
  private apiService = inject(ApiService);
  private router = inject(Router);

  notifOpen = signal(false);
  userMenuOpen = signal(false);
  notifications = signal<Notification[]>([]);
  unreadCount = signal(0);

  ngOnInit() {
    this.loadNotifications();
  }

  loadNotifications() {
    this.apiService.getNotifications().subscribe({
      next: (notifs) => {
        this.notifications.set(notifs);
        this.unreadCount.set(notifs.filter((n) => !n.isRead).length);
      },
      error: () => {},
    });
  }

  toggleNotifications() {
    this.notifOpen.update((v) => !v);
    this.userMenuOpen.set(false);
    if (this.notifOpen()) this.loadNotifications();
  }

  toggleUserMenu() {
    this.userMenuOpen.update((v) => !v);
    this.notifOpen.set(false);
  }

  markRead(notif: Notification) {
    if (notif.isRead) return;
    this.notifications.update((ns) => ns.map((n) => n.id === notif.id ? { ...n, isRead: true } : n));
    this.unreadCount.update((c) => Math.max(0, c - 1));
  }

  markAllRead() {
    this.notifications.update((ns) => ns.map((n) => ({ ...n, isRead: true })));
    this.unreadCount.set(0);
  }

  logout() {
    this.userMenuOpen.set(false);
    this.authService.logout();
  }

  @HostListener('document:click', ['$event'])
  onDocClick(e: MouseEvent) {
    const target = e.target as HTMLElement;
    if (!target.closest('app-header')) {
      this.notifOpen.set(false);
      this.userMenuOpen.set(false);
    }
  }

  getNotifIcon(type: string): string {
    const icons: Record<string, string> = {
      PAYMENT_RECEIVED: '💰', PAYMENT_PENDING: '⏳', PAYMENT_TIMEOUT: '⏰',
      STOCK_LOW: '📦', LIVE_STARTED: '🔴', LIVE_ENDED: '📺',
      ORDER_DELAYED: '🚨', SUBSCRIPTION_EXPIRING: '⚠️', SUBSCRIPTION_EXPIRED: '❌',
      DATA_RETENTION_WARNING: '🗑️', ORDER_READY: '✅', SYSTEM: '🔔',
    };
    return icons[type] || '🔔';
  }

  getPlanBadgeClass(): string {
    const plan = this.plan;
    if (plan === 'MONTHLY') return 'badge bg-green-500/20 text-green-400 border border-green-500/30';
    if (plan === 'ANNUAL') return 'badge bg-yellow-500/20 text-yellow-400 border border-yellow-500/30';
    if (plan === 'LIVE_SINGLE') return 'badge bg-red-500/20 text-red-400 border border-red-500/30';
    return 'badge bg-surface-100 text-surface-400';
  }

  get storeName() { return this.authService.currentUser()?.store?.name || 'Mi Tienda'; }
  get plan() { return this.authService.currentUser()?.store?.plan || 'FREE'; }
  get userName() { return this.authService.currentUser()?.name || 'Usuario'; }
  get userEmail() { return this.authService.currentUser()?.email || ''; }
  get initials() { return (this.authService.currentUser()?.name || 'U').split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2); }
  get roleLabel() { return ({ SUPER_ADMIN: 'Super Admin', ADMIN: 'Administrador', OPERATOR: 'Operador', VIEWER: 'Visualizador' } as any)[this.authService.currentUser()?.role || ''] || ''; }
}
