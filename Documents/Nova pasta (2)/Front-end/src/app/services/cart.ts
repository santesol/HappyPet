import { Produto } from '../components/product-card/product-card';
import { productsService } from './products';
import { cart } from '../../services/cart';
import type { CarrinhoItem } from '../../services/cart';

export interface CarrinhoItem {
  produto: Produto;
  quantidade: number;
}

const STORAGE_KEY = 'happyPet.carrinho';

export class CarrinhoService {
  private items: CarrinhoItem[] = [];

  constructor() {
    this.hydrate();
  }

  private hydrate(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);

      if (raw) {
        const dados = JSON.parse(raw) as CarrinhoItem[];

        this.items = dados
          .filter(item => item && item.produto && item.quantidade > 0)
          .map(item => ({
            produto:
              productsService.buscarPorId(item.produto.id) ??
              item.produto,
            quantidade: Math.floor(item.quantidade)
          }));
      }
    } catch {
      this.items = [];
    }
  }

  private persist(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
  }

  listar(): CarrinhoItem[] {
    return this.items;
  }

  // ADICIONAR PRODUTO
  adicionar(produto: Produto, quantidade = 1): boolean {
    const qtd = Math.floor(quantidade);

    if (!Number.isFinite(qtd) || qtd <= 0) {
      return false;
    }

    const produtoAtual = productsService.buscarPorId(produto.id);

    if (!produtoAtual) {
      return false;
    }

    // Verifica e diminui o estoque
    const estoqueAtualizado = productsService.ajustarEstoque(
      produtoAtual.id,
      -qtd
    );

    if (!estoqueAtualizado) {
      return false;
    }

    const idx = this.items.findIndex(
      item => item.produto.id === produtoAtual.id
    );

    if (idx >= 0) {
      this.items[idx].quantidade += qtd;
    } else {
      this.items.push({
        produto: produtoAtual,
        quantidade: qtd
      });
    }

    this.persist();

    return true;
  }

  // ALTERAR QUANTIDADE
  alterarQuantidade(produtoId: number, quantidade: number): boolean {
    const idx = this.items.findIndex(
      item => item.produto.id === produtoId
    );

    if (idx < 0 || !Number.isFinite(quantidade)) {
      return false;
    }

    const novaQuantidade = Math.max(0, Math.floor(quantidade));
    const quantidadeAtual = this.items[idx].quantidade;

    const diferenca = novaQuantidade - quantidadeAtual;

    // Se aumentar a quantidade, verifica o estoque
    if (diferenca > 0) {
      const sucesso = productsService.ajustarEstoque(
        produtoId,
        -diferenca
      );

      if (!sucesso) {
        return false;
      }
    }

    // Se diminuir, devolve a diferença ao estoque
    if (diferenca < 0) {
      productsService.ajustarEstoque(
        produtoId,
        Math.abs(diferenca)
      );
    }

    if (novaQuantidade === 0) {
      this.items.splice(idx, 1);
    } else {
      this.items[idx].quantidade = novaQuantidade;
    }

    this.persist();

    return true;
  }

  // REMOVER PRODUTO E DEVOLVER ESTOQUE
  remover(produtoId: number): void {
    const item = this.items.find(
      item => item.produto.id === produtoId
    );

    if (item) {
      productsService.ajustarEstoque(
        produtoId,
        item.quantidade
      );
    }

    this.items = this.items.filter(
      item => item.produto.id !== produtoId
    );

    this.persist();
  }

  // LIMPAR CARRINHO
  // Por padrão, devolve o estoque.
  // Na finalização da compra, usar limpar(false).
  limpar(restaurarEstoque = true): void {
    if (restaurarEstoque) {
      this.items.forEach(item => {
        productsService.ajustarEstoque(
          item.produto.id,
          item.quantidade
        );
      });
    }

    this.items = [];

    this.persist();
  }

  subtotal(): number {
    return this.items.reduce(
      (total, item) =>
        total + item.produto.preco * item.quantidade,
      0
    );
  }

  totalItems(): number {
    return this.items.reduce(
      (total, item) => total + item.quantidade,
      0
    );
  }
}
