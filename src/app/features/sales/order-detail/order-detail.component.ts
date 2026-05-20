import { Component, OnInit, inject, signal, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgFor, NgIf, NgClass, DecimalPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { Order, OrderStatus } from '../../../core/models';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [RouterLink, NgFor, NgIf, NgClass, DecimalPipe, DatePipe, FormsModule],
  template: `
    <div *ngIf="order()" class="space-y-4 max-w-2xl animate-fade-in">
      <div class="flex items-center gap-3">
        <a routerLink="/sales" class="btn-ghost">← Volver</a>
        <h1 class="page-title mb-0">{{ order()!.orderNumber }}</h1>
        <span class="badge" [ngClass]="getStatusClass(order()!.status)">{{ getStatusLabel(order()!.status) }}</span>
      </div>

      <!-- Order info -->
      <div class="glass-card p-4 space-y-3">
        <div class="flex justify-between items-center">
          <span class="text-surface-400 text-sm">Total</span>
          <span class="text-2xl font-black text-white">Bs {{ order()!.total | number:'1.0-2' }}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-surface-400 text-sm">Estado pago</span>
          <span [ngClass]="order()!.paymentStatus === 'PAID' ? 'text-success' : 'text-warning'" class="font-semibold text-sm">
            {{ order()!.paymentStatus === 'PAID' ? '✓ Pagado' : '⏳ Pendiente' }}
          </span>
        </div>
        <div class="flex justify-between">
          <span class="text-surface-400 text-sm">Origen</span>
          <span class="text-sm text-white">{{ order()!.source === 'LIVE' ? '🔴 Live' : '🛒 POS' }}</span>
        </div>
        <div class="flex justify-between">
          <span class="text-surface-400 text-sm">Fecha</span>
          <span class="text-sm text-white">{{ order()!.createdAt | date:'dd/MM/yyyy HH:mm' }}</span>
        </div>
      </div>

      <!-- Customer -->
      <div class="glass-card p-4">
        <h3 class="section-title">Cliente</h3>
        <div *ngIf="order()!.customer" class="space-y-1">
          <p class="font-semibold text-white">{{ order()!.customer!.name || 'Sin nombre' }}</p>
          <p class="text-sm text-surface-400">📱 {{ order()!.customer!.phone }}</p>
        </div>
        <div *ngIf="!order()!.customer" class="text-surface-400 text-sm">Sin cliente asignado</div>

        <!-- Complete customer data -->
        <div *ngIf="editingCustomer()" class="mt-3 space-y-2">
          <input type="text" class="input" placeholder="Nombre" [(ngModel)]="customerName" />
          <input type="text" class="input" placeholder="Ciudad" [(ngModel)]="customerCity" />
          <input type="text" class="input" placeholder="Zona/Barrio" [(ngModel)]="customerZone" />
          <input type="text" class="input" placeholder="Dirección" [(ngModel)]="customerAddress" />
          <select class="input" [(ngModel)]="deliveryMethod">
            <option value="PICKUP">Recojo en tienda</option>
            <option value="DELIVERY">Delivery local</option>
            <option value="SHIPPING">Envío a domicilio</option>
          </select>
          <div class="flex gap-2">
            <button (click)="editingCustomer.set(false)" class="btn-secondary flex-1">Cancelar</button>
            <button (click)="saveCustomerData()" class="btn-primary flex-1">Guardar</button>
          </div>
        </div>
        <button *ngIf="!editingCustomer()" (click)="editingCustomer.set(true)" class="btn-ghost text-xs mt-2">
          ✏ Completar datos
        </button>
      </div>

      <!-- Items -->
      <div class="glass-card p-4">
        <h3 class="section-title">Productos</h3>
        <div class="space-y-2">
          <div *ngFor="let item of order()!.items" class="flex items-center gap-3">
            <div class="flex-1">
              <p class="font-semibold text-white text-sm">{{ item.name }}</p>
              <p class="text-xs text-surface-400">{{ item.quantity }}x · Bs {{ item.unitPrice | number:'1.0-2' }}</p>
            </div>
            <span class="font-bold text-white text-sm">Bs {{ item.totalPrice | number:'1.0-2' }}</span>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex flex-wrap gap-2">
        <button *ngIf="order()!.paymentStatus === 'PENDING'"
          (click)="confirmPaymentModal.set(true)"
          class="btn-primary flex-1 min-w-[150px]"
        >✓ Confirmar pago</button>

        <button *ngIf="order()!.status !== 'CANCELLED' && order()!.status !== 'DELIVERED'"
          (click)="changeStatus(getNextStatus(order()!.status))"
          class="btn-secondary flex-1 min-w-[150px]"
        >→ {{ getNextStatusLabel(order()!.status) }}</button>

        <button *ngIf="order()!.status !== 'CANCELLED'"
          (click)="changeStatus('CANCELLED')"
          class="btn-danger"
        >Cancelar</button>
      </div>
    </div>

    <!-- Payment modal -->
    <div *ngIf="confirmPaymentModal()" class="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-4">
      <div class="glass-card w-full max-w-md p-5 animate-slide-up">
        <h3 class="font-bold text-white mb-4">Confirmar pago</h3>
        <div class="space-y-3 mb-4">
          <div>
            <label class="label">Método de pago</label>
            <select class="input" [(ngModel)]="paymentMethod">
              <option value="QR">QR</option>
              <option value="CASH">Efectivo</option>
              <option value="TRANSFER">Transferencia</option>
            </select>
          </div>
          <div>
            <label class="label">Referencia (opcional)</label>
            <input type="text" class="input" [(ngModel)]="paymentRef" placeholder="Nro. transacción" />
          </div>
        </div>
        <div class="flex gap-2">
          <button (click)="confirmPaymentModal.set(false)" class="btn-secondary flex-1">Cancelar</button>
          <button (click)="doConfirmPayment()" class="btn-primary flex-1">Confirmar</button>
        </div>
      </div>
    </div>
  `,
})
export class OrderDetailComponent implements OnInit {
  @Input() id!: string;
  private apiService = inject(ApiService);

