import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgIf, NgFor, NgClass } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-live-create',
  standalone: true,
  imports: [FormsModule, RouterLink, NgIf, NgFor, NgClass],
  template: `
    <div class="max-w-lg mx-auto animate-fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title">Nuevo Live</h1>
          <p class="text-surface-400 text-sm">Configura tu sesión de ventas</p>
        </div>
        <a routerLink="/live" class="btn-ghost">← Volver</a>
      </div>

      <div class="glass-card p-6">
        <div *ngIf="error()" class="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {{ error() }}
        </div>

        <form (ngSubmit)="onCreate()" class="space-y-5">
          <div>
            <label class="label">Título del Live *</label>
            <input
              type="text"
              class="input"
              placeholder="Ej: Poleras Importadas Mayo 2025"
              [(ngModel)]="title"
              name="title"
              required
            />
          </div>

          <div>
            <label class="label">Plataforma</label>
            <div class="grid grid-cols-3 gap-2">
              <button
                *ngFor="let p of platforms"
                type="button"
                (click)="platform = p.value"
                [ngClass]="platform === p.value ? 'glass-card p-3 text-center cursor-pointer transition-all border border-brand-500 bg-brand-500/10' : 'glass-card p-3 text-center cursor-pointer transition-all'"
              >
                <div class="text-2xl">{{ p.icon }}</div>
                <div class="text-xs mt-1 font-medium" [class.text-brand-400]="platform === p.value" [class.text-surface-400]="platform !== p.value">{{ p.label }}</div>
              </button>
            </div>
          </div>

          <div>
            <label class="label">Palabra clave de venta</label>
            <input
              type="text"
              class="input"
              placeholder="Ej: CHASKILIVE, COMPRO, QUIERO"
              [(ngModel)]="keyword"
              name="keyword"
            />
            <p class="text-xs text-surface-500 mt-1">Los clientes escribirán esta palabra para comprar</p>
          </div>

          <div class="pt-2 flex gap-3">
            <a routerLink="/live" class="btn-secondary flex-1">Cancelar</a>
            <button type="submit" class="btn-primary flex-1" [disabled]="!title || loading()">
              <span *ngIf="loading()">Creando...</span>
              <span *ngIf="!loading()">✓ Crear Live</span>
            </button>
          </div>
        </form>
      </div>

      <div class="glass-card p-4 mt-4 bg-brand-500/5 border-brand-500/20">
        <p class="text-sm font-semibold text-brand-400 mb-2">💡 Tip</p>
        <p class="text-sm text-surface-400">Después de crear el live, podrás agregar productos y comenzar a vender. El sistema generará pedidos automáticamente cuando presiones "VENDIDO".</p>
      </div>
    </div>
  `,
})
export class LiveCreateComponent {
  private apiService = inject(ApiService);
  private router = inject(Router);

  title = '';
  platform = 'TIKTOK';
  keyword = 'CHASKILIVE';
  loading = signal(false);
  error = signal('');

  platforms = [
    { value: 'TIKTOK', label: 'TikTok', icon: '🎵' },
    { value: 'FACEBOOK', label: 'Facebook', icon: '👥' },
    { value: 'INSTAGRAM', label: 'Instagram', icon: '📸' },
  ];

  onCreate() {
    if (!this.title) return;
    this.loading.set(true);
    this.error.set('');

    this.apiService.createLive({ title: this.title, platform: this.platform, keyword: this.keyword }).subscribe({
      next: (live) => this.router.navigate(['/live', live.id]),
      error: (err) => {
        this.error.set(err.error?.message || 'Error al crear el live');
        this.loading.set(false);
      },
    });
  }
}
