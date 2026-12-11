import { Produto } from '../components/product-card/product-card';

const initialProducts: Produto[] = [
  {
    id: 1,
    nome: 'Coleira Happy',
    descricao: 'Coleira confortável para cães',
    preco: 39.9,
    imagem: 'https://www.petelegante.com.br/media/catalog/product/cache/c7324ab12751d83f0d1eb575fc175080/c/o/coleira-happy-com-pingente-inox-102284.jpg',
    categoria: 'Coleiras',
    favorito: false,
    estoque: 10
  },
  {
    id: 2,
    nome: 'Brinquedo Mordedor',
    descricao: 'Brinquedo resistente para diversão',
    preco: 29.9,
    imagem: 'https://salescdn.net/aiMlXe1yVbzj0vWlc_PESHpcuhw=/adaptive-fit-in/600x0/prod/store/12895/medias/products/brinquedo-mordedor-gira-gira-para-caes-27217041-4c8d-47e2-aab9-ff63d3d3a1fe.webp',
    categoria: 'Brinquedos',
    favorito: false,
    estoque: 10
  },
  {
    id: 3,
    nome: 'Caminha Confort',
    descricao: 'Caminha macia para seu pet',
    preco: 89.9,
    imagem: 'https://http2.mlstatic.com/D_NQ_NP_2X_743759-MLB114261890577_072026-F-cama-pet-caminha-para-ces-gato-quadrada-impermeavel-lavavel.webp',
    categoria: 'Camas',
    favorito: false,
    estoque: 10
  },
  {
    id: 4,
    nome: 'Comedouro Pet',
    descricao: 'Comedouro prático e resistente',
    preco: 49.9,
    imagem: 'https://http2.mlstatic.com/D_NQ_NP_889910-MLA104311629566_012026-O.webp',
    categoria: 'Alimentação',
    favorito: false,
    estoque: 10
  },
  {
    id: 5,
    nome: 'Ração Golden para Cães Adultos Sabor Frango e Carne',
    descricao: 'Nutrição completa para o dia a dia',
    preco: 159.99,
    imagem: 'https://images.petz.com.br/fotos/10002310000032_1796738562117.jpg',
    categoria: 'Alimentação',
    favorito: false,
    estoque: 10
  },
  {
    id: 6,
    nome: 'Guia para Passeio',
    descricao: 'Guia resistente e confortável para passeios',
    preco: 34.9,
    imagem: 'https://images.petz.com.br/fotos/1676655935788.jpg',
    categoria: 'Coleiras',
    favorito: false,
    estoque: 10
  },
  {
    id: 7,
    nome: 'Arranhador para Gatos',
    descricao: 'Espaço para brincar e cuidar das unhas',
    preco: 79.9,
    imagem: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRPl-Q8aB4dDOAG5i7RYRFbvSGc5p1WwEFT4C6VYUUHzA&s=10',
    categoria: 'Brinquedos',
    favorito: false,
    estoque: 10
  },
  {
    id: 8,
    nome: 'Areia Higiênica',
    descricao: 'Mais praticidade para a higiene do seu gato',
    preco: 24.9,
    imagem: 'https://images.petz.com.br/fotos/20035570000079_1738776215639.jpg',
    categoria: 'Higiene',
    favorito: false,
    estoque: 10
  },
  {
    id: 9,
    nome: 'Bolsa de Transporte',
    descricao: 'Transporte seu pet com conforto e segurança',
    preco: 139.9,
    imagem: 'https://http2.mlstatic.com/D_NQ_NP_2X_939203-MLB119829745067_102026-F-bolsa-transporte-pet-aviao-cabine-caes-gatos-viagem.webp',
    categoria: 'Acessórios',
    favorito: false,
    estoque: 10
  },
  {
    id: 10,
    nome: 'Escova Pet',
    descricao: 'Ajuda a remover pelos soltos com facilidade',
    preco: 19.9,
    imagem: 'https://cobasi.vteximg.com.br/arquivos/ids/200034/Escova-Dupla-HomePet-1.jpg?v=636715588505170000',
    categoria: 'Higiene',
    favorito: false,
    estoque: 10
  },
  {
    id: 11,
    nome:'Fantasia Juba de Leão',
    descricao: 'Para seu gato',
    preco: 37.99,
    imagem: 'https://images.petz.com.br/fotos/1672837480747.jpg',
    categoria: 'Acessórios',
    favorito: false,
    estoque: 10
  },
  {
    id: 12,
    nome: 'Ração  Reino das Aves Gold Mix',
    descricao: 'Reino das Aves',
    preco: 8.59,
    imagem:'https://images.petz.com.br/fotos/40013030000812_1730811259880.jpg',
    categoria: 'Alimentos',
    favorito: false,
    estoque: 10
  },
  {
    id: 13,
    nome: 'Gaiola Bragança Branca com Bandeja',
    descricao: 'Bragança',
    preco: 889.99,
    imagem: 'https://images.petz.com.br/fotos/40014080000667_1746725997039.jpg',
    categoria: 'Aves',
    favorito: false,
    estoque: 10
  },
  {
     id: 14,
    nome: 'Gaiola Bragança Branca com Bandeja',
    descricao: 'Acessórios',
    preco: 35.99,
    imagem: 'https://images.petz.com.br/fotos/1670525383029.jpg',
    categoria: 'Aves',
    favorito: false,
    estoque: 10
  },
  {
    id: 15,
    nome: 'Ração Alcon Basic Tabsal para Peixe',
    descricao: 'Alcon Pet',
    preco: 26.99,
    imagem: 'https://images.petz.com.br/fotos/1656701807894.jpg',
    categoria: 'Alimentos',
    favorito: false,
    estoque: 10
  },
  {
    id: 16,
    nome: 'Aquário Ocean Tech Nano Preto',
    descricao: 'Ocean Tech',
    preco: 519.99,
    imagem: 'https://images.petz.com.br/fotos/30020070000441_1754049067042.jpg',
    categoria: 'Água salgada',
    favorito: false,
    estoque: 10
  },
  {
     id: 17,
    nome: 'Teste Alcon Peixes Amônia Tóxica Salgada',
    descricao: 'Tratamento pra água',
    preco: 109.99,
    imagem: 'https://images.petz.com.br/fotos/1459776058259.jpg',
    categoria: 'Água salgada',
    favorito: false,
    estoque: 10
  },
  {
    id: 18,
    nome: 'Alimento Supra Funny Bunny Delícias da Horta para Roedores',
    descricao: 'Ração para coelhos',
    preco: 21.99,
    imagem: 'https://images.petz.com.br/fotos/1626379061364.jpg',
    categoria: 'Alimentos',
    favorito: false,
    estoque: 10 
  },
  {
    id: 19,
    nome: 'Cercado Zam Peres com Soft 2 Andares ',
    descricao: 'Para Roedores',
    preco: 578.99,
    imagem: 'https://images.petz.com.br/fotos/40014170000784_1772641887111.jpg',
    categoria: 'Acessórios',
    favorito: false,
    estoque: 10
  },
  {
    id: 20,
    nome: 'Ração Extrusada Megazoo',
    descricao: 'Para Tartarugas',
    preco: 138.99,
    imagem:'https://images.petz.com.br/fotos/1597778755430.jpg',
    categoria:'',
    favorito: false,
    estoque:10
  },
  {
    id: 21,
    nome: 'Medicamento Labcon Tartaruga Reptovit',
    descricao: 'Para Tartarugas',
    preco: 29.99,
    imagem:'https://images.petz.com.br/fotos/1454964175045.jpg',
    categoria:'',
    favorito: false,
    estoque:10
  },
  {
      id: 22,
    nome: 'Regata Zooz Pets Snoopy Arretado Amarela',
    descricao: 'Para Cães',
    preco: 69.99,
    imagem:'https://images.petz.com.br/fotos/1664223012072.jpg',
    categoria:'Acessórios',
    favorito: false,
    estoque:10
  },
  {
      id: 23,
    nome: 'Coleira para Gato ',
    descricao: 'Gatos',
    preco: 9.99,
    imagem:'https://amepettatix.vtexassets.com/arquivos/ids/195541-1600-auto?v=639130852414300000&width=1600&height=auto&aspect=true',
    categoria:'Acessórios',
    favorito: false,
    estoque:10
  },
  {
      id: 24,
    nome: 'Gaiola Hamster Terrário com Roda',
    descricao: 'Conforto para seu Hamster',
    preco: 332.99,
    imagem:'https://http2.mlstatic.com/D_NQ_NP_2X_889452-MLB116775916243_082026-F-gaiola-hamster-terrario-com-roda-habitat-completo-roedores.webp',
    categoria:'Acessórios',
    favorito: false,
    estoque:10
  }
  
];

