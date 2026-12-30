import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  signal,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { UiControlValueAccessor } from '../../core/cva-base';
import { UiTreeNode } from '../../core/types';
import { UiClickOutsideDirective } from '../../directives/click-outside.directive';
import { nextUiId } from '../../utilities/id-generator';

@Component({
  selector: 'ui-cascading-select',
  imports: [UiClickOutsideDirective],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiCascadingSelectComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-cascade" (uiClickOutside)="close()">
      <button
        type="button"
        class="ui-cascade-trigger"
        [id]="controlId()"
        [disabled]="isControlDisabled()"
        [attr.aria-expanded]="open()"
        (click)="toggleOpen()"
      >
        <span [class.ui-placeholder]="!displayLabel()">
          {{ displayLabel() || placeholder() }}
        </span>
        <span aria-hidden="true">▾</span>
      </button>

      @if (open()) {
        <div class="ui-cascade-menus">
          @for (col of columns(); track colIndex; let colIndex = $index) {
            <ul class="ui-cascade-col" role="menu">
              @for (node of col; track node.id) {
                <li
                  role="menuitem"
                  class="ui-cascade-item"
                  [class.ui-active]="activePath()[colIndex]?.id === node.id"
                  (click)="onNodeClick(node, colIndex)"
                >
                  <span>{{ node.label }}</span>
                  @if ((node.children?.length ?? 0) > 0) {
                    <span aria-hidden="true">▸</span>
                  }
                </li>
              }
            </ul>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .ui-cascade {
      position: relative;
      width: 100%;
      font-family: var(--ui-font-sans);
    }
    .ui-cascade-trigger {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      padding: var(--ui-space-2) var(--ui-space-3);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      background: var(--ui-surface);
      color: var(--ui-text);
      font-size: var(--ui-text-sm);
      cursor: pointer;
    }
    .ui-placeholder {
      color: var(--ui-text-subtle);
    }
    .ui-cascade-menus {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      z-index: var(--ui-z-dropdown);
      display: flex;
      background: var(--ui-surface);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      box-shadow: var(--ui-shadow-lg);
    }
    .ui-cascade-col {
      margin: 0;
      padding: var(--ui-space-1);
      list-style: none;
      min-width: 160px;
      max-height: 220px;
      overflow-y: auto;
    }
    .ui-cascade-col + .ui-cascade-col {
      border-left: 1px solid var(--ui-border);
    }
    .ui-cascade-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--ui-space-2);
      border-radius: var(--ui-radius-sm);
      font-size: var(--ui-text-sm);
      cursor: pointer;
    }
    .ui-cascade-item:hover,
    .ui-cascade-item.ui-active {
      background: var(--ui-primary-subtle);
      color: var(--ui-primary);
    }
  `,
})
export class UiCascadingSelectComponent<T = unknown> extends UiControlValueAccessor<string[]> {
  readonly controlId = input<string>(nextUiId('ui-cascade'));
  readonly nodes = input<UiTreeNode<T>[]>([]);
  readonly placeholder = input<string>('Select category path');

  readonly open = signal(false);
  readonly activePath = signal<UiTreeNode<T>[]>([]);

  readonly columns = computed(() => {
    const cols: UiTreeNode<T>[][] = [this.nodes()];
    for (const node of this.activePath()) {
      if (node.children?.length) {
        cols.push(node.children);
      }
    }
    return cols;
  });

  readonly displayLabel = computed(() => {
    const ids = this.value() ?? [];
    if (ids.length === 0) return '';
    const labels: string[] = [];
    let currentList = this.nodes();
    for (const id of ids) {
      const found = currentList.find((n) => n.id === id);
      if (!found) break;
      labels.push(found.label);
      currentList = found.children ?? [];
    }
    return labels.join(' / ');
  });

  toggleOpen(): void {
    if (!this.isControlDisabled() && !this.readonly()) {
      this.open.update((v) => !v);
    }
  }

  close(): void {
    this.open.set(false);
  }

  onNodeClick(node: UiTreeNode<T>, colIndex: number): void {
    if (node.disabled) return;
    const nextPath = [...this.activePath().slice(0, colIndex), node];
    this.activePath.set(nextPath);
    if (!node.children || node.children.length === 0) {
      this.emitValue(nextPath.map((n) => n.id));
      this.open.set(false);
      this.markTouched();
    }
  }
}
