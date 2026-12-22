import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth';

@Component({
  selector: 'app-cadastro',

  standalone: true,

  imports: [ReactiveFormsModule, RouterLink],

  templateUrl: './cadastro.html',
  styleUrl: './cadastro.css',
})
export class Cadastro {
  cadastroForm;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
  ) {
    this.cadastroForm = this.fb.group({
      nome: ['', Validators.required],

      email: ['', [Validators.required, Validators.email]],

      senha: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(32)]],

      confirmarSenha: ['', Validators.required],
    });
  }

  async cadastrar(): Promise<void> {
    if (this.cadastroForm.invalid) {
      this.cadastroForm.markAllAsTouched();

      window.dispatchEvent(
        new CustomEvent('notificacao', {
          detail: 'Preencha todos os campos corretamente.',
        }),
      );

      return;
    }

    const dados = this.cadastroForm.getRawValue();

    if (dados.senha !== dados.confirmarSenha) {
      window.dispatchEvent(
        new CustomEvent('notificacao', {
          detail: 'As senhas não coincidem.',
        }),
      );

      return;
    }

    try {
      await this.authService.cadastrar(
        dados.nome ?? '',
        dados.email ?? '',
        dados.senha ?? '',
      );
      window.dispatchEvent(
        new CustomEvent('notificacao', {
          detail: 'Cadastro realizado com sucesso!',
        }),
      );
      this.cadastroForm.reset();
      this.router.navigate(['/']);
    } catch (erro) {
      const mensagem = (erro as { error?: { message?: string | string[] } })
        .error?.message;
      window.dispatchEvent(
        new CustomEvent('notificacao', {
          detail: Array.isArray(mensagem)
            ? mensagem[0]
            : mensagem || 'Não foi possível cadastrar. Verifique se o servidor está disponível.',
        }),
      );
    }
  }
}
