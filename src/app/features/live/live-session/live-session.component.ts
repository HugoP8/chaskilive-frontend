import {
  Component, OnInit, OnDestroy, inject, signal, computed, Input
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NgFor, NgIf, NgClass, DecimalPipe, DatePipe } from '@angular/common';
import { interval, Subscription } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { SocketService } from '../../../core/services/socket.service';
import { Live, LiveProduct, Order, Product } from '../../../core/models';

@Component({
  selector: 'app-live-session',
  standalone: true,
  imports: [FormsModule, NgFor, NgIf, NgClass, DecimalPipe],
  template: `
    <div class="space-y-4 animate-fade-in live-mode-bg min-h-screen -m-4 md:-m-6 p-4 md:p-6">

      <!-- Live header bar -->
      <div class="glass-card p-3 flex items-center gap-3">
        <div class="flex items-center gap-2 flex-1 min-w-0">
          <div *ngIf="live()?.status === 'ACTIVE'" class="w-3 h-3 rounded-full bg-live animate-pulse flex-shrink-0"></div>
          <div *ngIf="live()?.status !== 'ACTIVE'" class="w-3 h-3 rounded-full bg-surface-300 flex-shrink-0"></div>
          <div class="min-w-0">
            <span class="font-bold text-white truncate block text-sm md:text-base">{{ live()?.title }}</span>
            <span class="text-xs text-surface-400">{{ live()?.platform }} · {{ liveTimer }}</span>
          </div>
        </div>

        <div class="flex items-center gap-2 flex-shrink-0">
          <span class="text-sm font-semibold text-white">{{ live()?.totalSales }} ventas</span>

          <!-- Controls -->
          <button *ngIf="live()?.status === 'SCHEDULED' || live()?.status === 'PAUSED'"
            (click)="startLive()" class="btn-live text-xs px-3 py-1.5">
            ▶ Iniciar
          </button>
          <button *ngIf="live()?.status === 'ACTIVE'"
            (click)="pauseLive()" class="btn-secondary text-xs px-3 py-1.5">
            ⏸ Pausar
          </button>
          <button *ngIf="live()?.status === 'ACTIVE' || live()?.status === 'PAUSED'"
            (click)="endLiveConfirm()" class="btn-danger text-xs px-3 py-1.5">
            ⏹ Fin
          </button>
        </div>
      </div>

      <!-- Main grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">

        <!-- LEFT: Product queue -->
        <div class="lg:col-span-1 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="section-title mb-0">Productos en live</h3>
            <button (click)="addProductModal.set(true)" class="btn-primary text-xs px-3 py-1.5">
              + Agregar
            </button>
          </div>

          <div class="space-y-2">
            <div
              *ngFor="let lp of liveProducts()"
              (click)="selectProduct(lp)"
              class="glass-card p-3 cursor-pointer transition-all"
              [ngClass]="{
                'border-live/50 bg-live/5': lp.status === 'ACTIVE',
                'border-success/50 bg-success/5 opacity-60': lp.status === 'SOLD',
                'border-surface-200/30 hover:border-surface-200/60': lp.status === 'PENDING',
                'opacity-40': lp.status === 'CANCELLED'
              }"
            >
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-lg bg-surface-100 flex items-center justify-center text-lg flex-shrink-0 overflow-hidden">
                  <img *ngIf="lp.product?.imageUrl" [src]="lp.product!.imageUrl" class="w-full h-full object-cover" [alt]="lp.product?.name">
                  <span *ngIf="!lp.product?.imageUrl">📦</span>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-semibold text-white truncate">{{ lp.product?.name }}</p>
                  <p class="text-xs text-brand-400 font-bold">Bs {{ lp.livePrice | number:'1.0-2' }}</p>
                </div>
                <div class="flex-shrink-0">
                  <span class="badge text-[10px]"
                    [ngClass]="{
                      'badge-live': lp.status === 'ACTIVE',
                      'badge-paid': lp.status === 'SOLD',
                      'badge bg-surface-200/30 text-surface-400 border-surface-200/20': lp.status === 'PENDING'
                    }"
                  >
                    {{ lp.status === 'ACTIVE' ? 'EN PANTALLA' : lp.status === 'SOLD' ? 'VENDIDO' : 'EN COLA' }}
                  </span>
                </div>
              </div>
            </div>

            <div *ngIf="liveProducts().length === 0" class="glass-card p-6 text-center text-surface-400 text-sm">
              <p class="text-2xl mb-2">📦</p>
              <p>Agrega productos para empezar</p>
            </div>
          </div>
        </div>

        <!-- CENTER: Active product + VENDIDO -->
        <div class="lg:col-span-1 space-y-3">
          <!-- Active product display -->
          <div *ngIf="activeProduct()" class="glass-card p-5 border border-live/30 bg-live/5">
            <div class="text-center">
              <div class="w-24 h-24 rounded-2xl bg-surface-100 flex items-center justify-center text-4xl mx-auto mb-3 overflow-hidden">
                <img *ngIf="activeProduct()?.product?.imageUrl" [src]="activeProduct()!.product!.imageUrl" class="w-full h-full object-cover" [alt]="activeProduct()?.product?.name">
                <span *ngIf="!activeProduct()?.product?.imageUrl">📦</span>
              </div>

              <h2 class="font-bold text-white text-lg">{{ activeProduct()?.product?.name }}</h2>
              <p class="text-brand-400 font-black text-3xl mt-1">Bs {{ activeProduct()?.livePrice | number:'1.0-0' }}</p>

              <!-- Timer -->
              <div *ngIf="activeProduct()?.timerEnd" class="mt-3 p-2 rounded-lg"
                [ngClass]="timeLeft < 60 ? 'bg-red-500/20 border border-red-500/30' : 'bg-surface-100'"
              >
                <p class="text-sm font-mono font-bold"
                  [ngClass]="timeLeft < 60 ? 'text-red-400 timer-critical' : 'text-white'"
                >
                  ⏱ {{ formatTimer(timeLeft) }}
                </p>
              </div>

              <!-- Keyword -->
              <div class="mt-3 p-2 rounded-lg bg-surface-100 text-sm">
                <span class="text-surface-400">Keyword: </span>
                <span class="font-bold text-white">{{ activeProduct()?.keyword || live()?.keyword || 'CHASKILIVE' }}</span>
              </div>
            </div>
          </div>

          <div *ngIf="!activeProduct()" class="glass-card p-8 text-center text-surface-400">
            <p class="text-3xl mb-2">👆</p>
            <p class="text-sm">Selecciona un producto para activarlo</p>
          </div>

          <!-- SOLD BUTTON — The core action -->
          <button
            *ngIf="activeProduct() && live()?.status === 'ACTIVE'"
            (click)="onSold()"
            class="btn-sold w-full text-2xl py-6"
            [disabled]="sellingLoading()"
          >
            <span *ngIf="!sellingLoading()">🔥 VENDIDO</span>
            <span *ngIf="sellingLoading()">Procesando...</span>
          </button>

          <!-- Activate button (when product selected but not active) -->
          <button
            *ngIf="selectedProduct() && selectedProduct()?.status === 'PENDING' && live()?.status === 'ACTIVE'"
            (click)="activateProduct()"
            class="btn-primary w-full"
          >
            ▶ Poner en pantalla
          </button>
        </div>

        <!-- RIGHT: Recent orders from this live -->
        <div class="lg:col-span-1 space-y-3">
          <h3 class="section-title">Pedidos del live</h3>

          <div class="space-y-2 max-h-[500px] overflow-y-auto no-scrollbar">
            <div *ngFor="let order of liveOrders()" class="glass-card p-3">
              <div class="flex items-start justify-between gap-2">
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2">
                    <span class="font-mono text-xs text-surface-400">{{ order.orderNumber }}</span>
                    <span class="badge text-[10px]"
                      [ngClass]="order.paymentStatus === 'PAID' ? 'badge-paid' : 'badge-pending'"
                    >{{ order.paymentStatus === 'PAID' ? '✓ Pagado' : '⏳ Pendiente' }}</span>
                  </div>
                  <p class="text-sm text-white mt-0.5">
                    {{ order.customer?.name || order.customer?.phone || 'Sin cliente' }}
                  </p>
                  <p class="text-xs text-surface-400">{{ order.items[0]?.name }}</p>
                </div>
                <div class="text-right flex-shrink-0">
                  <p class="font-bold text-white text-sm">Bs {{ order.total | number:'1.0-0' }}</p>
                  <!-- Payment timer countdown -->
                  <p *ngIf="order.paymentStatus === 'PENDING' && order.paymentDeadline" class="text-xs text-warning">
                    {{ getOrderTimer(order.paymentDeadline) }}
                  </p>
                </div>
              </div>

              <!-- Quick actions -->
              <div *ngIf="order.paymentStatus === 'PENDING'" class="flex gap-2 mt-2">
                <button (click)="confirmPayment(order)" class="btn-secondary text-xs flex-1 py-1.5">
                  ✓ Confirmar pago
                </button>
              </div>
            </div>

            <div *ngIf="liveOrders().length === 0" class="glass-card p-6 text-center text-surface-400 text-sm">
              <p class="text-2xl mb-1">🛒</p>
              <p>Aún no hay pedidos</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Stats bar -->
      <div *ngIf="live()?.status === 'ACTIVE'" class="grid grid-cols-3 gap-3">
        <div class="stat-card text-center">
          <div class="stat-value text-success">{{ paidOrders() }}</div>
          <div class="stat-label">Pagados</div>
        </div>
        <div class="stat-card text-center">
          <div class="stat-value text-warning">{{ pendingOrders() }}</div>
          <div class="stat-label">Pendientes</div>
        </div>
        <div class="stat-card text-center">
          <div class="stat-value">Bs {{ totalRevenue() | number:'1.0-0' }}</div>
          <div class="stat-label">Recaudado</div>
        </div>
      </div>
    </div>

    <!-- Add Product Modal -->
    <div *ngIf="addProductModal()" class="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4" (click)="addProductModal.set(false)">
      <div class="glass-card w-full max-w-md p-5 animate-slide-up" (click)="$event.stopPropagation()">
        <h3 class="font-bold text-white mb-4">Agregar producto al live</h3>

        <div class="space-y-3 mb-4 max-h-60 overflow-y-auto no-scrollbar">
          <div *ngFor="let product of searchProducts()"
            (click)="toggleProductSelection(product)"
            class="glass-card p-3 cursor-pointer flex items-center gap-3"
            [class.border-brand-500]="selectedForAdd()?.id === product.id"
          >
            <div class="w-10 h-10 rounded-lg bg-surface-100 flex items-center justify-center flex-shrink-0">
              <span>📦</span>
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-white truncate">{{ product.name }}</p>
              <p class="text-xs text-surface-400">Stock: {{ product.totalStock }} · Bs {{ product.salePrice }}</p>
            </div>
          </div>
        </div>

        <div *ngIf="selectedForAdd()">
          <label class="label">Precio Live</label>
          <input type="number" class="input mb-3" [(ngModel)]="livePriceInput" [placeholder]="'Precio sugerido: ' + selectedForAdd()?.salePrice" />
        </div>

        <div class="flex gap-2">
          <button (click)="addProductModal.set(false)" class="btn-secondary flex-1">Cancelar</button>
          <button (click)="confirmAddProduct()" class="btn-primary flex-1" [disabled]="!selectedForAdd()">
            Agregar
          </button>
        </div>
      </div>
    </div>

    <!-- Sell Modal — Client identification -->
    <div *ngIf="sellModal()" class="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4" (click)="sellModal.set(false)">
      <div class="glass-card w-full max-w-md p-5 animate-slide-up" (click)="$event.stopPropagation()">
        <h3 class="font-bold text-white mb-1">¿Quién compra?</h3>
        <p class="text-sm text-surface-400 mb-4">Ingresa el teléfono del cliente (opcional)</p>

        <div class="space-y-3">
          <div>
            <label class="label">Teléfono del cliente</label>
            <input
              type="tel"
              class="input text-lg"
              placeholder="Ej: 70000000"
              [(ngModel)]="buyerPhone"
              (input)="searchCustomer()"
              autofocus
            />
          </div>

          <!-- Found customer -->
          <div *ngIf="foundCustomer()" class="glass-card p-3 border-success/30 bg-success/5">
            <div class="flex items-center gap-2">
              <span class="text-success">✓</span>
              <div>
                <p class="text-sm font-semibold text-white">{{ foundCustomer()!.name || 'Sin nombre' }}</p>
                <p class="text-xs text-surface-400">{{ foundCustomer()!.totalOrders }} pedidos · Bs {{ foundCustomer()!.totalSpent | number:'1.0-0' }} gastados</p>
              </div>
            </div>
          </div>

          <div class="flex gap-2">
            <button (click)="sellModal.set(false)" class="btn-secondary flex-1">Cancelar</button>
            <button (click)="confirmSell()" class="btn-primary flex-1" [disabled]="sellingLoading()">
              <span *ngIf="!sellingLoading()">✓ Confirmar venta</span>
              <span *ngIf="sellingLoading()">Procesando...</span>
            </button>
          </div>

          <p class="text-center text-xs text-surface-500">
            Puedes completar los datos del cliente después del live
          </p>
        </div>
      </div>
    </div>

    <!-- Confirm Payment Modal -->
    <div *ngIf="paymentModal()" class="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4" (click)="paymentModal.set(false)">
      <div class="glass-card w-full max-w-md p-5 animate-slide-up" (click)="$event.stopPropagation()">
        <h3 class="font-bold text-white mb-4">Confirmar pago</h3>

        <div class="glass-card p-3 mb-4 bg-success/5 border-success/20">
          <p class="text-sm text-surface-400">Pedido</p>
          <p class="font-mono font-bold text-white">{{ paymentOrder()?.orderNumber }}</p>
          <p class="text-2xl font-black text-success mt-1">Bs {{ paymentOrder()?.total | number:'1.0-2' }}</p>
        </div>

        <div class="space-y-3">
          <div>
            <label class="label">Método de pago</label>
            <select class="input" [(ngModel)]="paymentMethod">
              <option value="QR">QR / Transferencia</option>
              <option value="CASH">Efectivo</option>
              <option value="CARD">Tarjeta</option>
            </select>
          </div>
          <div>
            <label class="label">Referencia / comprobante (opcional)</label>
            <input type="text" class="input" placeholder="Nro. de transacción" [(ngModel)]="paymentRef" />
          </div>
        </div>

        <div class="flex gap-2 mt-4">
          <button (click)="paymentModal.set(false)" class="btn-secondary flex-1">Cancelar</button>
          <button (click)="doConfirmPayment()" class="btn-primary flex-1" [disabled]="payingLoading()">
            <span *ngIf="!payingLoading()">✓ Confirmar pago</span>
            <span *ngIf="payingLoading()">Procesando...</span>
          </button>
        </div>
      </div>
    </div>
  `,
})
export class LiveSessionComponent implements OnInit, OnDestroy {
  @Input() id!: string;

