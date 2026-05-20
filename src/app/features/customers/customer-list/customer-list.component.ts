import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgFor, NgIf, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { Customer } from '../../../core/models';

@Component({
  selector: 'app-customer-list',
  standalone: true,
  imports: [RouterLink, NgFor, NgIf, DecimalPipe, FormsModule],
  template: `
    <div class="space-y-4 animate-fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-title">Clientes</h1>
          <p class="text-surface-400 text-sm">{{ total() }} clientes registrados</p>
        </div>
      </div>

      <input type="search" class="input" placeholder="Buscar por nombre o teléfono..." [(ngModel)]="searchQuery" (input)="onSearch()" />

      <div *ngIf="loading()" class="space-y-2">
        <div *ngFor="let i of [1,2,3,4,5]" class="skeleton h-16 rounded-xl"></div>
      </div>

      <div *ngIf="!loading()" class="glass-card divide-y divide-surface-100/40">
        <a *ngFor="let customer of customers()" [routerLink]="['/customers', customer.id]"
          class="flex items-center gap-3 px-4 py-3 hover:bg-surface-100/30 transition-colors block"
        >
          <div class="w-10 h-10 rounded-full bg-gradient-brand flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {{ (customer.name || customer.phone)[0].toUpperCase() }}
          </div>
          <div class="flex-1 min-w-0">
            <p class="font-semibold text-white text-sm">{{ customer.name || 'Sin nombre' }}</p>
            <p class="text-xs text-surface-400">📱 {{ customer.phone }}</p>
          </div>
          <div class="text-right">
            <p class="text-sm font-bold text-white">Bs {{ customer.totalSpent | number:'1.0-0' }}</p>
            <p class="text-xs text-surface-400">{{ customer.totalOrders }} pedidos</p>
          </div>
        </a>

        <div *ngIf="customers().length === 0" class="py-12 text-center text-surface-400">
          <p class="text-3xl mb-2">👥</p>
          <p>No se encontraron clientes</p>
        </div>
      </div>
    </div>
  `,
})
export class CustomerListComponent implements OnInit {
  private apiService = inject(ApiService);

  customers = signal<Customer[]>([]);
  total = signal(0);
  loading = signal(true);
  searchQuery = '';
  private _timer: any;

  ngOnInit() { this.loadCustomers(); }

  loadCustomers() {
    this.loading.set(true);
    const params: any = { limit: 50 };
    if (this.searchQuery) params.search = this.searchQuery;

    this.apiService.getCustomers(params).subscribe({
      next: (data) => {
        this.customers.set(data.customers);
        this.total.set(data.total);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onSearch() {
    clearTimeout(this._timer);
    this._timer = setTimeout(() => this.loadCustomers(), 350);
  }
}
