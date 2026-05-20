import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';
import { environment } from '../../../environments/environment';

const API = `${environment.apiUrl}/v1`;

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule, NgIf, RouterLink],
  template: `
    <div class="max-w-2xl mx-auto space-y-5 animate-fade-in">

      <div class="page-header">
        <h1 class="page-title">Mi Perfil y Tienda</h1>
      </div>

      <!-- Success/Error messages -->
      <div *ngIf="successMsg()" class="p-3 rounded-lg bg-success/10 border border-success/20 text-success text-sm">
        ✓ {{ successMsg() }}
      </div>
      <div *ngIf="errorMsg()" class="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
        {{ errorMsg() }}
      </div>

      <!-- Profile card -->
      <div class="glass-card p-5">
        <h3 class="section-title">Información personal</h3>

        <div class="flex items-start gap-5">
          <!-- Avatar -->
          <div class="flex flex-col items-center gap-2 flex-shrink-0">
            <div class="w-20 h-20 rounded-2xl bg-gradient-brand flex items-center justify-center text-white font-black text-3xl">
              {{ initials }}
            </div>
            <p class="text-xs text-surface-500">Foto de perfil<br>(próximamente)</p>
          </div>

          <!-- Fields -->
          <div class="flex-1 space-y-4">
            <div>
              <label class="label">Nombre completo</label>
              <input type="text" class="input" [(ngModel)]="profileForm.name" placeholder="Tu nombre" />
            </div>
            <div>
              <label class="label">Email</label>
              <input type="email" class="input opacity-60 cursor-not-allowed" [value]="currentUser()?.email || ''" readonly />
              <p class="text-xs text-surface-500 mt-1">El email no se puede cambiar</p>
            </div>
            <div>
              <label class="label">Celular (para login)</label>
              <input type="tel" class="input" [(ngModel)]="profileForm.phone" placeholder="Ej: 77113484" />
            </div>
          </div>
        </div>

        <div class="flex justify-end mt-4">
          <button (click)="saveProfile()" class="btn-primary" [disabled]="savingProfile()">
            <span *ngIf="!savingProfile()">Guardar perfil</span>
            <span *ngIf="savingProfile()">Guardando...</span>
          </button>
        </div>
      </div>

      <!-- Store card -->
      <div class="glass-card p-5">
        <h3 class="section-title">Información de tu tienda</h3>

        <div class="space-y-4">
          <div>
            <label class="label">Nombre de la tienda *</label>
            <input type="text" class="input" [(ngModel)]="storeForm.name" placeholder="Nombre de tu tienda" />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="label">Moneda</label>
              <select class="input" [(ngModel)]="storeForm.currency">
                <option value="BOB">BOB — Boliviano</option>
                <option value="USD">USD — Dólar</option>
                <option value="PEN">PEN — Sol peruano</option>
                <option value="COP">COP — Peso colombiano</option>
              </select>
            </div>
            <div>
              <label class="label">Zona horaria</label>
              <select class="input" [(ngModel)]="storeForm.timezone">
                <option value="America/La_Paz">Bolivia (La Paz)</option>
                <option value="America/Lima">Perú (Lima)</option>
                <option value="America/Bogota">Colombia (Bogotá)</option>
                <option value="America/Argentina/Buenos_Aires">Argentina</option>
                <option value="America/Santiago">Chile</option>
              </select>
            </div>
          </div>

          <!-- Store logo placeholder -->
          <div class="flex items-center gap-4">
            <div class="w-16 h-16 rounded-xl border-2 border-dashed border-surface-200 flex items-center justify-center text-2xl cursor-pointer hover:border-brand-500 transition-colors">
              🏪
            </div>
            <div>
              <p class="text-sm font-semibold text-white">Logo de la tienda</p>
              <p class="text-xs text-surface-400 mt-0.5">PNG o JPG · Máx 2MB</p>
              <button class="btn-ghost text-xs mt-1 opacity-50 cursor-not-allowed" disabled>
                Subir logo (próximamente)
              </button>
            </div>
          </div>
        </div>

        <div class="flex justify-end mt-4">
          <button (click)="saveStore()" class="btn-primary" [disabled]="savingStore()">
            <span *ngIf="!savingStore()">Guardar tienda</span>
            <span *ngIf="savingStore()">Guardando...</span>
          </button>
        </div>
      </div>

      <!-- Change password -->
      <div class="glass-card p-5">
        <h3 class="section-title">Cambiar contraseña</h3>

        <div class="space-y-3">
          <div>
            <label class="label">Nueva contraseña</label>
            <input type="password" class="input" [(ngModel)]="passwordForm.newPassword" placeholder="Mínimo 6 caracteres" />
          </div>
          <div>
            <label class="label">Confirmar contraseña</label>
            <input type="password" class="input" [(ngModel)]="passwordForm.confirm" placeholder="Repite la contraseña" />
          </div>
        </div>

        <div class="flex justify-end mt-4">
          <button (click)="changePassword()" class="btn-secondary"
            [disabled]="savingPassword() || !passwordForm.newPassword || passwordForm.newPassword !== passwordForm.confirm">
            <span *ngIf="!savingPassword()">Cambiar contraseña</span>
            <span *ngIf="savingPassword()">Cambiando...</span>
          </button>
        </div>
      </div>

      <!-- Subscription info -->
      <div class="glass-card p-4 bg-brand-500/5 border-brand-500/20">
        <div class="flex items-center justify-between">
          <div>
            <p class="font-semibold text-white">Suscripción actual: <span class="text-brand-400">{{ plan }}</span></p>
            <p class="text-xs text-surface-400 mt-0.5">Gestiona tu plan y pagos</p>
          </div>
          <a routerLink="/subscription/my-plan" class="btn-primary text-sm">Ver mi plan</a>
        </div>
      </div>

    </div>
  `,
})
export class ProfileComponent implements OnInit {
  private authService = inject(AuthService);
  private http = inject(HttpClient);

