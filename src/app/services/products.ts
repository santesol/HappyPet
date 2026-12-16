import { Produto } from '../components/product-card/product-card';

const initialProducts: Produto[] = [
  {
    id: 1,
    nome: 'Coleira Happy',
    descricao: 'Coleira confortável para cães',
    preco: 39.9,
    imagem: 'https://www.petelegante.com.br/media/catalog/product/cache/c7324ab12751d83f0d1eb575fc175080/c/o/coleira-happy-com-pingente-inox-102284.jpg',
    categoria: 'Coleiras',
    favorito: false
  },
  {
    id: 2,
    nome: 'Brinquedo Mordedor',
    descricao: 'Brinquedo resistente para diversão',
    preco: 29.9,
    imagem: 'https://salescdn.net/aiMlXe1yVbzj0vWlc_PESHpcuhw=/adaptive-fit-in/600x0/prod/store/12895/medias/products/brinquedo-mordedor-gira-gira-para-caes-27217041-4c8d-47e2-aab9-ff63d3d3a1fe.webp',
    categoria: 'Brinquedos',
    favorito: false
  },
  {
    id: 3,
    nome: 'Caminha Confort',
    descricao: 'Caminha macia para seu pet',
    preco: 89.9,
    imagem: 'https://http2.mlstatic.com/D_NQ_NP_2X_743759-MLB114261890577_072026-F-cama-pet-caminha-para-ces-gato-quadrada-impermeavel-lavavel.webp',
    categoria: 'Camas',
    favorito: false
  },
  {
    id: 4,
    nome: 'Comedouro Pet',
    descricao: 'Comedouro prático e resistente',
    preco: 49.9,
    imagem: 'https://http2.mlstatic.com/D_NQ_NP_889910-MLA104311629566_012026-O.webp',
    categoria: 'Alimentação',
    favorito: false
  },
  {
    id: 5,
    nome: 'Ração Premium',
    descricao: 'Nutrição completa para o dia a dia',
    preco: 119.9,
    imagem: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR-9DbGAa5RvMX1eXAmeitvf_fbUwzAhAqxm3aHhuMdiQ&s=10',
    categoria: 'Alimentação',
    favorito: false
  },
  {
    id: 6,
    nome: 'Guia para Passeio',
    descricao: 'Guia resistente e confortável para passeios',
    preco: 34.9,
    imagem: 'https://images.petz.com.br/fotos/1676655935788.jpg',
    categoria: 'Coleiras',
    favorito: false
  },
  {
    id: 7,
    nome: 'Arranhador para Gatos',
    descricao: 'Espaço para brincar e cuidar das unhas',
    preco: 79.9,
    imagem: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRPl-Q8aB4dDOAG5i7RYRFbvSGc5p1WwEFT4C6VYUUHzA&s=10',
    categoria: 'Brinquedos',
    favorito: false
  },
  {
    id: 8,
    nome: 'Areia Higiênica',
    descricao: 'Mais praticidade para a higiene do seu gato',
    preco: 24.9,
    imagem: 'https://images.petz.com.br/fotos/20035570000079_1738776215639.jpg',
    categoria: 'Higiene',
    favorito: false
  },
  {
    id: 9,
    nome: 'Bolsa de Transporte',
    descricao: 'Transporte seu pet com conforto e segurança',
    preco: 139.9,
    imagem: 'https://http2.mlstatic.com/D_NQ_NP_2X_939203-MLB119829745067_102026-F-bolsa-transporte-pet-aviao-cabine-caes-gatos-viagem.webp',
    categoria: 'Acessórios',
    favorito: false
  },
  {
    id: 10,
    nome: 'Escova Pet',
    descricao: 'Ajuda a remover pelos soltos com facilidade',
    preco: 19.9,
    imagem: 'https://cobasi.vteximg.com.br/arquivos/ids/200034/Escova-Dupla-HomePet-1.jpg?v=636715588505170000',
    categoria: 'Higiene',
    favorito: false
  }
];

export class ProductsService {

  private produtos: Produto[] = initialProducts;

  constructor() {
    this.carregarFavoritos();
  }

  listar(): Produto[] {
    return this.produtos;
  }

  buscarPorId(id: number): Produto | undefined {
    return this.produtos.find(p => p.id === id);
  }

  alternarFavorito(id: number): void {
    const produto = this.produtos.find(p => p.id === id);

    if (!produto) {
      return;
    }

    produto.favorito = !produto.favorito;

    this.salvarFavoritos();
  }

  listarFavoritos(): Produto[] {
    return this.produtos.filter(produto => produto.favorito);
  }

  listarAsync(): Promise<Produto[]> {
    return Promise.resolve(this.listar());
  }

  buscarPorIdAsync(id: number): Promise<Produto | undefined> {
    return Promise.resolve(this.buscarPorId(id));
  }

  private salvarFavoritos(): void {
    const favoritos = this.produtos
      .filter(produto => produto.favorito)
      .map(produto => produto.id);

    localStorage.setItem(
      'happyPet.favoritos',
      JSON.stringify(favoritos)
    );
  }

  private carregarFavoritos(): void {
    const dados = localStorage.getItem('happyPet.favoritos');

    if (!dados) {
      return;
    }

    try {
      const favoritos: number[] = JSON.parse(dados);

      this.produtos.forEach(produto => {
        produto.favorito = favoritos.includes(produto.id);
      });
    } catch {
      localStorage.removeItem('happyPet.favoritos');
    }
  }
}

export const productsService = new ProductsService();