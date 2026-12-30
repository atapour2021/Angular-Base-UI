import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ui-navbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="ui-navbar" [attr.aria-label]="ariaLabel()">
      <div class="ui-navbar-start">
        <ng-content select="[uiNavbarBrand]" />
      </div>
      <nav class="ui-navbar-center">
        <ng-content />
      </nav>
      <div class="ui-navbar-end">
        <ng-content select="[uiNavbarActions]" />
      </div>
    </header>
  `,
  styles: `
    .ui-navbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--ui-space-4);
      padding: var(--ui-space-3) var(--ui-space-4);
      border-bottom: 1px solid var(--ui-border);
      background: var(--ui-surface);
      color: var(--ui-text);
      font-family: var(--ui-font-sans);
    }
    .ui-navbar-start,
    .ui-navbar-center,
    .ui-navbar-end {
      display: flex;
      align-items: center;
      gap: var(--ui-space-3);
    }
  `,
})
export class UiNavbarComponent {
  readonly ariaLabel = input<string>('Primary navigation bar');
}
