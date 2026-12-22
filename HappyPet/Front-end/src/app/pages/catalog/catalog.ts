import { Component, computed, signal, ElementRef, ViewChild } from '@angular/core';
import { ProductCard, Produto } from '../../components/product-card/product-card';
import { ProductCardSkeleton } from '../../components/product-card-skeleton/product-card-skeleton';
import { cart } from '../../services/cart';
import { ProductsService } from '../../services/products';
import { Router } from '@angular/router';

@Component({
  selector: 'app-catalog',
  imports: [ProductCard, ProductCardSkeleton],
  templateUrl: './catalog.html',
  styleUrl: './catalog.css'
})
export class Catalog {
  @ViewChild('productTrack') productTrack?: ElementRef<HTMLElement>;

  produtos = signal<Produto[]>([]);
  loading = signal(true);
  carregamentoErro = signal('');

  searchTerm = signal('');
  selectedTag = signal('Todas');
  faixaPreco = signal('Todas');
  ordenacao = signal('relevancia');

  tags = computed(() => {
    const categorias = this.produtos().map((produto) => produto.categoria);
    return ['Todas', ...new Set(categorias)];
  });

  produtosFiltrados = computed(() => {
    const termo = this.searchTerm().trim().toLowerCase();
    const tagSelecionada = this.selectedTag();
    const faixa = this.faixaPreco();

    const resultado = this.produtos().filter((produto) => {
      const correspondeTag =
        tagSelecionada === 'Todas' || produto.categoria === tagSelecionada;

      const buscaTexto =
        termo.length === 0 ||
        produto.nome.toLowerCase().includes(termo) ||
        produto.descricao.toLowerCase().includes(termo) ||
        produto.categoria.toLowerCase().includes(termo);

      const correspondePreco =
        faixa === 'Todas' ||
        (faixa === 'ate50' && produto.preco <= 50) ||
        (faixa === '50a100' && produto.preco > 50 && produto.preco <= 100) ||
        (faixa === 'acima100' && produto.preco > 100);

      return correspondeTag && buscaTexto && correspondePreco;
    });

    const ordenado = [...resultado];
    if (this.ordenacao() === 'menor-preco') {
      ordenado.sort((a, b) => a.preco - b.preco);
    } else if (this.ordenacao() === 'maior-preco') {
      ordenado.sort((a, b) => b.preco - a.preco);
    } else if (this.ordenacao() === 'nome') {
      ordenado.sort((a, b) => a.nome.localeCompare(b.nome));
    }

    return ordenado;
  });

  produtosDestaque = computed(() => this.produtos().slice(0, 6));

  constructor(private router: Router, private productsService: ProductsService) {
    void this.carregarProdutos();
  }

  private async carregarProdutos(): Promise<void> {
    this.loading.set(true);
    this.carregamentoErro.set('');

    try {
      this.produtos.set(await this.productsService.listarAsync());
    } catch {
      this.carregamentoErro.set('Não foi possível carregar os produtos. Tente novamente.');
    } finally {
      this.loading.set(false);
    }
  }

  tentarNovamente(): void {
    void this.carregarProdutos();
  }

  rolarProdutos(direcao: number): void {
    this.productTrack?.nativeElement.scrollBy({
      left: direcao * 280,
      behavior: 'smooth'
    });
  }

  atualizarFavorito(produto: Produto): void {
    this.productsService.alternarFavorito(produto.id);
    this.produtos.set(this.productsService.listar());
  }

  adicionarAoCarrinho(produto: Produto): void {
    cart.adicionar(produto, 1);
    console.log('Adicionado ao carrinho:', produto);
  }

  verProduto(produto: Produto): void {
    this.router.navigate(['/product', produto.id]);
  }

  limparFiltros(): void {
    this.searchTerm.set('');
    this.selectedTag.set('Todas');
    this.faixaPreco.set('Todas');
    this.ordenacao.set('relevancia');
  }
}
