import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgForm } from '@angular/forms';
import { beforeEach, describe, expect, it } from 'vitest';

import { Perfil } from './perfil';

describe('Perfil', () => {
  let component: Perfil;
  let fixture: ComponentFixture<Perfil>;

  beforeEach(async () => {
    localStorage.removeItem('profile-data');
    localStorage.removeItem('usuario');

    await TestBed.configureTestingModule({
      imports: [Perfil],
    }).compileComponents();

    fixture = TestBed.createComponent(Perfil);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads the registered name and email', () => {
    localStorage.setItem('usuario', JSON.stringify({
      nome: 'Ana Costa',
      email: 'ana@example.com',
      senha: 'nao-deve-aparecer',
    }));

    fixture = TestBed.createComponent(Perfil);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.profile.name).toBe('Ana Costa');
    expect(component.profile.email).toBe('ana@example.com');
    expect(JSON.stringify(component.profile)).not.toContain('nao-deve-aparecer');
  });

  it('keeps edited personal data after reloading the component', () => {
    fixture.detectChanges();
    component.profile = {
      name: 'Ana Costa',
      city: 'Campinas',
      state: 'São Paulo',
      phone: '(19) 99999-1234',
      email: 'ana@example.com',
      avatarUrl: '',
    };
    component.draft = { ...component.profile };
    component.startEditing();
    component.saveProfile({
      invalid: false,
      control: { markAllAsTouched: () => undefined },
    } as unknown as NgForm);

    const reloaded = TestBed.createComponent(Perfil).componentInstance;
    expect(reloaded.profile).toEqual(component.profile);
  });
});
