import { Component, signal, HostListener, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { RouterOutlet, RouterLink, Router, NavigationEnd } from '@angular/router';
import { cart } from './services/cart';
import { Sidebar } from './shared/sidebar/sidebar';
import { AuthService } from './services/auth';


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
  readonly accountPopoverOpen = signal(false);
  nomeUsuario = '';

  @ViewChild('appHeader')
  private appHeader?: ElementRef<HTMLElement>;

  @ViewChild('accountContainer')
  private accountContainer?: ElementRef<HTMLElement>;

  private resizeObserver?: ResizeObserver;
  private lastScrollPosition = 0;

  logado = false;

  mensagem = signal('');

  private timeoutMensagem: ReturnType<typeof setTimeout> | undefined;
  private contadorProdutosAdicionados = 0;
  private timeoutAccountPopover: ReturnType<typeof setTimeout> | undefined;

  constructor(private router: Router, private authService: AuthService) {
    this.verificarLogin();

    window.addEventListener('loginAlterado', () => {
      this.verificarLogin();
    });

    window.addEventListener('notificacao', (event: Event) => {
      const evento = event as CustomEvent<string | { tipo: 'carrinho'; quantidade: number }>;

      if (typeof evento.detail === 'string') {
        this.mostrarNotificacao(evento.detail);
      } else if (evento.detail?.tipo === 'carrinho') {
        this.contarProdutosAdicionados(evento.detail.quantidade);
      }
    });

    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.accountPopoverOpen.set(false);
      }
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

    if (this.logado) {
      try {
        const usuario = JSON.parse(localStorage.getItem('usuario') ?? '{}') as { nome?: string };
        this.nomeUsuario = usuario.nome?.trim() || 'Usuário';
      } catch {
        this.nomeUsuario = 'Usuário';
      }
    } else {
      this.nomeUsuario = '';
      this.accountPopoverOpen.set(false);
    }
  }

  sair(): void {
    this.authService.sair();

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

  contarProdutosAdicionados(quantidade: number): void {
    this.contadorProdutosAdicionados += quantidade;

    this.mostrarNotificacao(
      `${this.contadorProdutosAdicionados} ${
        this.contadorProdutosAdicionados === 1
          ? 'produto adicionado ao carrinho.'
          : 'produtos adicionados ao carrinho.'
      }`
    );

    if (this.timeoutMensagem) {
      clearTimeout(this.timeoutMensagem);
    }

    this.timeoutMensagem = setTimeout(() => {
      this.mensagem.set('');
      this.contadorProdutosAdicionados = 0;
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

  abrirAccountPopover(): void {
    if (this.timeoutAccountPopover) {
      clearTimeout(this.timeoutAccountPopover);
      this.timeoutAccountPopover = undefined;
    }
    this.accountPopoverOpen.set(true);
  }

  fecharAccountPopover(): void {
    if (this.timeoutAccountPopover) {
      clearTimeout(this.timeoutAccountPopover);
    }

    this.timeoutAccountPopover = setTimeout(() => {
      this.accountPopoverOpen.set(false);
    }, 180);
  }

  alternarAccountPopover(): void {
    this.accountPopoverOpen.update(aberto => !aberto);
  }

  navegarEResolverConta(rota: string): void {
    this.accountPopoverOpen.set(false);
    this.router.navigate([rota]);
  }

  @HostListener('document:keydown.escape')
  fecharAccountPopoverComEscape(): void {
    this.accountPopoverOpen.set(false);
  }

  @HostListener('document:click', ['$event'])
  fecharAoClicarFora(event: MouseEvent): void {
    if (!this.accountContainer?.nativeElement.contains(event.target as Node)) {
      this.accountPopoverOpen.set(false);
    }
  }
}
