import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgFor } from '@angular/common';

@Component({
  selector: 'app-mobile-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NgFor],
  template: `
    <nav class="mobile-nav">
      <a
        *ngFor="let item of navItems"
        [routerLink]="item.route"
        routerLinkActive="text-brand-400"
        class="flex flex-col items-center gap-0.5 px-3 py-1.5 text-surface-400 transition-colors"
      >
        <span class="text-xl">{{ item.icon }}</span>
        <span class="text-[10px] font-medium">{{ item.label }}</span>
      </a>
    </nav>
  `,
})
export class MobileNavComponent {
  navItems = [
    { icon: '🏠', label: 'Inicio', route: '/dashboard' },
    { icon: '🔴', label: 'Live', route: '/live' },
    { icon: '🛒', label: 'Ventas', route: '/sales' },
    { icon: '📦', label: 'Stock', route: '/inventory' },
    { icon: '🚚', label: 'Logística', route: '/logistics' },
  ];
}
