import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models';

const API = `${environment.apiUrl}/v1/admin`;

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private http = inject(HttpClient);

  // Dashboard
  getDashboard() {
    return this.http.get<ApiResponse<any>>(`${API}/dashboard`).pipe(map((r) => r.data));
  }

  getRevenueAnalytics() {
    return this.http.get<ApiResponse<any>>(`${API}/analytics/revenue`).pipe(map((r) => r.data));
  }

  getStoreAnalytics() {
    return this.http.get<ApiResponse<any>>(`${API}/analytics/stores`).pipe(map((r) => r.data));
  }

  // Users
  getUsers(params?: any) {
    const httpParams = params ? new HttpParams({ fromObject: params }) : undefined;
    return this.http.get<ApiResponse<any>>(`${API}/users`, { params: httpParams }).pipe(map((r) => r.data));
  }

  // Stores
  getStores(params?: any) {
    const httpParams = params ? new HttpParams({ fromObject: params }) : undefined;
    return this.http.get<ApiResponse<any>>(`${API}/stores`, { params: httpParams }).pipe(map((r) => r.data));
  }

  getStore(id: string) {
    return this.http.get<ApiResponse<any>>(`${API}/stores/${id}`).pipe(map((r) => r.data));
  }

  getStoreSubscription(id: string) {
    return this.http.get<ApiResponse<any>>(`${API}/stores/${id}/subscription`).pipe(map((r) => r.data));
  }

  rescueStore(id: string) {
    return this.http.patch<ApiResponse<any>>(`${API}/stores/${id}/rescue`, {}).pipe(map((r) => r.data));
  }

  // Subscriptions
  getSubscriptions(params?: any) {
    const httpParams = params ? new HttpParams({ fromObject: params }) : undefined;
    return this.http.get<ApiResponse<any>>(`${API}/subscriptions`, { params: httpParams }).pipe(map((r) => r.data));
  }

  activateSubscription(data: {
    storeId: string;
    plan: string;
    paymentReference?: string;
    paymentMethod?: string;
    notes?: string;
    linkedLiveId?: string;
  }) {
    return this.http.post<ApiResponse<any>>(`${API}/subscriptions/activate`, data).pipe(map((r) => r.data));
  }

  cancelSubscription(storeId: string, reason: string) {
    return this.http.post<ApiResponse<any>>(`${API}/subscriptions/${storeId}/cancel`, { reason }).pipe(map((r) => r.data));
  }

  // Data retention
  getAtRiskStores() {
    return this.http.get<ApiResponse<any>>(`${API}/data-retention`).pipe(map((r) => r.data));
  }
}
