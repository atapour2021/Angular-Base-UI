import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';

export type UiBuiltInTheme = 'light' | 'dark';

export interface UiCustomTheme {
  name: string;
  base?: UiBuiltInTheme;
  tokens: Record<string, string>;
}

@Injectable({ providedIn: 'root' })
export class UiThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly customThemes = new Map<string, UiCustomTheme>();
  private appliedCustomKeys: string[] = [];

  private readonly _theme = signal<string>('light');
  readonly theme = this._theme.asReadonly();
  readonly isDark = computed(() => {
    const current = this._theme();
    if (current === 'dark') return true;
    const custom = this.customThemes.get(current);
    return custom?.base === 'dark';
  });

  /**
   * Registers a custom theme with CSS variable overrides (e.g. '--ui-primary': '#7c3aed').
   */
  registerCustomTheme(theme: UiCustomTheme): void {
    this.customThemes.set(theme.name, theme);
  }

  /**
   * Switches the active theme ('light', 'dark', or a registered custom theme name).
   */
  setTheme(themeName: string): void {
    const root = this.document.documentElement;
    this.clearCustomTokens();

    const custom = this.customThemes.get(themeName);
    if (custom) {
      root.setAttribute('data-ui-theme', custom.base ?? 'light');
      this.setTokens(custom.tokens);
    } else {
      root.setAttribute('data-ui-theme', themeName);
    }

    this._theme.set(themeName);
  }

  /**
   * Toggles between built-in 'light' and 'dark' themes.
   */
  toggleTheme(): void {
    this.setTheme(this.isDark() ? 'light' : 'dark');
  }

  /**
   * Applies arbitrary CSS custom property overrides on :root.
   */
  setTokens(tokens: Record<string, string>): void {
    const root = this.document.documentElement;
    for (const [key, value] of Object.entries(tokens)) {
      const varName = key.startsWith('--') ? key : `--${key}`;
      root.style.setProperty(varName, value);
      this.appliedCustomKeys.push(varName);
    }
  }

  clearCustomTokens(): void {
    const root = this.document.documentElement;
    for (const key of this.appliedCustomKeys) {
      root.style.removeProperty(key);
    }
    this.appliedCustomKeys = [];
  }
}
