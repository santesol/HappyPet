import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Produto } from '../components/product-card/product-card';
import { API_URL } from './api';

type ProdutoApi = Omit<Produto, 'id' | 'favorito'> & {
  _id?: number;
  id?: number;
};

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private produtos: Produto[] = [];

  constructor(private readonly http: HttpClient) {}

  listar(): Produto[] {
    return this.produtos;
  }

  buscarPorId(id: number): Produto | undefined {
    return this.produtos.find((produto) => produto.id === id);
  }

  alternarFavorito(id: number): void {
    const produto = this.buscarPorId(id);
    if (!produto) return;

    produto.favorito = !produto.favorito;
    this.salvarFavoritos();
  }

  listarFavoritos(): Produto[] {
    return this.produtos.filter((produto) => produto.favorito);
  }

  async listarAsync(): Promise<Produto[]> {
    const dados = await firstValueFrom(
      this.http.get<ProdutoApi[]>(`${API_URL}/produtos`),
    );
    const favoritos = this.carregarFavoritos();
    this.produtos = dados.map((produto) => this.normalizar(produto, favoritos));
    return this.produtos;
  }

  async buscarPorIdAsync(id: number): Promise<Produto | undefined> {
    const produtoEmCache = this.buscarPorId(id);
    if (produtoEmCache) return produtoEmCache;

    const dado = await firstValueFrom(
      this.http.get<ProdutoApi>(`${API_URL}/produtos/${id}`),
    );
    const produto = this.normalizar(dado, this.carregarFavoritos());
    this.produtos = [...this.produtos.filter((item) => item.id !== produto.id), produto];
    return produto;
  }

  private normalizar(produto: ProdutoApi, favoritos: number[]): Produto {
    const id = Number(produto._id ?? produto.id);
    if (!Number.isSafeInteger(id) || id < 1) {
      throw new Error('A API retornou um produto sem ID válido.');
    }

    return {
      id,
      nome: produto.nome,
      descricao: produto.descricao,
      preco: Number(produto.preco),
      imagem: produto.imagem,
      categoria: produto.categoria,
      favorito: favoritos.includes(id),
    };
  }

  private salvarFavoritos(): void {
    const favoritos = this.produtos
      .filter((produto) => produto.favorito)
      .map((produto) => produto.id);
    localStorage.setItem('happyPet.favoritos', JSON.stringify(favoritos));
  }

  private carregarFavoritos(): number[] {
    try {
      const dados = localStorage.getItem('happyPet.favoritos');
      const favoritos: unknown = dados ? JSON.parse(dados) : [];
      return Array.isArray(favoritos)
        ? favoritos.filter((id): id is number => Number.isSafeInteger(id))
        : [];
    } catch {
      localStorage.removeItem('happyPet.favoritos');
      return [];
    }
  }
}