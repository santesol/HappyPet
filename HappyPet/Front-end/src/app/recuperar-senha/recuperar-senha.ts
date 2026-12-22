import { Component } from '@angular/core';

import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-recuperar-senha',

  standalone: true,

  imports: [ReactiveFormsModule, RouterLink],

  templateUrl: './recuperar-senha.html',

  styleUrl: './recuperar-senha.css',
})
export class RecuperarSenha {
  recuperarForm;

  constructor(private fb: FormBuilder) {
    this.recuperarForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  recuperarSenha(): void {
    if (this.recuperarForm.invalid) {
      this.recuperarForm.markAllAsTouched();

      window.dispatchEvent(
        new CustomEvent('notificacao', {
          detail: 'Digite um e-mail válido.',
        }),
      );

      return;
    }

    window.dispatchEvent(
      new CustomEvent('notificacao', {
        detail: 'A recuperação de senha ainda não está disponível. Entre em contato com o suporte.',
      }),
    );
  }
}
