import { Component } from '@angular/core';
import { ProductCard, Produto } from '../../components/product-card/product-card';
import { ProductsService } from '../../services/products';
import { cart } from '../../services/cart';
import { Router } from '@angular/router';

@Component({
  selector: 'app-favoritos',
  imports: [ProductCard],
  templateUrl: './favoritos.html',
  styleUrl: './favoritos.css'
})
export class Favoritos {

  produtos: Produto[] = [];

  constructor(public router: Router, private productsService: ProductsService) {
    void this.carregarFavoritos();
  }

  async carregarFavoritos(): Promise<void> {
    try {
      await this.productsService.listarAsync();
      this.produtos = this.productsService.listarFavoritos();
    } catch {
      window.dispatchEvent(
        new CustomEvent('notificacao', {
          detail: 'Não foi possível carregar os produtos favoritos.',
        }),
      );
    }
  }

  atualizarFavorito(produto: Produto): void {
    this.productsService.alternarFavorito(produto.id);
    this.produtos = this.productsService.listarFavoritos();
  }

  adicionarAoCarrinho(produto: Produto): void {
    cart.adicionar(produto, 1);
  }

  verProduto(produto: Produto): void {
    this.router.navigate(['/product', produto.id]);
  }
}