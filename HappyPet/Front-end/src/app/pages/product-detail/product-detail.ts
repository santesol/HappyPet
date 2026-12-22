import { Component, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductsService } from '../../services/products';
import { Produto } from '../../components/product-card/product-card';
import { cart } from '../../services/cart';
import { CurrencyPipe } from '@angular/common';
import { ProductDetailSkeleton } from './product-detail-skeleton';

@Component({
  selector: 'app-product-detail',
  imports: [CurrencyPipe, ProductDetailSkeleton],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css',
})
export class ProductDetail {
  produto?: Produto;
  quantidade = 1;
  imagemSelecionada = '';
  adicionando = false;
  private timeoutFeedback?: ReturnType<typeof setTimeout>;

  loading = signal(true);
  carregamentoErro = signal('');

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productsService: ProductsService,
  ) {
    void this.carregarProduto();
  }

  private async carregarProduto(): Promise<void> {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loading.set(true);
    this.carregamentoErro.set('');

    try {
      const produto = await this.productsService.buscarPorIdAsync(id);

      if (!produto) {
        this.loading.set(false);
        this.router.navigate(['/']);
        return;
      }

      this.produto = produto;
      this.imagemSelecionada = produto.imagem;
    } catch {
      this.carregamentoErro.set('Não foi possível carregar os detalhes do produto.');
    } finally {
      this.loading.set(false);
    }
  }

  alterarQuantidade(valor: number): void {
    this.quantidade = Math.max(1, this.quantidade + valor);
  }

  selecionarImagem(imagem: string): void {
    this.imagemSelecionada = imagem;
  }

  alternarFavorito(): void {
    if (!this.produto) return;

    this.productsService.alternarFavorito(this.produto.id);
    this.produto = this.productsService.buscarPorId(this.produto.id);

    window.dispatchEvent(
      new CustomEvent('notificacao', {
        detail: this.produto?.favorito
          ? 'Produto adicionado aos favoritos.'
          : 'Produto removido dos favoritos.',
      })
    );
  }

  adicionarAoCarrinho(): void {
    if (!this.produto) return;

    const quantidadeAdicionada = this.quantidade;

    cart.adicionar(this.produto, quantidadeAdicionada);
    this.adicionando = true;

    if (this.timeoutFeedback) {
      clearTimeout(this.timeoutFeedback);
    }

    this.timeoutFeedback = setTimeout(() => {
      this.adicionando = false;
      this.quantidade = 1;
    }, 900);

    window.dispatchEvent(
      new CustomEvent('notificacao', {
        detail: { tipo: 'carrinho', quantidade: quantidadeAdicionada },
      })
    );
  }

  comprar(): void {
    this.adicionarAoCarrinho();
    this.router.navigate(['/cart']);
  }

  voltarAoCatalogo(): void {
    this.router.navigate(['/']);
  }

  tentarNovamente(): void {
    void this.carregarProduto();
  }
}