  private apiService = inject(ApiService);
  private socketService = inject(SocketService);

  live = signal<Live | null>(null);
  liveProducts = signal<LiveProduct[]>([]);
  liveOrders = signal<Order[]>([]);
  searchProducts = signal<Product[]>([]);

  selectedProduct = signal<LiveProduct | null>(null);
  activeProduct = computed(() => this.liveProducts().find((p) => p.status === 'ACTIVE') || null);

  addProductModal = signal(false);
  sellModal = signal(false);
  paymentModal = signal(false);

  selectedForAdd = signal<Product | null>(null);
  livePriceInput = 0;
  buyerPhone = '';
  foundCustomer = signal<any>(null);
  paymentOrder = signal<Order | null>(null);
  paymentMethod = 'QR';
  paymentRef = '';

  sellingLoading = signal(false);
  payingLoading = signal(false);

  timeLeft = 0;
  private timerSub?: Subscription;
  private socketSub?: Subscription;

  paidOrders = computed(() => this.liveOrders().filter((o) => o.paymentStatus === 'PAID').length);
  pendingOrders = computed(() => this.liveOrders().filter((o) => o.paymentStatus === 'PENDING').length);
  totalRevenue = computed(() =>
    this.liveOrders()
      .filter((o) => o.paymentStatus === 'PAID')
      .reduce((s, o) => s + Number(o.total), 0)
  );

