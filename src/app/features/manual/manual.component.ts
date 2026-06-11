import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgFor, NgIf } from '@angular/common';

@Component({
  selector: 'app-manual',
  standalone: true,
  imports: [RouterLink, NgFor, NgIf],
  template: `
    <div class="max-w-4xl mx-auto space-y-8 animate-fade-in pb-12">

      <!-- Header -->
      <div class="glass-card p-8 text-center relative overflow-hidden">
        <div class="absolute inset-0 bg-gradient-to-br from-brand-500/10 to-blue-500/5 pointer-events-none"></div>
        <img src="assets/logo.png" alt="ChaskiLIVE" class="w-20 h-20 rounded-2xl object-cover mx-auto mb-4 shadow-brand-lg" />
        <h1 class="text-3xl font-black text-gradient mb-2">Manual de ChaskiLIVE</h1>
        <p class="text-surface-400 max-w-xl mx-auto">
          El sistema operativo para vendedores de TikTok Live, Facebook Live y ventas rápidas
        </p>
        <div class="flex items-center justify-center gap-4 mt-5 flex-wrap">
          <a href="https://wa.me/59175455488?text=Hola%2C%20quiero%20adquirir%20un%20plan%20de%20ChaskiLIVE"
            target="_blank"
            class="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-500 hover:bg-green-400 text-white font-bold text-sm transition-colors">
            📱 Adquirir plan — WhatsApp
          </a>
          <a routerLink="/auth/register"
            class="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm transition-colors">
            🚀 Crear cuenta gratis
          </a>
        </div>
      </div>

      <!-- Indice -->
      <div class="glass-card p-5">
        <h2 class="font-bold text-white mb-3">📋 Contenido del manual</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
          <button *ngFor="let item of toc" (click)="scrollTo(item.id)"
            class="flex items-center gap-2 p-2.5 rounded-lg hover:bg-surface-100 transition-colors text-sm text-surface-400 hover:text-white text-left">
            <span>{{ item.icon }}</span>
            <span>{{ item.title }}</span>
          </button>
        </div>
      </div>

      <!-- 1. Qué es ChaskiLIVE -->
      <section id="que-es" class="glass-card p-6">
        <h2 class="text-xl font-black text-white mb-4 flex items-center gap-2">
          <span class="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-white font-black text-sm">1</span>
          ¿Qué es ChaskiLIVE?
        </h2>
        <p class="text-surface-400 leading-relaxed mb-4">
          <strong class="text-white">ChaskiLIVE</strong> es el sistema operativo diseñado específicamente para vendedores que realizan ventas en vivo (TikTok Live, Facebook Live) y necesitan gestionar sus pedidos, inventario y clientes de forma ultra-rápida.
        </p>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
          <div *ngFor="let p of problems" class="glass-card p-4 bg-red-500/5">
            <p class="text-red-400 font-semibold text-sm mb-1">❌ Sin ChaskiLIVE</p>
            <p class="text-surface-400 text-sm">{{ p }}</p>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
          <div *ngFor="let s of solutions" class="glass-card p-4 bg-success/5">
            <p class="text-success font-semibold text-sm mb-1">✅ Con ChaskiLIVE</p>
            <p class="text-surface-400 text-sm">{{ s }}</p>
          </div>
        </div>
      </section>

      <!-- 2. Flujo de venta Live -->
      <section id="flujo-live" class="glass-card p-6">
        <h2 class="text-xl font-black text-white mb-4 flex items-center gap-2">
          <span class="w-8 h-8 rounded-lg bg-live flex items-center justify-center text-white font-black text-sm">2</span>
          Flujo completo de venta en Live
        </h2>
        <p class="text-surface-400 mb-5">Este es el flujo IDEAL para vender en TikTok Live con ChaskiLIVE:</p>

        <div class="space-y-3">
          <div *ngFor="let step of liveSteps; let i = index" class="flex gap-4">
            <div class="flex flex-col items-center">
              <div class="w-9 h-9 rounded-full flex items-center justify-center font-black text-sm flex-shrink-0"
                [class]="i === 4 ? 'bg-live text-white shadow-live' : 'bg-brand-500/20 text-brand-400'">
                {{ i + 1 }}
              </div>
              <div *ngIf="i < liveSteps.length - 1" class="w-0.5 h-6 bg-surface-200/30 mt-1"></div>
            </div>
            <div class="pb-3 flex-1">
              <p class="font-semibold text-white flex items-center gap-2">
                <span>{{ step.icon }}</span> {{ step.title }}
                <span *ngIf="i === 4" class="badge-live text-[10px]">EL MOMENTO CLAVE</span>
              </p>
              <p class="text-surface-400 text-sm mt-0.5">{{ step.desc }}</p>
              <div *ngIf="step.tip" class="mt-2 p-2 rounded-lg bg-brand-500/10 text-xs text-brand-400 border border-brand-500/20">
                💡 {{ step.tip }}
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 3. Módulos principales -->
      <section id="modulos" class="glass-card p-6">
        <h2 class="text-xl font-black text-white mb-5 flex items-center gap-2">
          <span class="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center text-white font-black text-sm">3</span>
          Módulos del sistema
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div *ngFor="let mod of modules" class="glass-card p-4">
            <div class="flex items-center gap-3 mb-2">
              <span class="text-2xl">{{ mod.icon }}</span>
              <h3 class="font-bold text-white">{{ mod.name }}</h3>
            </div>
            <p class="text-surface-400 text-sm mb-3">{{ mod.desc }}</p>
            <ul class="space-y-1">
              <li *ngFor="let f of mod.features" class="text-xs text-surface-400 flex items-center gap-1.5">
                <span class="text-success">•</span> {{ f }}
              </li>
            </ul>
          </div>
        </div>
      </section>

      <!-- 4. Ejemplo práctico -->
      <section id="ejemplo" class="glass-card p-6 border border-brand-500/20 bg-brand-500/5">
        <h2 class="text-xl font-black text-white mb-4 flex items-center gap-2">
          <span class="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-white font-black text-sm">4</span>
          Ejemplo práctico — "Poleras a Bs 100"
        </h2>
        <div class="glass-card p-4 mb-4">
          <p class="text-brand-400 font-bold mb-2">🎥 Escenario real:</p>
          <p class="text-surface-400 text-sm">
            Estás en TikTok Live mostrando poleras importadas. Dices:
            <em class="text-white">"Esta polera oversize a Bs 100 al primero que escriba CHASKILIVE"</em>
          </p>
        </div>
        <div class="space-y-3">
          <div *ngFor="let ex of example" class="flex gap-3 items-start">
            <span class="text-lg flex-shrink-0">{{ ex.icon }}</span>
            <div>
              <p class="text-sm font-semibold text-white">{{ ex.action }}</p>
              <p class="text-xs text-surface-400">{{ ex.result }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- 5. Preguntas frecuentes -->
      <section id="faq" class="glass-card p-6">
        <h2 class="text-xl font-black text-white mb-5 flex items-center gap-2">
          <span class="w-8 h-8 rounded-lg bg-yellow-500 flex items-center justify-center text-white font-black text-sm">5</span>
          Preguntas frecuentes
        </h2>
        <div class="space-y-4">
          <div *ngFor="let faq of faqs" class="border-b border-surface-100/40 pb-4 last:border-0">
            <p class="font-semibold text-white mb-1.5 flex items-start gap-2">
              <span class="text-brand-400 flex-shrink-0">❓</span>{{ faq.q }}
            </p>
            <p class="text-surface-400 text-sm leading-relaxed pl-6">{{ faq.a }}</p>
          </div>
        </div>
      </section>

      <!-- 6. Planes y precios -->
      <section id="planes" class="glass-card p-6">
        <h2 class="text-xl font-black text-white mb-5 flex items-center gap-2">
          <span class="w-8 h-8 rounded-lg bg-success flex items-center justify-center text-white font-black text-sm">6</span>
          Planes y precios
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div *ngFor="let plan of plans" class="glass-card p-4 flex flex-col"
            [class.border-brand-500]="plan.popular">
            <div class="flex items-start justify-between mb-3">
              <div>
                <span *ngIf="plan.popular" class="badge bg-brand-500/20 text-brand-400 border-brand-500/30 text-[10px] mb-2 inline-block">MÁS POPULAR</span>
                <p class="font-black text-white text-lg">{{ plan.name }}</p>
                <p class="text-surface-400 text-xs">{{ plan.desc }}</p>
              </div>
              <span class="text-3xl">{{ plan.icon }}</span>
            </div>
            <div class="mb-3">
              <span class="text-3xl font-black text-white">Bs {{ plan.price }}</span>
              <span class="text-surface-400 text-sm">{{ plan.period }}</span>
            </div>
            <ul class="space-y-1.5 flex-1 mb-4">
              <li *ngFor="let f of plan.features" class="flex items-center gap-2 text-xs text-surface-400">
                <span class="text-success">✓</span> {{ f }}
              </li>
            </ul>
            <a [href]="getWaLink(plan.name)" target="_blank"
              class="flex items-center justify-center gap-2 py-2.5 rounded-lg font-bold text-sm transition-colors"
              [class]="plan.popular ? 'bg-brand-500 hover:bg-brand-600 text-white' : 'bg-green-500/20 hover:bg-green-500/30 text-green-400'">
              📱 Adquirir por WhatsApp
            </a>
          </div>
        </div>

        <!-- WhatsApp CTA -->
        <div class="glass-card p-4 bg-green-500/5 border border-green-500/20 text-center">
          <p class="font-bold text-white mb-2">¿Tienes dudas sobre cuál plan elegir?</p>
          <p class="text-surface-400 text-sm mb-3">Contáctanos por WhatsApp y te asesoramos gratis</p>
          <a href="https://wa.me/59175455488?text=Hola%2C%20quiero%20m%C3%A1s%20info%20sobre%20los%20planes%20de%20ChaskiLIVE"
            target="_blank"
            class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-green-500 hover:bg-green-400 text-white font-bold transition-colors">
            <span class="text-xl">📱</span>
            WhatsApp: 75 455 488
          </a>
        </div>
      </section>

      <!-- 7. Primeros pasos -->
      <section id="inicio-rapido" class="glass-card p-6 border border-success/20 bg-success/5">
        <h2 class="text-xl font-black text-white mb-4 flex items-center gap-2">
          <span class="w-8 h-8 rounded-lg bg-success flex items-center justify-center text-white font-black text-sm">7</span>
          Primeros pasos — Empieza en 5 minutos
        </h2>
        <ol class="space-y-3">
          <li *ngFor="let step of quickStart; let i = index" class="flex gap-3">
            <div class="w-7 h-7 rounded-full bg-success/20 text-success flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5">
              {{ i + 1 }}
            </div>
            <div>
              <p class="font-semibold text-white text-sm">{{ step.title }}</p>
              <p class="text-surface-400 text-xs mt-0.5">{{ step.desc }}</p>
            </div>
          </li>
        </ol>
        <div class="flex gap-3 mt-5 flex-wrap">
          <a routerLink="/auth/register" class="btn-primary">🚀 Crear cuenta gratis</a>
          <a href="https://wa.me/59175455488" target="_blank"
            class="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-green-500 hover:bg-green-400 text-white font-semibold text-sm transition-colors">
            📱 Hablar con un asesor
          </a>
        </div>
      </section>

    </div>
  `,
})
export class ManualComponent {
  toc = [
    { id: 'que-es', icon: '🤔', title: '¿Qué es ChaskiLIVE?' },
    { id: 'flujo-live', icon: '🔴', title: 'Flujo de venta en Live' },
    { id: 'modulos', icon: '🧩', title: 'Módulos del sistema' },
    { id: 'ejemplo', icon: '📝', title: 'Ejemplo práctico' },
    { id: 'faq', icon: '❓', title: 'Preguntas frecuentes' },
    { id: 'planes', icon: '💳', title: 'Planes y precios' },
    { id: 'inicio-rapido', icon: '🚀', title: 'Primeros pasos' },
  ];

