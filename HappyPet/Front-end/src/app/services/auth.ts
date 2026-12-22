import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_URL } from './api';

export interface Usuario {
  _id: string;
  nome: string;
  email: string;
  perfil: string;
}

interface RespostaLogin {
  access_token: string;
  usuario: Usuario;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(private readonly http: HttpClient) {}

  async entrar(email: string, senha: string): Promise<Usuario> {
    const resposta = await firstValueFrom(
      this.http.post<RespostaLogin>(`${API_URL}/auth/login`, { email, senha }),
    );
    this.salvarSessao(resposta);
    return resposta.usuario;
  }

  async cadastrar(nome: string, email: string, senha: string): Promise<Usuario> {
    await firstValueFrom(
      this.http.post(`${API_URL}/usuarios`, { nome, email, senha }),
    );
    return this.entrar(email, senha);
  }

  sair(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('usuario');
    localStorage.removeItem('logado');
  }

  private salvarSessao(resposta: RespostaLogin): void {
    localStorage.setItem('access_token', resposta.access_token);
    localStorage.setItem('usuario', JSON.stringify(resposta.usuario));
    localStorage.setItem('logado', 'true');
    window.dispatchEvent(new Event('loginAlterado'));
  }
}