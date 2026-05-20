import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { NgIf } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink, NgIf],
  template: `
    <div class="min-h-dvh flex items-center justify-center p-4 bg-surface">
      <div class="w-full max-w-sm">

        <div class="text-center mb-8">
          <div class="w-16 h-16 rounded-2xl bg-gradient-brand flex items-center justify-center mx-auto mb-4 shadow-brand-lg">
            <span class="text-white font-black text-2xl">C</span>
          </div>
          <h1 class="text-3xl font-black text-gradient">ChaskiLIVE</h1>
          <p class="text-surface-400 text-sm mt-1">Crea tu cuenta y empieza a vender</p>
        </div>

        <div class="glass-card p-6">
          <h2 class="text-lg font-bold text-white mb-6">Crear cuenta</h2>

          <div *ngIf="error()" class="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {{ error() }}
          </div>

          <form (ngSubmit)="onSubmit()" class="space-y-4">
            <div>
              <label class="label">Nombre</label>
              <input type="text" class="input" placeholder="Tu nombre" [(ngModel)]="name" name="name" required />
            </div>
            <div>
              <label class="label">Nombre de tu tienda</label>
              <input type="text" class="input" placeholder="Tienda Ropa Bolivia" [(ngModel)]="storeName" name="storeName" />
            </div>
            <div>
              <label class="label">Email</label>
              <input type="email" class="input" placeholder="tu@correo.com" [(ngModel)]="email" name="email" required />
            </div>
            <div>
              <label class="label">Contraseña</label>
              <input type="password" class="input" placeholder="Mínimo 6 caracteres" [(ngModel)]="password" name="password" required minlength="6" />
            </div>

            <button type="submit" class="btn-primary w-full mt-2" [disabled]="loading()">
              <span *ngIf="loading()">Creando cuenta...</span>
              <span *ngIf="!loading()">Crear cuenta gratis</span>
            </button>
          </form>

          <p class="text-center text-sm text-surface-400 mt-4">
            ¿Ya tienes cuenta?
            <a routerLink="/auth/login" class="text-brand-400 hover:text-brand-300 font-semibold ml-1">
              Iniciar sesión
            </a>
          </p>
        </div>
      </div>
    </div>
  `,
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  name = '';
  email = '';
  password = '';
  storeName = '';
  loading = signal(false);
  error = signal('');

  onSubmit() {
    this.loading.set(true);
    this.error.set('');
    this.authService.register({ name: this.name, email: this.email, password: this.password, storeName: this.storeName }).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (err) => {
        this.error.set(err.error?.message || 'Error al crear cuenta');
        this.loading.set(false);
      },
    });
  }
}