  problems = [
    'Anotas pedidos a mano y los pierdes',
    'No sabes cuánto vendiste en el live',
    'Clientes pagan y nunca recogen',
  ];

  solutions = [
    'Registras ventas en segundos con un clic',
    'Analytics en tiempo real del live',
    'Alertas automáticas para pedidos sin recoger',
  ];

  liveSteps = [
    { icon: '📦', title: 'Agregar productos al live', desc: 'Antes de empezar, agrega los productos que vas a vender con su precio live. Puedes cambiar el precio durante el live.', tip: null },
    { icon: '▶️', title: 'Iniciar el live', desc: 'Presiona "Iniciar Live" en ChaskiLIVE (no en TikTok, eso lo haces normal en tu celular/pc).', tip: null },
    { icon: '📺', title: 'Activar producto en pantalla', desc: 'Selecciona qué producto estás mostrando en ese momento. El sistema muestra el precio y la palabra clave.', tip: 'Tip: La palabra clave por defecto es CHASKILIVE, pero puedes cambiarla.' },
    { icon: '👀', title: 'Cliente escribe la palabra clave', desc: 'Tu seguidor escribe "CHASKILIVE" en los comentarios del live. Eso significa que quiere comprar.', tip: null },
    { icon: '🔥', title: '¡Presionas VENDIDO!', desc: 'Con UN clic en el botón VENDIDO, el sistema crea el pedido automáticamente, bloquea el stock y activa un temporizador de pago de 10 minutos.', tip: 'Este es el corazón del sistema — un solo clic hace todo.' },
    { icon: '📱', title: 'Identificar al cliente', desc: 'Ingresas el número de celular del cliente. Si ya compró antes, se autocompletan sus datos.', tip: 'No te preocupes si no tienes todos los datos ahora — puedes completarlos después del live.' },
    { icon: '⏱️', title: 'Temporizador de pago', desc: 'El cliente tiene 10 minutos para pagar (configurable). Si no paga, el sistema libera el producto automáticamente.', tip: null },
    { icon: '✅', title: 'Confirmar pago', desc: 'Cuando el cliente envía el comprobante de pago, marcas como "Pagado" y el pedido entra al tablero Kanban operativo.', tip: null },
    { icon: '🚚', title: 'Gestión logística', desc: 'En el tablero Kanban arrastras el pedido: Pagado → Preparando → Listo → Enviado → Entregado.', tip: null },
  ];

