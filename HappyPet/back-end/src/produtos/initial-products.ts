export interface InitialProduct {
  id: number;
  nome: string;
  descricao: string;
  preco: number;
  imagem: string;
  categoria: string;
  estoque: number;
}

export const initialProducts: InitialProduct[] = [
  {
    id: 1,
    nome: 'Coleira Happy',
    descricao: 'Coleira confortável para os passeios do seu pet.',
    preco: 39.9,
    imagem: '/img/animal.png',
    categoria: 'Coleiras',
    estoque: 30,
  },
  {
    id: 2,
    nome: 'Mordedor',
    descricao: 'Brinquedo resistente para manter seu pet entretido.',
    preco: 29.9,
    imagem: '/img/animal.png',
    categoria: 'Brinquedos',
    estoque: 25,
  },
  {
    id: 3,
    nome: 'Bola Pet',
    descricao: 'Bola leve e divertida para brincar todos os dias.',
    preco: 19.9,
    imagem: '/img/animal.png',
    categoria: 'Brinquedos',
    estoque: 40,
  },
  {
    id: 4,
    nome: 'Arranhador',
    descricao: 'Arranhador para gatos brincarem e cuidarem das unhas.',
    preco: 79.9,
    imagem: '/img/animal.png',
    categoria: 'Brinquedos',
    estoque: 12,
  },
];