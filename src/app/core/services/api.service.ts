import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse, Product, Customer, Live, Order, Notification } from '../models';

const API = `${environment.apiUrl}/v1`;

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  // ─── Dashboard ───────────────────────
  getDashboard() {
    return this.http.get<ApiResponse<any>>(`${API}/sales/dashboard`).pipe(map((r) => r.data));
  }

  // ─── Live ─────────────────────────────
  getLives() {
    return this.http.get<ApiResponse<Live[]>>(`${API}/live`).pipe(map((r) => r.data));
  }

  getLive(id: string) {
    return this.http.get<ApiResponse<Live>>(`${API}/live/${id}`).pipe(map((r) => r.data));
  }

  getLiveStats(id: string) {
    return this.http.get<ApiResponse<any>>(`${API}/live/${id}/stats`).pipe(map((r) => r.data));
  }

  createLive(data: { title: string; platform?: string; keyword?: string }) {
    return this.http.post<ApiResponse<Live>>(`${API}/live`, data).pipe(map((r) => r.data));
  }

  startLive(id: string) {
    return this.http.patch<ApiResponse<Live>>(`${API}/live/${id}/start`, {}).pipe(map((r) => r.data));
  }

  pauseLive(id: string) {
    return this.http.patch<ApiResponse<Live>>(`${API}/live/${id}/pause`, {}).pipe(map((r) => r.data));
  }

  endLive(id: string) {
    return this.http.patch<ApiResponse<Live>>(`${API}/live/${id}/end`, {}).pipe(map((r) => r.data));
  }

  addLiveProduct(liveId: string, data: any) {
    return this.http
      .post<ApiResponse<any>>(`${API}/live/${liveId}/products`, data)
      .pipe(map((r) => r.data));
  }

  activateLiveProduct(liveId: string, productId: string) {
    return this.http
      .patch<ApiResponse<any>>(`${API}/live/${liveId}/products/${productId}/activate`, {})
      .pipe(map((r) => r.data));
  }

  sellLiveProduct(liveId: string, productId: string, data: any) {
    return this.http
      .post<ApiResponse<Order>>(`${API}/live/${liveId}/products/${productId}/sell`, data)
      .pipe(map((r) => r.data));
  }

  // ─── Sales ────────────────────────────
  getOrders(params?: any) {
    const httpParams = params ? new HttpParams({ fromObject: params }) : undefined;
    return this.http
      .get<ApiResponse<{ orders: Order[]; total: number }>>(`${API}/sales`, { params: httpParams })
      .pipe(map((r) => r.data));
  }

  getOrder(id: string) {
    return this.http.get<ApiResponse<Order>>(`${API}/sales/${id}`).pipe(map((r) => r.data));
  }

  confirmPayment(orderId: string, data: any) {
    return this.http
      .patch<ApiResponse<Order>>(`${API}/sales/${orderId}/confirm-payment`, data)
      .pipe(map((r) => r.data));
  }

  updateOrderStatus(orderId: string, status: string) {
    return this.http
      .patch<ApiResponse<Order>>(`${API}/sales/${orderId}/status`, { status })
      .pipe(map((r) => r.data));
  }

  updateOrderCustomerData(orderId: string, data: any) {
    return this.http
      .patch<ApiResponse<Order>>(`${API}/sales/${orderId}/customer-data`, data)
      .pipe(map((r) => r.data));
  }

  // ─── Inventory ────────────────────────
  getProducts(params?: any) {
    const httpParams = params ? new HttpParams({ fromObject: params }) : undefined;
    return this.http
      .get<ApiResponse<{ products: Product[]; total: number }>>(`${API}/inventory/products`, {
        params: httpParams,
      })
      .pipe(map((r) => r.data));
  }

  getProduct(id: string) {
    return this.http
      .get<ApiResponse<Product>>(`${API}/inventory/products/${id}`)
      .pipe(map((r) => r.data));
  }

  createProduct(data: any) {
    return this.http
      .post<ApiResponse<Product>>(`${API}/inventory/products`, data)
      .pipe(map((r) => r.data));
  }

  updateProduct(id: string, data: any) {
    return this.http
      .put<ApiResponse<Product>>(`${API}/inventory/products/${id}`, data)
      .pipe(map((r) => r.data));
  }

  getLowStock() {
    return this.http
      .get<ApiResponse<Product[]>>(`${API}/inventory/products/low-stock`)
      .pipe(map((r) => r.data));
  }

  getLots() {
    return this.http.get<ApiResponse<any[]>>(`${API}/inventory/lots`).pipe(map((r) => r.data));
  }

  getLocations() {
    return this.http.get<ApiResponse<any[]>>(`${API}/inventory/locations`).pipe(map((r) => r.data));
  }

  // ─── Customers ────────────────────────
  getCustomers(params?: any) {
    const httpParams = params ? new HttpParams({ fromObject: params }) : undefined;
    return this.http
      .get<ApiResponse<{ customers: Customer[]; total: number }>>(`${API}/customers`, {
        params: httpParams,
      })
      .pipe(map((r) => r.data));
  }

  getCustomer(id: string) {
    return this.http
      .get<ApiResponse<Customer>>(`${API}/customers/${id}`)
      .pipe(map((r) => r.data));
  }

  findCustomerByPhone(phone: string) {
    return this.http
      .get<ApiResponse<Customer | null>>(`${API}/customers/phone/${phone}`)
      .pipe(map((r) => r.data));
  }

  createCustomer(data: any) {
    return this.http
      .post<ApiResponse<Customer>>(`${API}/customers`, data)
      .pipe(map((r) => r.data));
  }

  // ─── Logistics ────────────────────────
  getKanban() {
    return this.http
      .get<ApiResponse<any>>(`${API}/logistics/kanban`)
      .pipe(map((r) => r.data));
  }

  getAlerts() {
    return this.http
      .get<ApiResponse<any>>(`${API}/logistics/alerts`)
      .pipe(map((r) => r.data));
  }

  moveOrder(id: string, status: string) {
    return this.http
      .patch<ApiResponse<Order>>(`${API}/logistics/orders/${id}/move`, { status })
      .pipe(map((r) => r.data));
  }

  // ─── Analytics ────────────────────────
  getAnalytics(period?: string) {
    const params = period ? new HttpParams().set('period', period) : undefined;
    return this.http
      .get<ApiResponse<any>>(`${API}/analytics/overview`, { params })
      .pipe(map((r) => r.data));
  }

  getLiveAnalytics() {
    return this.http
      .get<ApiResponse<any[]>>(`${API}/analytics/lives`)
      .pipe(map((r) => r.data));
  }

  getLotAnalytics() {
    return this.http
      .get<ApiResponse<any[]>>(`${API}/analytics/lots`)
      .pipe(map((r) => r.data));
  }

  // ─── Notifications ────────────────────
  getNotifications() {
    return this.http
      .get<ApiResponse<Notification[]>>(`${API}/notifications`)
      .pipe(map((r) => r.data));
  }
}