export class ProductsService {

  private produtos: Produto[] = initialProducts;

  constructor() {
    this.carregarEstoque();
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
 
 private estoqueKey = 'happyPet.estoque';
 private carregarEstoque(): void {
  try {
    const dados = localStorage.getItem(this.estoqueKey);

    if (dados) {
      const estoqueSalvo = JSON.parse(dados);

      this.produtos.forEach(produto => {
        const quantidade = estoqueSalvo[produto.id];

        if (
          typeof quantidade === 'number' &&
          Number.isFinite(quantidade) &&
          quantidade >= 0
        ) {
          produto.estoque = quantidade;
        }
      });
    }

    this.salvarEstoque();

  } catch {
    this.salvarEstoque();
  }
}

private salvarEstoque(): void {
  const estoque: Record<number, number> = {};

  this.produtos.forEach(produto => {
    estoque[produto.id] = produto.estoque;
  });

  localStorage.setItem(this.estoqueKey, JSON.stringify(estoque));
}

ajustarEstoque(id: number, variacao: number): boolean {
  const produto = this.buscarPorId(id);

  if (!produto || !Number.isFinite(variacao)) {
    return false;
  }

  const novoEstoque = produto.estoque + variacao;

  if (novoEstoque < 0) {
    return false;
  }

  produto.estoque = novoEstoque;

  this.salvarEstoque();

  return true;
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