  modules = [
    {
      icon: '🔴', name: 'Live', desc: 'El corazón del sistema para ventas en vivo.',
      features: ['Crear y gestionar sesiones live', 'Botón VENDIDO ultra-rápido', 'Temporizador de pago automático', 'Estadísticas en tiempo real', 'Historial de todos los lives'],
    },
    {
      icon: '🛒', name: 'Ventas / POS', desc: 'Para ventas directas fuera del live.',
      features: ['Crear ventas manuales', 'Confirmar pagos (QR, efectivo, transferencia)', 'Ver historial de todos los pedidos', 'Filtrar por estado o pago', 'Descuentos'],
    },
    {
      icon: '📦', name: 'Inventario', desc: 'Control completo de tu stock.',
      features: ['Agregar y editar productos', 'Variantes (tallas, colores)', 'Ubicaciones de almacén', 'Lotes de importación', 'Alertas de stock bajo'],
    },
    {
      icon: '🚚', name: 'Logística — Kanban', desc: 'Cola operativa visual drag & drop.',
      features: ['Tablero Kanban como Trello', 'Arrastrar pedidos entre columnas', 'Alertas automáticas de retraso', 'Pedidos pagados sin enviar (3 días)', 'Pedidos sin recoger (7 días)'],
    },
    {
      icon: '👥', name: 'Clientes', desc: 'CRM básico con el celular como llave.',
      features: ['Historial completo por cliente', 'Etiquetas: VIP, Frecuente, Moroso', 'Búsqueda por número de celular', 'Total gastado y pedidos', 'Notas internas'],
    },
    {
      icon: '📊', name: 'Analytics', desc: 'Datos para tomar decisiones reales.',
      features: ['Ingresos por período', 'Mejores lives y productos', 'Rentabilidad por lote', 'Tasa de conversión', 'Clientes nuevos'],
    },
  ];