  get liveTimer(): string {
    if (!this.live()?.startedAt) return 'Sin iniciar';
    const start = new Date(this.live()!.startedAt!);
    const diff = Math.floor((Date.now() - start.getTime()) / 1000);
    const h = Math.floor(diff / 3600);
    const m = Math.floor((diff % 3600) / 60);
    const s = diff % 60;
    return h > 0
      ? `${h}h ${m}m`
      : `${m}:${s.toString().padStart(2, '0')}`;
  }

  ngOnInit() {
    this.loadLive();
    this.loadProducts();
    this.startTimerInterval();
    this.subscribeToSocket();
    this.socketService.joinLive(this.id);
  }

  ngOnDestroy() {
    this.timerSub?.unsubscribe();
    this.socketSub?.unsubscribe();
    this.socketService.leaveLive(this.id);
  }

  loadLive() {
    this.apiService.getLive(this.id).subscribe((live) => {
      this.live.set(live);
      this.liveProducts.set(live.products || []);
      this.liveOrders.set(live.orders || []);
    });
  }

  loadProducts() {
    this.apiService.getProducts({ limit: 50 }).subscribe((data) => {
      this.searchProducts.set(data.products);
    });
  }

  startLive() {
    this.apiService.startLive(this.id).subscribe((live) => this.live.set(live));
  }

