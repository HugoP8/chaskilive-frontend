import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NgIf, NgFor } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink, NgIf, NgFor],
  template: `
    <div class="min-h-dvh flex flex-col md:flex-row">

      <!-- Left panel — branding (solo desktop) -->
      <div class="hidden md:flex flex-col justify-between w-[420px] flex-shrink-0 p-10 bg-surface-50 border-r border-surface-100">
        <div>
          <div class="flex items-center gap-3 mb-10">
            <div class="w-10 h-10 rounded-xl bg-gradient-brand flex items-center justify-center shadow-brand">
              <span class="text-white font-black text-lg">C</span>
            </div>
            <span class="text-2xl font-black text-gradient">ChaskiLIVE</span>
          </div>

          <h2 class="text-2xl font-black text-white leading-snug mb-4">
            El sistema operativo<br>para vendedores de<br>
            <span class="text-gradient">TikTok Live</span>
          </h2>
          <p class="text-surface-400 text-sm leading-relaxed">
            Vende en vivo, gestiona pedidos, controla tu inventario y crece tu negocio — todo en un solo lugar.
          </p>

          <div class="mt-8 space-y-3">
            <div *ngFor="let f of features" class="flex items-center gap-3">
              <span class="text-xl">{{ f.icon }}</span>
              <span class="text-sm text-surface-400">{{ f.text }}</span>
            </div>
          </div>
        </div>

        <div class="space-y-3">
          <a href="/manual.html" target="_blank"
            class="flex items-center gap-3 p-3 rounded-xl bg-surface-100 hover:bg-surface-200 transition-colors cursor-pointer">
            <span class="text-2xl">📖</span>
            <div>
              <p class="text-sm font-semibold text-white">Manual de uso</p>
              <p class="text-xs text-surface-400">Aprende a usar ChaskiLIVE</p>
            </div>
            <span class="ml-auto text-surface-400">→</span>
          </a>

          <a href="https://wa.me/59175455488?text=Hola%2C%20quiero%20saber%20m%C3%A1s%20sobre%20ChaskiLIVE"
            target="_blank"
            class="flex items-center gap-3 p-3 rounded-xl bg-green-500/10 border border-green-500/20 hover:bg-green-500/20 transition-colors cursor-pointer">
            <span class="text-2xl">📱</span>
            <div>
              <p class="text-sm font-semibold text-white">Contactar por WhatsApp</p>
              <p class="text-xs text-surface-400">75 455 488 — Soporte y planes</p>
            </div>
            <span class="ml-auto text-green-400">→</span>
          </a>
        </div>
      </div>

      <!-- Right panel — login form -->
      <div class="flex-1 flex items-center justify-center p-6 bg-surface">
        <div class="w-full max-w-sm">

          <!-- Mobile logo -->
          <div class="text-center mb-8 md:hidden">
            <div class="w-14 h-14 rounded-2xl bg-gradient-brand flex items-center justify-center mx-auto mb-3 shadow-brand-lg">
              <span class="text-white font-black text-2xl">C</span>
            </div>
            <h1 class="text-2xl font-black text-gradient">ChaskiLIVE</h1>
          </div>

          <h2 class="text-xl font-bold text-white mb-6">Iniciar sesión</h2>

          <!-- Error -->
          <div *ngIf="error()" class="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {{ error() }}
          </div>

          <form (ngSubmit)="onSubmit()" class="space-y-4">
            <div>
              <label class="label">Email o Celular</label>
              <input
                type="text"
                class="input"
                placeholder="tu@correo.com  ó  77113484"
                [(ngModel)]="email"
                name="email"
                required
                autocomplete="username"
              />
              <p class="text-xs text-surface-500 mt-1">Puedes usar tu email o número de celular</p>
            </div>

            <div>
              <label class="label">Contraseña</label>
              <input
                type="password"
                class="input"
                placeholder="••••••••"
                [(ngModel)]="password"
                name="password"
                required
                autocomplete="current-password"
              />
            </div>

            <button type="submit" class="btn-primary w-full py-3 text-base"
              [disabled]="loading() || !email || !password">
              <span *ngIf="loading()">Iniciando sesión...</span>
              <span *ngIf="!loading()">Entrar a ChaskiLIVE →</span>
            </button>
          </form>

          <div class="mt-6 space-y-3">
            <p class="text-center text-sm text-surface-400">
              ¿No tienes cuenta?
              <a routerLink="/auth/register" class="text-brand-400 hover:text-brand-300 font-semibold ml-1">
                Crear cuenta gratis
              </a>
            </p>

            <!-- Manual and WhatsApp links (mobile) -->
            <div class="md:hidden space-y-2">
              <a href="/manual.html" target="_blank"
                class="flex items-center justify-center gap-2 p-2.5 rounded-lg bg-surface-100 text-sm text-surface-400 hover:text-white transition-colors">
                📖 Ver manual de uso
              </a>
              <a href="https://wa.me/59175455488?text=Quiero%20info%20sobre%20ChaskiLIVE"
                target="_blank"
                class="flex items-center justify-center gap-2 p-2.5 rounded-lg bg-green-500/10 text-sm text-green-400 hover:text-green-300 transition-colors">
                📱 WhatsApp: 75 455 488
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  loading = signal(false);
  error = signal('');

  features = [
    { icon: '🔴', text: 'Vende en TikTok Live en segundos' },
    { icon: '📦', text: 'Control de inventario en tiempo real' },
    { icon: '🚚', text: 'Logística Kanban drag & drop' },
    { icon: '📊', text: 'Analytics y reportes de negocio' },
    { icon: '💳', text: 'Desde Bs 50 por live' },
  ];

  onSubmit() {
    if (!this.email || !this.password) return;
    this.loading.set(true);
    this.error.set('');

    this.authService.login(this.email, this.password).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err) => {
        this.error.set(err.error?.data?.message || err.error?.message || 'Credenciales incorrectas');
        this.loading.set(false);
      },
    });
  }
}
