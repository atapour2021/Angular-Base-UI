import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

export interface UiMenuItem {
  id: string;
  label: string;
  disabled?: boolean;
  danger?: boolean;
}

@Component({
  selector: 'ui-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="ui-menu" role="menu">
      @for (item of items(); track item.id) {
        <li role="none">
          <button
            type="button"
            role="menuitem"
            class="ui-menu-item"
            [class.ui-menu-danger]="!!item.danger"
            [disabled]="!!item.disabled"
            (click)="select(item)"
          >
            {{ item.label }}
          </button>
        </li>
      }
    </ul>
  `,
  styles: `
    .ui-menu {
      margin: 0;
      padding: var(--ui-space-1);
      list-style: none;
      min-width: 180px;
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      background: var(--ui-surface);
      box-shadow: var(--ui-shadow-md);
      font-family: var(--ui-font-sans);
    }
    .ui-menu-item {
      display: block;
      width: 100%;
      text-align: left;
      border: 0;
      background: transparent;
      color: var(--ui-text);
      font-size: var(--ui-text-sm);
      padding: var(--ui-space-2) var(--ui-space-3);
      border-radius: var(--ui-radius-sm);
      cursor: pointer;
    }
    .ui-menu-item:hover:not(:disabled) {
      background: var(--ui-surface-muted);
    }
    .ui-menu-danger {
      color: var(--ui-danger);
    }
    .ui-menu-item:disabled {
      opacity: var(--ui-disabled-opacity);
      cursor: not-allowed;
    }
  `,
})
export class UiMenuComponent {
  readonly items = input<UiMenuItem[]>([]);
  readonly itemSelected = output<UiMenuItem>();

  select(item: UiMenuItem): void {
    if (!item.disabled) {
      this.itemSelected.emit(item);
    }
  }
}
