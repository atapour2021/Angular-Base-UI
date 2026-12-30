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

interface FlatTreeNode<T> {
  node: UiTreeNode<T>;
  level: number;
}

@Component({
  selector: 'ui-tree-select',
  imports: [UiClickOutsideDirective],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiTreeSelectComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-tree-select" (uiClickOutside)="close()">
      <button
        type="button"
        class="ui-ts-trigger"
        [id]="controlId()"
        [disabled]="isControlDisabled()"
        [attr.aria-expanded]="open()"
        (click)="toggleOpen()"
      >
        <span [class.ui-placeholder]="!selectedLabel()">
          {{ selectedLabel() || placeholder() }}
        </span>
        <span aria-hidden="true">▾</span>
      </button>

      @if (open()) {
        <div class="ui-ts-dropdown" role="tree">
          @for (item of flattened(); track item.node.id) {
            <div
              role="treeitem"
              class="ui-ts-item"
              [style.paddingLeft.px]="12 + item.level * 16"
              [class.ui-selected]="value() === item.node.id"
              [class.ui-option-disabled]="!!item.node.disabled"
              [attr.aria-selected]="value() === item.node.id"
              (click)="selectNode(item.node)"
            >
              @if ((item.node.children?.length ?? 0) > 0) {
                <button
                  type="button"
                  class="ui-ts-expand"
                  [attr.aria-label]="isExpanded(item.node.id) ? 'Collapse' : 'Expand'"
                  (click)="toggleExpand(item.node.id, $event)"
                >
                  {{ isExpanded(item.node.id) ? '▾' : '▸' }}
                </button>
              } @else {
                <span class="ui-ts-spacer"></span>
              }
              <span>{{ item.node.label }}</span>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .ui-tree-select {
      position: relative;
      width: 100%;
      font-family: var(--ui-font-sans);
    }
    .ui-ts-trigger {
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
    .ui-ts-dropdown {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      right: 0;
      z-index: var(--ui-z-dropdown);
      max-height: 240px;
      overflow-y: auto;
      background: var(--ui-surface);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      box-shadow: var(--ui-shadow-lg);
      padding: var(--ui-space-1) 0;
    }
    .ui-ts-item {
      display: flex;
      align-items: center;
      gap: var(--ui-space-1);
      padding: var(--ui-space-2) var(--ui-space-3);
      font-size: var(--ui-text-sm);
      cursor: pointer;
    }
    .ui-ts-item:hover:not(.ui-option-disabled) {
      background: var(--ui-surface-muted);
    }
    .ui-ts-item.ui-selected {
      background: var(--ui-primary-subtle);
      color: var(--ui-primary);
      font-weight: 500;
    }
    .ui-ts-expand {
      border: 0;
      background: transparent;
      color: var(--ui-text-muted);
      cursor: pointer;
      width: 1.25rem;
    }
    .ui-ts-spacer {
      display: inline-block;
      width: 1.25rem;
    }
  `,
})
export class UiTreeSelectComponent<T = unknown> extends UiControlValueAccessor<string> {
  readonly controlId = input<string>(nextUiId('ui-tree-select'));
  readonly nodes = input<UiTreeNode<T>[]>([]);
  readonly placeholder = input<string>('Select node');

  readonly open = signal(false);
  readonly expandedIds = signal<Set<string>>(new Set());

  readonly flattened = computed(() => {
    const out: FlatTreeNode<T>[] = [];
    const walk = (list: UiTreeNode<T>[], level: number): void => {
      for (const node of list) {
        out.push({ node, level });
        if (node.children?.length && this.isExpanded(node.id)) {
          walk(node.children, level + 1);
        }
      }
    };
    walk(this.nodes(), 0);
    return out;
  });

  readonly selectedLabel = computed(() => {
    const id = this.value();
    if (!id) return '';
    return this.findLabel(this.nodes(), id) ?? '';
  });

  isExpanded(id: string): boolean {
    return this.expandedIds().has(id);
  }

  toggleOpen(): void {
    if (!this.isControlDisabled() && !this.readonly()) {
      this.open.update((v) => !v);
    }
  }

  close(): void {
    this.open.set(false);
  }

  toggleExpand(id: string, event: Event): void {
    event.stopPropagation();
    this.expandedIds.update((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  selectNode(node: UiTreeNode<T>): void {
    if (node.disabled) return;
    this.emitValue(node.id);
    this.open.set(false);
    this.markTouched();
  }

  private findLabel(nodes: UiTreeNode<T>[], id: string): string | null {
    for (const node of nodes) {
      if (node.id === id) return node.label;
      if (node.children) {
        const found = this.findLabel(node.children, id);
        if (found) return found;
      }
    }
    return null;
  }
}