  pauseLive() {
    this.apiService.pauseLive(this.id).subscribe((live) => this.live.set(live));
  }

  endLiveConfirm() {
    if (confirm('¿Terminar el live?')) {
      this.apiService.endLive(this.id).subscribe((live) => this.live.set(live));
    }
  }

  selectProduct(lp: LiveProduct) {
    this.selectedProduct.set(lp);
    if (lp.status === 'ACTIVE') return;
    if (lp.status === 'PENDING' && this.live()?.status === 'ACTIVE') {
      this.activateProduct();
    }
  }

  activateProduct() {
    const sp = this.selectedProduct();
    if (!sp) return;
    this.apiService.activateLiveProduct(this.id, sp.id).subscribe((lp) => {
      this.liveProducts.update((prods) =>
        prods.map((p) => (p.id === lp.id ? lp : p.status === 'ACTIVE' ? { ...p, status: 'PENDING' } : p))
      );
      this.startProductTimer(lp.timerEnd);
    });
  }

  onSold() {
    this.sellModal.set(true);
    this.buyerPhone = '';
    this.foundCustomer.set(null);
  }

  searchCustomer() {
    if (this.buyerPhone.length >= 7) {
      this.apiService.findCustomerByPhone(this.buyerPhone).subscribe((c) => {
        this.foundCustomer.set(c);
      });
    } else {
      this.foundCustomer.set(null);
    }
  }

