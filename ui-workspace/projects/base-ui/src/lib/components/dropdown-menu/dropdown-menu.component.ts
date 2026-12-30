import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { UiClickOutsideDirective } from '../../directives/click-outside.directive';
import { UiMenuComponent, UiMenuItem } from '../menu/menu.component';

@Component({
  selector: 'ui-dropdown-menu',
  imports: [UiClickOutsideDirective, UiMenuComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-dropdown" (uiClickOutside)="open.set(false)" (keydown.escape)="open.set(false)">
      <button
        type="button"
        class="ui-dropdown-trigger"
        aria-haspopup="menu"
        [attr.aria-expanded]="open()"
        (click)="open.set(!open())"
      >
        {{ label() }} ▾
      </button>
      @if (open()) {
        <div class="ui-dropdown-panel">
          <ui-menu [items]="items()" (itemSelected)="onSelect($event)" />
        </div>
      }
    </div>
  `,
  styles: `
    .ui-dropdown {
      position: relative;
      display: inline-block;
      font-family: var(--ui-font-sans);
    }
    .ui-dropdown-trigger {
      padding: var(--ui-space-2) var(--ui-space-3);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      background: var(--ui-surface);
      color: var(--ui-text);
      font-size: var(--ui-text-sm);
      cursor: pointer;
    }
    .ui-dropdown-panel {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      z-index: var(--ui-z-dropdown);
    }
  `,
})
export class UiDropdownMenuComponent {
  readonly label = input<string>('Actions');
  readonly items = input<UiMenuItem[]>([]);
  readonly itemSelected = output<UiMenuItem>();
  readonly open = signal(false);

  onSelect(item: UiMenuItem): void {
    this.open.set(false);
    this.itemSelected.emit(item);
  }
}
