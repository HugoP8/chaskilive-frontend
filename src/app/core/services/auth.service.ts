import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { User, ApiResponse } from '../models';

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private readonly TOKEN_KEY = 'chk_token';
  private readonly REFRESH_KEY = 'chk_refresh';
  private readonly USER_KEY = 'chk_user';

  readonly currentUser = signal<User | null>(null);
  readonly isAuthenticated = computed(() => !!this.currentUser());
  readonly isLoading = signal(false);

  get accessToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  initializeAuth() {
    const user = localStorage.getItem(this.USER_KEY);
    const token = this.accessToken;
    if (user && token) {
      this.currentUser.set(JSON.parse(user));
    }
  }

  login(email: string, password: string) {
    this.isLoading.set(true);
    return this.http
      .post<ApiResponse<AuthResponse>>(`${environment.apiUrl}/v1/auth/login`, { email, password })
      .pipe(
        tap((res) => {
          this.setSession(res.data);
          this.isLoading.set(false);
        }),
      );
  }

  register(data: { name: string; email: string; password: string; storeName?: string }) {
    this.isLoading.set(true);
    return this.http
      .post<ApiResponse<AuthResponse>>(`${environment.apiUrl}/v1/auth/register`, data)
      .pipe(
        tap((res) => {
          this.setSession(res.data);
          this.isLoading.set(false);
        }),
      );
  }

  logout() {
    this.http.post(`${environment.apiUrl}/v1/auth/logout`, {}).subscribe();
    this.clearSession();
    this.router.navigate(['/auth/login']);
  }

  getProfile() {
    return this.http
      .get<ApiResponse<User>>(`${environment.apiUrl}/v1/auth/profile`)
      .pipe(tap((res) => this.currentUser.set(res.data)));
  }

  private setSession(auth: AuthResponse) {
    localStorage.setItem(this.TOKEN_KEY, auth.accessToken);
    localStorage.setItem(this.REFRESH_KEY, auth.refreshToken);
    localStorage.setItem(this.USER_KEY, JSON.stringify(auth.user));
    this.currentUser.set(auth.user);
  }

  private clearSession() {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.currentUser.set(null);
  }
}