  order = signal<Order | null>(null);
  editingCustomer = signal(false);
  confirmPaymentModal = signal(false);

  customerName = '';
  customerCity = '';
  customerZone = '';
  customerAddress = '';
  deliveryMethod = 'PICKUP';
  paymentMethod = 'QR';
  paymentRef = '';

  ngOnInit() {
    this.apiService.getOrder(this.id).subscribe((order) => {
      this.order.set(order);
      if (order.customer) {
        this.customerName = order.customer.name || '';
        this.customerCity = order.city || '';
        this.customerZone = order.zone || '';
        this.customerAddress = order.address || '';
      }
      this.deliveryMethod = order.deliveryMethod;
    });
  }

  saveCustomerData() {
    this.apiService.updateOrderCustomerData(this.id, {
      city: this.customerCity,
      zone: this.customerZone,
      address: this.customerAddress,
      deliveryMethod: this.deliveryMethod,
    }).subscribe((order) => {
      this.order.set(order);
      this.editingCustomer.set(false);
    });
  }

  doConfirmPayment() {
    this.apiService.confirmPayment(this.id, {
      method: this.paymentMethod,
      amount: this.order()!.total,
      reference: this.paymentRef,
    }).subscribe((order) => {
      this.order.set(order);
      this.confirmPaymentModal.set(false);
    });
  }

  changeStatus(status: string | null) {
    if (!status) return;
    this.apiService.updateOrderStatus(this.id, status).subscribe((order) => this.order.set(order));
  }

  getStatusLabel(s: string) { return ({ PENDING_DATA: 'Pendiente', PAID: 'Pagado', PREPARING: 'Preparando', READY: 'Listo', SHIPPED: 'Enviado', DELIVERED: 'Entregado', NOT_PICKED: 'No recogido', CANCELLED: 'Cancelado' } as any)[s] || s; }
  getStatusClass(s: string) { return ({ PENDING_DATA: 'badge-pending', PAID: 'badge-paid', SHIPPED: 'badge-shipped', CANCELLED: 'badge-cancelled' } as any)[s] || 'badge bg-surface-200/30 text-surface-400'; }
  getNextStatus(s: string) { return ({ PAID: 'PREPARING', PREPARING: 'READY', READY: 'SHIPPED', SHIPPED: 'DELIVERED' } as any)[s] || null; }
  getNextStatusLabel(s: string) { const n = this.getNextStatus(s); return n ? this.getStatusLabel(n) : ''; }
}
