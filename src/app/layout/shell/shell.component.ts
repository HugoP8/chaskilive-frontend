import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { HeaderComponent } from '../header/header.component';
import { MobileNavComponent } from '../mobile-nav/mobile-nav.component';
import { SocketService } from '../../core/services/socket.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, HeaderComponent, MobileNavComponent],
  template: `
    <div class="flex h-dvh overflow-hidden bg-surface">
      <!-- Sidebar (desktop) -->
      <app-sidebar
        class="hidden md:flex"
        [collapsed]="sidebarCollapsed()"
        (toggleCollapse)="sidebarCollapsed.set(!sidebarCollapsed())"
      />

      <!-- Main content -->
      <div class="flex-1 flex flex-col overflow-hidden">
        <app-header [sidebarCollapsed]="sidebarCollapsed()" />

        <main class="flex-1 overflow-y-auto">
          <div class="p-4 md:p-6 pb-24 md:pb-6 max-w-[1600px] mx-auto">
            <router-outlet />
          </div>
        </main>
      </div>

      <!-- Mobile bottom nav -->
      <app-mobile-nav class="md:hidden" />
    </div>
  `,
})
export class ShellComponent {
  private socketService = inject(SocketService);
  private authService = inject(AuthService);

  sidebarCollapsed = signal(false);

  constructor() {
    if (this.authService.isAuthenticated()) {
      this.socketService.connect();
    }
  }
}
