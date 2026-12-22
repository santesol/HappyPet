import { Component } from '@angular/core';

import { cart, CarrinhoItem } from '../../services/cart';

import { CurrencyPipe } from '@angular/common';

import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { API_URL } from '../../services/api';

@Component({
  selector: 'app-cart',

  imports: [CurrencyPipe],

  templateUrl: './cart.html',

  styleUrl: './cart.css',
})
export class CartPage {
  items: CarrinhoItem[] = [];
  finalizando = false;

  constructor(private router: Router, private http: HttpClient) {
    this.reload();
  }

  reload(): void {
    this.items = cart.listar();
  }

  incrementar(item: CarrinhoItem): void {
    cart.adicionar(item.produto, 1);

    this.reload();
  }

  decrementar(item: CarrinhoItem): void {
    cart.alterarQuantidade(item.produto.id, item.quantidade - 1);

    this.reload();
  }

  remover(item: CarrinhoItem): void {
    cart.remover(item.produto.id);

    this.reload();
  }

  subtotal(): number {
    return cart.subtotal();
  }

  async finalizar(): Promise<void> {
    const token = localStorage.getItem('access_token');

    if (!token) {
      window.dispatchEvent(
        new CustomEvent('notificacao', {
          detail: 'Você precisa fazer login para finalizar a compra.',
        }),
      );

      this.router.navigate(['/login']);

      return;
    }

    if (this.items.length === 0) {
      window.dispatchEvent(
        new CustomEvent('notificacao', {
          detail: 'Seu carrinho está vazio.',
        }),
      );

      return;
    }

    const total = this.subtotal();

    const confirmar = confirm(`Deseja finalizar a compra no valor de R$ ${total.toFixed(2)}?`);

    if (!confirmar) {
      return;
    }

    this.finalizando = true;
    try {
      const resposta = await firstValueFrom(
        this.http.post<{ pedido: { _id: string } }>(
          `${API_URL}/pedidos`,
          {
            itens: this.items.map(({ produto, quantidade }) => ({
              produtoId: produto.id,
              quantidade,
            })),
          },
          { headers: { Authorization: `Bearer ${token}` } },
        ),
      );

      localStorage.setItem('ultimoPedido', resposta.pedido._id);
      cart.limpar();
      this.reload();
      this.router.navigate(['/pedido-confirmado']);
    } catch (erro) {
      const mensagem = (erro as { error?: { message?: string | string[] } })
        .error?.message;
      window.dispatchEvent(
        new CustomEvent('notificacao', {
          detail: Array.isArray(mensagem)
            ? mensagem[0]
            : mensagem || 'Não foi possível registrar o pedido. Tente novamente.',
        }),
      );
    } finally {
      this.finalizando = false;
    }
  }
}
