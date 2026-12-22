import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Cadastro } from './cadastro';
import { beforeEach, describe, expect, it } from 'vitest';
import { provideRouter } from '@angular/router';

describe('Cadastro', () => {
  let component: Cadastro;
  let fixture: ComponentFixture<Cadastro>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Cadastro],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Cadastro);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
