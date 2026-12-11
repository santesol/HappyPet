import { Component, computed, signal, ElementRef, ViewChild, inject} from '@angular/core';
import { ProductCard, Produto } from '../../components/product-card/product-card';
import { cart } from '../../services/cart';
import { productsService } from '../../services/products';
import { Router } from '@angular/router';
import { CatalogSearchService } from '../../services/catalog-search.service';
@Component({
  selector: 'app-catalog',
  imports: [ProductCard],
  templateUrl: './catalog.html',
  styleUrl: './catalog.css'
})
export class Catalog {
  @ViewChild('productTrack') productTrack?: ElementRef<HTMLElement>;

  produtos = signal<Produto[]>(productsService.listar());
  readonly searchTerm = inject (CatalogSearchService).searchTerm;
  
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

  constructor(private router: Router
  ) {}

  rolarProdutos(direcao: number): void {
    this.productTrack?.nativeElement.scrollBy({
      left: direcao * 280,
      behavior: 'smooth'
    });
  }

  atualizarFavorito(produto: Produto): void {
    productsService.alternarFavorito(produto.id);
    this.produtos.set(productsService.listar());
  }

  adicionarAoCarrinho(produto: Produto): void {
    const sucesso = cart.adicionar(produto, 1);

  window.dispatchEvent(
    new CustomEvent('notificacao', {
      detail: sucesso
        ? 'Produto adicionado ao carrinho! 🐾'
        : 'Estoque insuficiente para este produto.'
    })
  );

  this.produtos.set([...productsService.listar()]);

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
