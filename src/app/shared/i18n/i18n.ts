import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { en, es, type MessageKey } from './messages';

export type Language = 'es' | 'en';
export type LocalizedText = string | { readonly key: MessageKey };

@Injectable({ providedIn: 'root' })
export class I18n {
  private readonly document = inject(DOCUMENT);
  private readonly selection = signal<Language>(this.savedLanguage());
  readonly language = this.selection.asReadonly();
  readonly locale = computed(() => this.language() === 'es' ? 'es-PE' : 'en-US');

  constructor() {
    effect(() => {
      this.document.documentElement.lang = this.language();
      this.document.title = this.t('appTitle');
    });
  }

  set(language: Language): void {
    this.selection.set(language);
    try { localStorage.setItem('luma.language', language); } catch { /* Preference is optional. */ }
  }

  t(key: MessageKey): string {
    return (this.language() === 'es' ? es : en)[key];
  }

  text(value: LocalizedText): string {
    return typeof value === 'string' ? value : this.t(value.key);
  }

  money(amount: number, currency: string): string {
    return new Intl.NumberFormat(this.locale(), { style: 'currency', currency }).format(amount);
  }

  date(isoDate: string): string {
    return new Intl.DateTimeFormat(this.locale(), { dateStyle: 'medium' }).format(new Date(isoDate));
  }

  private savedLanguage(): Language {
    try { return localStorage.getItem('luma.language') === 'en' ? 'en' : 'es'; } catch { return 'es'; }
  }
}