  currentUser = this.authService.currentUser;

  successMsg = signal('');
  errorMsg = signal('');
  savingProfile = signal(false);
  savingStore = signal(false);
  savingPassword = signal(false);

  profileForm = { name: '', phone: '' };
  storeForm = { name: '', currency: 'BOB', timezone: 'America/La_Paz' };
  passwordForm = { newPassword: '', confirm: '' };

  get initials() {
    return (this.currentUser()?.name || 'U').split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  }
  get plan() { return this.currentUser()?.store?.plan || 'FREE'; }

  ngOnInit() {
    const user = this.currentUser();
    if (user) {
      this.profileForm.name = user.name;
      if (user.phone) this.profileForm.phone = user.phone;
      if (user.store) {
        this.storeForm.name = user.store.name;
        this.storeForm.currency = user.store.currency || 'BOB';
        this.storeForm.timezone = user.store.timezone || 'America/La_Paz';
      }
    }
    // Load fresh profile from API
    this.authService.getProfile().subscribe({
      next: (res) => {
        const user = res.data;
        this.profileForm.name = user.name;
        if (user.phone) this.profileForm.phone = user.phone;
        if (user.store) {
          this.storeForm.name = user.store.name;
          this.storeForm.currency = user.store.currency || 'BOB';
          this.storeForm.timezone = user.store.timezone || 'America/La_Paz';
        }
      },
    });
  }

  saveProfile() {
    if (!this.profileForm.name.trim()) return;
    this.savingProfile.set(true);
    this.clearMessages();

    this.http.patch<any>(`${API}/users/me`, {
      name: this.profileForm.name,
      phone: this.profileForm.phone || undefined,
    }).subscribe({
      next: () => {
        this.successMsg.set('Perfil actualizado correctamente');
        this.authService.getProfile().subscribe();
        this.savingProfile.set(false);
      },
      error: (e) => {
        this.errorMsg.set(e.error?.message || 'Error al guardar');
        this.savingProfile.set(false);
      },
    });
  }

  saveStore() {
    if (!this.storeForm.name.trim()) return;
    this.savingStore.set(true);
    this.clearMessages();

    this.http.patch<any>(`${API}/users/store`, this.storeForm).subscribe({
      next: () => {
        this.successMsg.set('Tienda actualizada correctamente');
        this.authService.getProfile().subscribe();
        this.savingStore.set(false);
      },
      error: (e) => {
        this.errorMsg.set(e.error?.message || 'Error al guardar');
        this.savingStore.set(false);
      },
    });
  }

  changePassword() {
    if (this.passwordForm.newPassword !== this.passwordForm.confirm) {
      this.errorMsg.set('Las contraseñas no coinciden');
      return;
    }
    this.savingPassword.set(true);
    this.clearMessages();

    this.http.patch<any>(`${API}/users/me/password`, {
      newPassword: this.passwordForm.newPassword,
    }).subscribe({
      next: () => {
        this.successMsg.set('Contraseña cambiada correctamente');
        this.passwordForm = { newPassword: '', confirm: '' };
        this.savingPassword.set(false);
      },
      error: (e) => {
        this.errorMsg.set(e.error?.message || 'Error al cambiar contraseña');
        this.savingPassword.set(false);
      },
    });
  }

  private clearMessages() {
    this.successMsg.set('');
    this.errorMsg.set('');
  }
}
