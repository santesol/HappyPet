import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { Catalog } from './catalog';
import { provideRouter } from '@angular/router';
import { ProductsService } from '../../services/products';

const produtos = [
  { id: 1, nome: 'Coleira Happy', descricao: 'Coleira confortável', preco: 39.9, imagem: '', categoria: 'Coleiras', favorito: false },
  { id: 2, nome: 'Mordedor', descricao: 'Brinquedo resistente', preco: 29.9, imagem: '', categoria: 'Brinquedos', favorito: false },
  { id: 3, nome: 'Bola Pet', descricao: 'Brinquedo divertido', preco: 19.9, imagem: '', categoria: 'Brinquedos', favorito: false },
  { id: 4, nome: 'Arranhador', descricao: 'Brinquedo para gatos', preco: 79.9, imagem: '', categoria: 'Brinquedos', favorito: false },
];

describe('Catalog', () => {
  let component: Catalog;
  let fixture: ComponentFixture<Catalog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Catalog],
      providers: [
        provideRouter([]),
        {
          provide: ProductsService,
          useValue: {
            listarAsync: () => Promise.resolve(produtos),
            listar: () => produtos,
            alternarFavorito: () => undefined,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Catalog);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should filter products by search text and selected tag', () => {
    component.searchTerm.set('coleira');

    expect(component.produtosFiltrados().map((produto) => produto.nome)).toEqual([
      'Coleira Happy',
    ]);

    component.selectedTag.set('Brinquedos');
    expect(component.produtosFiltrados().length).toBe(0);

    component.selectedTag.set('Todas');
    component.searchTerm.set('');
    expect(component.produtosFiltrados().length).toBe(4);
  });
});
