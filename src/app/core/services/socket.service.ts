import { Injectable, inject, OnDestroy } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Subject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class SocketService implements OnDestroy {
  private authService = inject(AuthService);
  private socket: Socket | null = null;

  private events$ = new Subject<{ event: string; data: any }>();

  connect() {
    if (this.socket?.connected) return;

    const token = this.authService.accessToken;
    if (!token) return;

    this.socket = io(`${environment.wsUrl}/events`, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    this.socket.on('connect', () => {
      console.log('[Socket] Connected:', this.socket?.id);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('[Socket] Disconnected:', reason);
    });

    // Forward all events
    this.socket.onAny((event: string, data: any) => {
      this.events$.next({ event, data });
    });
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
  }

  on(event: string) {
    return new Subject<any>();
  }

  joinLive(liveId: string) {
    this.socket?.emit('join:live', { liveId });
  }

  leaveLive(liveId: string) {
    this.socket?.emit('leave:live', { liveId });
  }

  get events() {
    return this.events$.asObservable();
  }

  get isConnected(): boolean {
    return this.socket?.connected ?? false;
  }

  ngOnDestroy() {
    this.disconnect();
    this.events$.complete();
  }
}
