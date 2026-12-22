import { Component } from '@angular/core';

import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth';

@Component({
  selector: 'app-login',

  imports: [ReactiveFormsModule, RouterLink],

  templateUrl: './login.html',

  styleUrl: './login.css',
})
export class Login {
  loginForm;

  constructor(
    private fb: FormBuilder,

    private router: Router,
    private authService: AuthService,
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],

      senha: ['', [Validators.required]],
    });
  }

  async entrar(): Promise<void> {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();

      window.dispatchEvent(
        new CustomEvent('notificacao', {
          detail: 'Preencha seu e-mail e sua senha.',
        }),
      );

      return;
    }

    const { email, senha } = this.loginForm.getRawValue();
    if (!email || !senha) return;

    try {
      await this.authService.entrar(email, senha);
      window.dispatchEvent(
        new CustomEvent('notificacao', {
          detail: 'Login realizado com sucesso!',
        }),
      );
      this.router.navigate(['/']);
    } catch (erro) {
      const mensagem = (erro as { error?: { message?: string | string[] } })
        .error?.message;
      window.dispatchEvent(
        new CustomEvent('notificacao', {
          detail: Array.isArray(mensagem)
            ? mensagem[0]
            : mensagem || 'E-mail ou senha incorretos. Verifique a conexão com o servidor.',
        }),
      );
    }
  }
}
