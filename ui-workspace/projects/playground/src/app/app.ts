import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  UiButtonComponent,
  UiInputComponent,
  UiNavbarComponent,
  UiSidebarComponent,
  UiThemeService,
  UiToastContainerComponent,
} from '@angular-base-ui/core';
import { CATEGORIES, COMPONENT_CATALOG, ComponentCategory } from './shared/component-catalog';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    UiNavbarComponent,
    UiSidebarComponent,
    UiButtonComponent,
    UiInputComponent,
    UiToastContainerComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly themeService = inject(UiThemeService);
  readonly categories = CATEGORIES;
  readonly mobileMenuOpen = signal(false);
  readonly sidebarFilter = signal('');

  constructor() {
    this.themeService.registerCustomTheme({
      name: 'violet',
      base: 'light',
      tokens: {
        '--ui-primary': '#7c3aed',
        '--ui-primary-hover': '#6d28d9',
        '--ui-primary-subtle': '#f5f3ff',
      },
    });
  }

  itemsForCategory(cat: ComponentCategory) {
    const q = this.sidebarFilter().trim().toLowerCase();
    return COMPONENT_CATALOG.filter(
      (item) => item.category === cat && (!q || item.name.toLowerCase().includes(q))
    );
  }
}
