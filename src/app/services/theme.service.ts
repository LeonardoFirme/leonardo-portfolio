import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, signal } from '@angular/core';

export type Theme = 'dark' | 'light';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly storageKey = 'portfolio-theme';

  private readonly currentTheme = signal<Theme>(this.getInitialTheme());

  readonly theme = this.currentTheme.asReadonly();
  readonly isDark = computed(() => this.theme() === 'dark');

  constructor() {
    effect(() => {
      const theme = this.theme();

      this.document.documentElement.setAttribute('data-theme', theme);
      this.document.documentElement.style.colorScheme = theme;

      try {
        localStorage.setItem(this.storageKey, theme);
      } catch {}
    });
  }

  toggle(): void {
    this.currentTheme.update(theme =>
      theme === 'dark' ? 'light' : 'dark'
    );
  }

  setTheme(theme: Theme): void {
    this.currentTheme.set(theme);
  }

  private getInitialTheme(): Theme {
    try {
      return localStorage.getItem(this.storageKey) === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  }
}