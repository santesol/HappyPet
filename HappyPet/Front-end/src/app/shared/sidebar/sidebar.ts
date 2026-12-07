import { Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  readonly collapsed = input(false);
  readonly mobileOpen = input(false);
  readonly headerVisible = input(true);
  readonly headerHeight = input(68);
  readonly logado = input(false);
  readonly cartCount = input(0);

  readonly collapseToggle = output<void>();
  readonly navigationSelected = output<void>();
  readonly logout = output<void>();

  toggleCollapsed(): void {
    this.collapseToggle.emit();
  }

  selectNavigation(): void {
    this.navigationSelected.emit();
  }

  sair(): void {
    this.logout.emit();
  }

  notificarLogin(): void {
  window.dispatchEvent(
    new CustomEvent('notificacao', {
      detail: 'Você precisa estar logado para acessar sua conta! 🐾',
    })
  );
}
}
