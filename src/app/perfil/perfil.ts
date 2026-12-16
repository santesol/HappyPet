import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

interface UserProfile {
  name: string;
  city: string;
  state: string;
  phone: string;
  email: string;
  avatarUrl: string;
}

interface RegisteredUser {
  nome?: string;
  email?: string;
}

const storageKey = 'profile-data';

const emptyProfile: UserProfile = {
  name: '',
  city: '',
  state: '',
  phone: '',
  email: '', 
  avatarUrl: '',
};

function readStoredObject<T>(key: string): T | null {
  const saved = localStorage.getItem(key);
  if (!saved) return null;

  try {
    return JSON.parse(saved) as T;
  } catch {
    window.dispatchEvent(new CustomEvent('notificacao', {
      detail: 'Não foi possível carregar os dados salvos do perfil.',
    }));
    return null;
  }
}

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css',
})
export class Perfil {
  profile: UserProfile;
  draft: UserProfile;
  editing = false;
  status = '';
  private selectedAvatar: string | null = null;

  constructor() {
    const registeredUser = readStoredObject<RegisteredUser>('usuario');
    const savedProfile = readStoredObject<Partial<UserProfile>>(storageKey);

    this.profile = {
      ...emptyProfile,
      name: registeredUser?.nome ?? '',
      email: registeredUser?.email ?? '',
      ...savedProfile,
    };
    this.draft = { ...this.profile };
  }

  get initials(): string {
    return this.profile.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(part => part.charAt(0))
      .join('')
      .toUpperCase() || 'HP';
  }

  startEditing(): void {
    this.draft = { ...this.profile };
    this.selectedAvatar = null;
    this.status = '';
    this.editing = true;
  }

  cancelEditing(): void {
    this.draft = { ...this.profile };
    this.selectedAvatar = null;
    this.status = '';
    this.editing = false;
  }

  onAvatarSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.status = 'Selecione um arquivo de imagem válido.';
      input.value = '';
      return;
    }

    if (file.size > 1024 * 1024) {
      this.status = 'A imagem deve ter no máximo 1 MB.';
      input.value = '';
      return;
    }

    const reader = new FileReader();
    reader.addEventListener('load', () => {
      if (typeof reader.result !== 'string') {
        this.status = 'Não foi possível carregar essa imagem.';
        return;
      }

      this.selectedAvatar = reader.result;
      this.draft = { ...this.draft, avatarUrl: reader.result };
      this.status = 'Foto selecionada. Salve para manter a alteração.';
    });
    reader.addEventListener('error', () => {
      this.status = 'Ocorreu um erro ao ler a imagem. Tente outro arquivo.';
      input.value = '';
    });
    reader.readAsDataURL(file);
  }

  saveProfile(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    const updatedProfile: UserProfile = {
      name: this.draft.name.trim(),
      city: this.draft.city.trim(),
      state: this.draft.state.trim(),
      phone: this.draft.phone.trim(),
      email: this.draft.email.trim(),
      avatarUrl: this.selectedAvatar ?? this.profile.avatarUrl,
    };

    try {
      localStorage.setItem(storageKey, JSON.stringify(updatedProfile));
    } catch {
      this.status = 'Não foi possível salvar. Tente uma imagem menor ou libere espaço no navegador.';
      return;
    }

    this.profile = updatedProfile;
    this.draft = { ...updatedProfile };
    this.selectedAvatar = null;
    this.editing = false;
    this.status = '';
    window.dispatchEvent(new CustomEvent('notificacao', {
      detail: 'Perfil atualizado com sucesso!',
    }));
  }
}
