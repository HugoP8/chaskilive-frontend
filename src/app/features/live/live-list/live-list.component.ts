import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgFor, NgIf, DatePipe, NgClass, DecimalPipe } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { Live } from '../../../core/models';

@Component({
  selector: 'app-live-list',
  standalone: true,
  imports: [RouterLink, NgFor, NgIf, DatePipe, NgClass, DecimalPipe],
  template: `
    <div class="space-y-6 animate-fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title">Lives</h1>
          <p class="text-surface-400 text-sm mt-0.5">Gestiona tus sesiones de venta</p>
        </div>
        <a routerLink="/live/new" class="btn-primary">
          + Nuevo Live
        </a>
      </div>

      <!-- Active live banner -->
      <div *ngFor="let live of activeLives()" class="glass-card p-4 border border-live/30 bg-live/5">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-3 h-3 rounded-full bg-live animate-pulse"></div>
            <div>
              <p class="font-bold text-white">{{ live.title }}</p>
              <p class="text-xs text-surface-400">{{ live.platform }} · {{ live.totalSales }} ventas</p>
            </div>
          </div>
          <a [routerLink]="['/live', live.id]" class="btn-live text-sm px-4 py-2">
            Entrar al Live →
          </a>
        </div>
      </div>

      <!-- All lives -->
      <div>
        <h3 class="section-title">Todos los lives</h3>

        <div *ngIf="loading()" class="space-y-2">
          <div *ngFor="let i of [1,2,3]" class="skeleton h-20 rounded-xl"></div>
        </div>

        <div *ngIf="!loading()" class="space-y-2">
          <a
            *ngFor="let live of lives()"
            [routerLink]="['/live', live.id]"
            class="glass-card-hover p-4 flex items-center gap-4 block"
          >
            <div class="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
              [ngClass]="{
                'bg-live/10': live.status === 'ACTIVE',
                'bg-surface-100': live.status !== 'ACTIVE'
              }"
            >
              {{ live.platform === 'TIKTOK' ? '🎵' : live.platform === 'FACEBOOK' ? '👥' : '📺' }}
            </div>

            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2">
                <span class="font-semibold text-white truncate">{{ live.title }}</span>
                <span class="badge"
                  [ngClass]="{
                    'badge-live': live.status === 'ACTIVE',
                    'badge bg-success/20 text-success border-success/30': live.status === 'ENDED',
                    'badge bg-surface-200/30 text-surface-400 border-surface-200/20': live.status === 'SCHEDULED'
                  }"
                >{{ getStatusLabel(live.status) }}</span>
              </div>
              <p class="text-xs text-surface-400 mt-0.5">
                {{ live.startedAt ? (live.startedAt | date:'dd/MM/yyyy HH:mm') : 'Sin iniciar' }}
                · {{ live.totalSales }} ventas · Bs {{ live.totalRevenue | number:'1.0-0' }}
              </p>
            </div>

            <span class="text-surface-400 text-sm">›</span>
          </a>

          <div *ngIf="lives().length === 0" class="text-center py-12 text-surface-400">
            <p class="text-4xl mb-3">🎥</p>
            <p class="font-semibold text-white mb-1">No hay lives aún</p>
            <p class="text-sm mb-4">Crea tu primer live para empezar a vender</p>
            <a routerLink="/live/new" class="btn-primary">Crear primer live</a>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class LiveListComponent implements OnInit {
  private apiService = inject(ApiService);

  lives = signal<Live[]>([]);
  loading = signal(true);
  activeLives = signal<Live[]>([]);

  ngOnInit() {
    this.apiService.getLives().subscribe({
      next: (lives) => {
        this.lives.set(lives);
        this.activeLives.set(lives.filter((l) => l.status === 'ACTIVE'));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  getStatusLabel(status: string): string {
    return { SCHEDULED: 'Programado', ACTIVE: 'EN VIVO', PAUSED: 'Pausado', ENDED: 'Terminado' }[status] || status;
  }
}
