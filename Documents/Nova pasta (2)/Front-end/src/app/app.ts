import { Component, signal, HostListener, ViewChild, ElementRef, AfterViewInit,inject } from '@angular/core';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { cart } from './services/cart';
import { Sidebar } from './shared/sidebar/sidebar';
import { CatalogSearchService } from './services/catalog-search.service';



@Component({
  selector: 'app-root',

  imports: [RouterOutlet, RouterLink, Sidebar],

  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements AfterViewInit {
  protected readonly title = signal('pet-shop');
  readonly sidebarCollapsed = signal(false);
  readonly mobileSidebarOpen = signal(false);
  readonly headerVisible = signal(true);
  readonly headerHeight = signal(68);
  readonly  searchTerm = inject (CatalogSearchService).searchTerm

  @ViewChild('appHeader')
  private appHeader?: ElementRef<HTMLElement>;

  private resizeObserver?: ResizeObserver;
  private lastScrollPosition = 0;

  logado = false;

  mensagem = signal('');

  private timeoutMensagem: ReturnType<typeof setTimeout> | undefined;

  constructor(private router: Router) {
    this.verificarLogin();

    window.addEventListener('loginAlterado', () => {
      this.verificarLogin();
    });

    window.addEventListener('notificacao', (event: Event) => {
      const evento = event as CustomEvent<string>;

      this.mostrarNotificacao(evento.detail);
    });
  }

  ngAfterViewInit(): void {
    if (!this.appHeader) return;

    const header = this.appHeader.nativeElement;
    this.updateHeaderHeight(header);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.updateHeaderHeight(header));
      this.resizeObserver.observe(header);
    }
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    const currentScroll = Math.max(window.scrollY, 0);

    if (currentScroll <= 10) {
      this.headerVisible.set(true);
    } else if (currentScroll > this.lastScrollPosition + 4) {
      this.headerVisible.set(false);
    } else if (currentScroll < this.lastScrollPosition - 4) {
      this.headerVisible.set(true);
    }

    this.lastScrollPosition = currentScroll;
  }

  private updateHeaderHeight(header: HTMLElement): void {
    const height = Math.ceil(header.getBoundingClientRect().height);
    if (height > 0) {
      this.headerHeight.set(height);
    }
  }

  verificarLogin(): void {
    this.logado = localStorage.getItem('logado') === 'true';
  }

  sair(): void {
    localStorage.removeItem('logado');

    this.logado = false;

    window.dispatchEvent(new Event('loginAlterado'));

    this.mostrarNotificacao('Você saiu da sua conta.');

    this.router.navigate(['/']);
  }

  mostrarNotificacao(texto: string): void {
    this.mensagem.set(texto);

    if (this.timeoutMensagem) {
      clearTimeout(this.timeoutMensagem);
    }

    this.timeoutMensagem = setTimeout(() => {
      this.mensagem.set('');
    }, 3500);
  }

  carrinhoItemCount(): number {
    return cart.totalItems ();
  }

  toggleMobileSidebar(): void {
    this.mobileSidebarOpen.update(open => !open);
  }

  closeMobileSidebar(): void {
    this.mobileSidebarOpen.set(false);
  }
}
