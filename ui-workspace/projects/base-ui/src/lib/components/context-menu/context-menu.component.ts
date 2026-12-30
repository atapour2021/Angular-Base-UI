import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { UiClickOutsideDirective } from '../../directives/click-outside.directive';
import { UiMenuComponent, UiMenuItem } from '../menu/menu.component';

@Component({
  selector: 'ui-context-menu',
  imports: [UiClickOutsideDirective, UiMenuComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ui-context-target"
      (contextmenu)="onContextMenu($event)"
      (uiClickOutside)="open.set(false)"
      (keydown.escape)="open.set(false)"
    >
      <ng-content />
      @if (open()) {
        <div
          class="ui-context-panel"
          [style.left.px]="posX()"
          [style.top.px]="posY()"
        >
          <ui-menu [items]="items()" (itemSelected)="onSelect($event)" />
        </div>
      }
    </div>
  `,
  styles: `
    .ui-context-target {
      position: relative;
    }
    .ui-context-panel {
      position: fixed;
      z-index: var(--ui-z-popover);
    }
  `,
})
export class UiContextMenuComponent {
  readonly items = input<UiMenuItem[]>([]);
  readonly itemSelected = output<UiMenuItem>();

  readonly open = signal(false);
  readonly posX = signal(0);
  readonly posY = signal(0);

  onContextMenu(event: MouseEvent): void {
    event.preventDefault();
    this.posX.set(event.clientX);
    this.posY.set(event.clientY);
    this.open.set(true);
  }

  onSelect(item: UiMenuItem): void {
    this.open.set(false);
    this.itemSelected.emit(item);
  }
}