  example = [
    { icon: '👤', action: 'Tú dices en el live:', result: '"Esta polera oversize negra a Bs 100 — el primero que escriba CHASKILIVE se la lleva"' },
    { icon: '💬', action: 'María escribe en los comentarios:', result: '"CHASKILIVE" — y tú ves su comentario' },
    { icon: '🔥', action: 'Presionas VENDIDO en ChaskiLIVE', result: 'El sistema crea el pedido, bloquea el stock y activa un timer de 10 minutos' },
    { icon: '📱', action: 'Ingresas el celular de María', result: '77000000 — Si ya compró antes, se autocompletan todos sus datos' },
    { icon: '⏱️', action: 'María tiene 10 minutos para pagar', result: 'Tú sigues el live normalmente. El sistema te avisa si paga o si expira' },
    { icon: '✅', action: 'María paga por QR y te envía el comprobante', result: 'Marcas como "Pagado" — el pedido entra al Kanban en la columna "Pagado"' },
    { icon: '🚚', action: 'Preparas el paquete', result: 'Mueves la tarjeta a "Preparando" → "Listo" → "Enviado" con un drag & drop' },
  ];

  faqs = [
    { q: '¿Necesito internet para usar ChaskiLIVE durante el live?', a: 'Sí, necesitas conexión a internet. Para el live en TikTok también. Recomendamos tener buena señal de WiFi o 4G durante el live.' },
    { q: '¿Puedo usar ChaskiLIVE desde el celular?', a: 'Sí, está diseñado Mobile-First. Funciona perfectamente en cualquier celular Android o iPhone desde el navegador. Próximamente disponible como app instalable (PWA).' },
    { q: '¿Qué pasa si el cliente no paga en 10 minutos?', a: 'El sistema libera automáticamente el stock y cancela el pedido. Te notifica inmediatamente para que puedas ofrecer el producto al siguiente cliente.' },
    { q: '¿Puedo gestionar varios operadores en el mismo live?', a: 'Con el plan Mensual o Anual puedes tener múltiples operadores conectados al mismo tiempo viendo el mismo live y gestionando pedidos.' },
    { q: '¿Qué es el Plan "Por Live" (Bs 50)?', a: 'Es perfecto si haces 1-2 lives al mes. Pagas Bs 50 y tienes acceso completo para UN live. Tus datos históricos siempre están disponibles para verlos.' },
    { q: '¿Se pierden mis datos si no renuevo?', a: 'No. Tienes 30 días de período de gracia para ver tus datos en modo lectura. Después de 3 meses sin actividad, recibirás avisos de correo antes de cualquier eliminación.' },
    { q: '¿Puedo cambiar de plan cuando quiera?', a: 'Sí. Si tienes plan mensual y quieres bajar a "Por Live", tus datos anteriores siguen visibles. Si subes de plan, accedes inmediatamente a todas las funciones.' },
    { q: '¿Cómo pago la suscripción?', a: 'Actualmente aceptamos pagos por QR bancario, Tigo Money, o transferencia. Contáctanos por WhatsApp (75 455 488) y te enviamos los datos de pago.' },
  ];