  confirmSell() {
    const ap = this.activeProduct();
    if (!ap) return;

    this.sellingLoading.set(true);
    const payload: any = {};
    if (this.buyerPhone) payload.customerPhone = this.buyerPhone;
    if (this.foundCustomer()?.id) payload.customerId = this.foundCustomer()!.id;

    this.apiService.sellLiveProduct(this.id, ap.id, payload).subscribe({
      next: (order) => {
        this.liveOrders.update((orders) => [order, ...orders]);
        this.liveProducts.update((prods) =>
          prods.map((p) => (p.id === ap.id ? { ...p, status: 'SOLD' } : p))
        );
        this.live.update((l) => l ? { ...l, totalSales: (l.totalSales || 0) + 1 } : l);
        this.sellModal.set(false);
        this.sellingLoading.set(false);
        this.timeLeft = 0;
      },
      error: () => this.sellingLoading.set(false),
    });
  }

  confirmPayment(order: Order) {
    this.paymentOrder.set(order);
    this.paymentModal.set(true);
  }

  doConfirmPayment() {
    const order = this.paymentOrder();
    if (!order) return;

    this.payingLoading.set(true);
    this.apiService.confirmPayment(order.id, {
      method: this.paymentMethod,
      amount: order.total,
      reference: this.paymentRef,
    }).subscribe({
      next: () => {
        this.liveOrders.update((orders) =>
          orders.map((o) => (o.id === order.id ? { ...o, paymentStatus: 'PAID' } : o))
        );
        this.paymentModal.set(false);
        this.payingLoading.set(false);
      },
      error: () => this.payingLoading.set(false),
    });
  }

  toggleProductSelection(product: Product) {
    this.selectedForAdd.set(product);
    this.livePriceInput = product.salePrice;
  }

  confirmAddProduct() {
    const p = this.selectedForAdd();
    if (!p) return;

    this.apiService.addLiveProduct(this.id, {
      productId: p.id,
      livePrice: this.livePriceInput || p.salePrice,
    }).subscribe((lp) => {
      this.liveProducts.update((prods) => [...prods, lp]);
      this.addProductModal.set(false);
      this.selectedForAdd.set(null);
    });
  }

  formatTimer(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  getOrderTimer(deadline: string): string {
    const remaining = Math.max(0, Math.floor((new Date(deadline).getTime() - Date.now()) / 1000));
    if (remaining === 0) return 'Expirado';
    return this.formatTimer(remaining);
  }

  private startProductTimer(timerEnd?: string) {
    if (!timerEnd) return;
    this.updateTimeLeft(timerEnd);
  }

  private updateTimeLeft(timerEnd: string) {
    this.timeLeft = Math.max(0, Math.floor((new Date(timerEnd).getTime() - Date.now()) / 1000));
  }

  private startTimerInterval() {
    this.timerSub = interval(1000).subscribe(() => {
      const ap = this.activeProduct();
      if (ap?.timerEnd) this.updateTimeLeft(ap.timerEnd);
    });
  }

  private subscribeToSocket() {
    this.socketSub = this.socketService.events.subscribe(({ event, data }) => {
      if (event === 'live:product:sold') {
        this.liveOrders.update((orders) => [data.order, ...orders]);
      }
      if (event === 'order:payment:expired') {
        this.liveOrders.update((orders) =>
          orders.map((o) => (o.id === data.orderId ? { ...o, status: 'CANCELLED' } : o))
        );
      }
    });
  }
}
