import { Component, OnInit, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [NgFor, NgIf],
  template: `
    <div class="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div class="text-center">
        <h1 class="text-3xl font-black text-gradient mb-2">Planes ChaskiLIVE</h1>
        <p class="text-surface-400">Elige el plan que mejor se adapte a tu forma de vender</p>
      </div>

      <!-- Plans grid -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">

        <!-- LIVE_SINGLE — La joya innovadora -->
        <div class="glass-card p-5 flex flex-col relative overflow-hidden">
          <div class="absolute top-0 left-0 right-0 h-1 bg-live"></div>
          <div class="flex items-start justify-between mb-4">
            <div>
              <span class="badge-live text-xs mb-2 inline-block">NUEVO</span>
              <h3 class="text-lg font-black text-white">Por Live</h3>
              <p class="text-sm text-surface-400">Para vendedores ocasionales</p>
            </div>
            <span class="text-3xl">🔴</span>
          </div>
          <div class="mb-5">
            <span class="text-4xl font-black text-white">Bs 50</span>
            <span class="text-surface-400 text-sm ml-1">por live</span>
          </div>
          <ul class="space-y-2 flex-1 mb-5 text-sm">
            <li class="flex items-center gap-2 text-white"><span class="text-success">✓</span> 1 live completo</li>
            <li class="flex items-center gap-2 text-white"><span class="text-success">✓</span> Pedidos y pagos del live</li>
            <li class="flex items-center gap-2 text-white"><span class="text-success">✓</span> Estadísticas del live</li>
            <li class="flex items-center gap-2 text-white"><span class="text-success">✓</span> Datos históricos (lectura)</li>
            <li class="flex items-center gap-2 text-surface-500"><span>✗</span> Inventario completo</li>
            <li class="flex items-center gap-2 text-surface-500"><span>✗</span> Analytics avanzados</li>
          </ul>
          <div class="text-xs text-surface-400 bg-surface-100 rounded-lg p-3">
            💡 Ideal si haces 1-2 lives al mes. Solo pagas cuando vendes.
          </div>
          <button class="btn-live w-full mt-4 text-sm" (click)="selectPlan('LIVE_SINGLE')">
            Comprar live por Bs 50
          </button>
        </div>

        <!-- MONTHLY -->
        <div class="glass-card p-5 flex flex-col relative overflow-hidden border-brand-500/50">
          <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-brand"></div>
          <div class="absolute top-3 right-3">
            <span class="badge bg-brand-500/20 text-brand-400 border-brand-500/30 text-[10px]">MÁS POPULAR</span>
          </div>
          <div class="flex items-start justify-between mb-4">
            <div>
              <h3 class="text-lg font-black text-white">Mensual</h3>
              <p class="text-sm text-surface-400">Para vendedores frecuentes</p>
            </div>
            <span class="text-3xl">📅</span>
          </div>
          <div class="mb-5">
            <span class="text-4xl font-black text-white">Bs 150</span>
            <span class="text-surface-400 text-sm ml-1">/mes</span>
          </div>
          <ul class="space-y-2 flex-1 mb-5 text-sm">
            <li class="flex items-center gap-2 text-white"><span class="text-success">✓</span> Lives ilimitados</li>
            <li class="flex items-center gap-2 text-white"><span class="text-success">✓</span> Inventario completo</li>
            <li class="flex items-center gap-2 text-white"><span class="text-success">✓</span> Gestión de clientes</li>
            <li class="flex items-center gap-2 text-white"><span class="text-success">✓</span> Analytics completos</li>
            <li class="flex items-center gap-2 text-white"><span class="text-success">✓</span> Kanban logístico</li>
            <li class="flex items-center gap-2 text-white"><span class="text-success">✓</span> Lotes de importación</li>
          </ul>
          <div class="text-xs text-surface-400 bg-surface-100 rounded-lg p-3">
            🚀 Acceso total al sistema operativo de ventas
          </div>
          <button class="btn-primary w-full mt-4 shadow-brand" (click)="selectPlan('MONTHLY')">
            Activar plan mensual
          </button>
        </div>

        <!-- ANNUAL -->
        <div class="glass-card p-5 flex flex-col relative overflow-hidden">
          <div class="absolute top-0 left-0 right-0 h-1 bg-success"></div>
          <div class="absolute top-3 right-3">
            <span class="badge bg-success/20 text-success border-success/30 text-[10px]">AHORRA Bs 300</span>
          </div>
          <div class="flex items-start justify-between mb-4">
            <div>
              <h3 class="text-lg font-black text-white">Anual</h3>
              <p class="text-sm text-surface-400">Para negocios serios</p>
            </div>
            <span class="text-3xl">🏆</span>
          </div>
          <div class="mb-1">
            <span class="text-4xl font-black text-white">Bs 1,500</span>
            <span class="text-surface-400 text-sm ml-1">/año</span>
          </div>
          <p class="text-xs text-success mb-5">≈ Bs 125/mes — 2 meses gratis</p>
          <ul class="space-y-2 flex-1 mb-5 text-sm">
            <li class="flex items-center gap-2 text-white"><span class="text-success">✓</span> Todo del plan mensual</li>
            <li class="flex items-center gap-2 text-white"><span class="text-success">✓</span> 2 meses gratis</li>
            <li class="flex items-center gap-2 text-white"><span class="text-success">✓</span> Soporte prioritario</li>
            <li class="flex items-center gap-2 text-white"><span class="text-success">✓</span> Sin interrupciones</li>
          </ul>
          <div class="text-xs text-surface-400 bg-surface-100 rounded-lg p-3">
            💎 La mejor inversión para vendedores consolidados
          </div>
          <button class="btn-secondary w-full mt-4 border-success/40 text-success hover:bg-success/10" (click)="selectPlan('ANNUAL')">
            Activar plan anual
          </button>
        </div>
      </div>

      <!-- Payment instructions -->
      <div *ngIf="selectedPlan()" class="glass-card p-5 border-brand-500/30 animate-slide-up">
        <h3 class="font-bold text-white mb-3">
          💳 Activar plan {{ getPlanLabel(selectedPlan()!) }}
        </h3>
        <div class="grid md:grid-cols-2 gap-4">
          <div class="space-y-3">
            <p class="text-sm text-surface-400">Para activar tu plan, realiza el pago y envía el comprobante a nuestro equipo:</p>
            <div class="glass-card p-3 bg-brand-500/5">
              <p class="text-xs text-surface-400 mb-1">Número QR / Tigo Money / Banco</p>
              <p class="font-mono font-bold text-white text-lg">70 000 000</p>
              <p class="text-xs text-surface-400 mt-1">A nombre de: ChaskiLIVE Bolivia</p>
            </div>
            <p class="text-sm text-white">
              <strong>Monto:</strong>
              <span class="text-brand-400 font-bold ml-1">
                Bs {{ getPlanPrice(selectedPlan()!) }}
              </span>
            </p>
          </div>
          <div class="space-y-2">
            <p class="text-sm font-semibold text-white">¿Cómo activar?</p>
            <ol class="text-sm text-surface-400 space-y-1">
              <li>1. Realiza el pago al número de arriba</li>
              <li>2. Guarda el comprobante/screenshot</li>
              <li>3. Envía el comprobante por WhatsApp</li>
              <li>4. Tu plan se activa en minutos ⚡</li>
            </ol>
            <a href="https://wa.me/59170000000?text=Hola%2C%20quiero%20activar%20el%20plan%20{{ selectedPlan() }}"
              target="_blank"
              class="btn-primary w-full text-sm mt-2"
            >
              📱 Enviar comprobante por WhatsApp
            </a>
          </div>
        </div>
      </div>

      <!-- FAQ -->
      <div class="glass-card p-5">
        <h3 class="section-title">Preguntas frecuentes</h3>
        <div class="space-y-4">
          <div *ngFor="let faq of faqs">
            <p class="font-semibold text-white text-sm">{{ faq.q }}</p>
            <p class="text-surface-400 text-sm mt-1">{{ faq.a }}</p>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class PricingComponent {
  selectedPlan = signal<string | null>(null);

  selectPlan(plan: string) {
    this.selectedPlan.set(plan);
    setTimeout(() => {
      document.querySelector('.animate-slide-up')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  }

  getPlanLabel(p: string) {
    return ({ MONTHLY: 'Mensual', ANNUAL: 'Anual', LIVE_SINGLE: 'Por Live' } as any)[p] || p;
  }

  getPlanPrice(p: string) {
    return ({ MONTHLY: '150', ANNUAL: '1,500', LIVE_SINGLE: '50' } as any)[p] || '0';
  }

  faqs = [
    { q: '¿Qué pasa si bajo de plan mensual a "Por Live"?', a: 'Tus datos anteriores (lives, clientes, pedidos) siguen accesibles en modo lectura. Solo gestionas activamente el nuevo live comprado.' },
    { q: '¿Se pierden mis datos si no renuevo?', a: 'No inmediatamente. Tienes 30 días de gracia en modo lectura, y tus datos se preservan por 3 meses más. Recibirás avisos por email antes de cualquier eliminación.' },
    { q: '¿El plan "Por Live" expira?', a: 'El live en sí tiene duración según cuando lo realices. Las estadísticas e historial del live están disponibles para siempre en tu cuenta.' },
    { q: '¿Puedo comprar varios "Por Live" seguidos?', a: 'Sí. Cada compra de Bs 50 te da acceso a un live completo. Si vendes frecuentemente, el plan mensual (Bs 150) puede ser más conveniente.' },
  ];
}