  plans = [
    {
      icon: '🔴', name: 'Por Live', price: '50', period: '/live',
      desc: 'Para vendedores ocasionales',
      popular: false,
      features: ['1 live completo', 'Pedidos y pagos del live', 'Estadísticas del live', 'Datos históricos (lectura)', 'Sin vencimiento'],
    },
    {
      icon: '📅', name: 'Mensual', price: '150', period: '/mes',
      desc: 'Para vendedores frecuentes',
      popular: true,
      features: ['Lives ilimitados', 'Inventario completo', 'Gestión de clientes', 'Analytics completos', 'Kanban logístico', 'Lotes de importación'],
    },
    {
      icon: '🏆', name: 'Anual', price: '1,500', period: '/año',
      desc: 'Para negocios serios',
      popular: false,
      features: ['Todo del plan mensual', '2 meses gratis', 'Soporte prioritario', '≈ Bs 125/mes', 'Sin interrupciones'],
    },
  ];

  quickStart = [
    { title: 'Crea tu cuenta', desc: 'Regístrate con tu email y el nombre de tu tienda. Es gratis para empezar.' },
    { title: 'Agrega tus productos', desc: 'En Inventario → Nuevo producto. Solo necesitas el nombre, costo y precio de venta.' },
    { title: 'Crea tu primer live', desc: 'En el menú Live → Nuevo Live. Ponle un título como "Poleras Mayo 2025".' },
    { title: 'Agrega productos al live', desc: 'Selecciona qué productos vas a vender y su precio live (puede ser diferente al precio normal).' },
    { title: 'Inicia el live en TikTok Y en ChaskiLIVE', desc: 'Abre TikTok Live en tu celular y a la vez presiona "Iniciar Live" en ChaskiLIVE.' },
    { title: 'Vende con un clic', desc: 'Cuando alguien quiera comprar, presiona el gran botón rojo VENDIDO. ¡Eso es todo!' },
  ];

  scrollTo(id: string) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  getWaLink(planName: string): string {
    const msg = encodeURIComponent(`Hola, quiero adquirir el plan ${planName} de ChaskiLIVE`);
    return `https://wa.me/59175455488?text=${msg}`;
  }
}
