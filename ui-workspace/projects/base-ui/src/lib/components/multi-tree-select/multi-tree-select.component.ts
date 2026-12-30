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
  selector: 'ui-multi-tree-select',
  imports: [UiClickOutsideDirective],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiMultiTreeSelectComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-mts" (uiClickOutside)="close()">
      <button
        type="button"
        class="ui-mts-trigger"
        [id]="controlId()"
        [disabled]="isControlDisabled()"
        [attr.aria-expanded]="open()"
        (click)="toggleOpen()"
      >
        <span>
          @if ((value() ?? []).length === 0) {
            <span class="ui-placeholder">{{ placeholder() }}</span>
          } @else {
            {{ (value() ?? []).length }} selected
          }
        </span>
        <span aria-hidden="true">▾</span>
      </button>

      @if (open()) {
        <div class="ui-mts-dropdown" role="tree" aria-multiselectable="true">
          @for (item of flattened(); track item.node.id) {
            <div
              role="treeitem"
              class="ui-mts-item"
              [style.paddingLeft.px]="12 + item.level * 16"
              [attr.aria-selected]="isSelected(item.node.id)"
              (click)="toggleNode(item.node)"
            >
              @if ((item.node.children?.length ?? 0) > 0) {
                <button
                  type="button"
                  class="ui-mts-expand"
                  (click)="toggleExpand(item.node.id, $event)"
                >
                  {{ isExpanded(item.node.id) ? '▾' : '▸' }}
                </button>
              } @else {
                <span class="ui-mts-spacer"></span>
              }
              <input
                type="checkbox"
                tabindex="-1"
                [checked]="isSelected(item.node.id)"
                [disabled]="!!item.node.disabled"
              />
              <span>{{ item.node.label }}</span>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .ui-mts {
      position: relative;
      width: 100%;
      font-family: var(--ui-font-sans);
    }
    .ui-mts-trigger {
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
    .ui-mts-dropdown {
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
    .ui-mts-item {
      display: flex;
      align-items: center;
      gap: var(--ui-space-2);
      padding: var(--ui-space-2) var(--ui-space-3);
      font-size: var(--ui-text-sm);
      cursor: pointer;
    }
    .ui-mts-item:hover {
      background: var(--ui-surface-muted);
    }
    .ui-mts-expand {
      border: 0;
      background: transparent;
      color: var(--ui-text-muted);
      cursor: pointer;
      width: 1.25rem;
    }
    .ui-mts-spacer {
      display: inline-block;
      width: 1.25rem;
    }
  `,
})
export class UiMultiTreeSelectComponent<T = unknown> extends UiControlValueAccessor<string[]> {
  readonly controlId = input<string>(nextUiId('ui-mts'));
  readonly nodes = input<UiTreeNode<T>[]>([]);
  readonly placeholder = input<string>('Select nodes');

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

  isExpanded(id: string): boolean {
    return this.expandedIds().has(id);
  }

  isSelected(id: string): boolean {
    return (this.value() ?? []).includes(id);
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

  toggleNode(node: UiTreeNode<T>): void {
    if (node.disabled || this.isControlDisabled() || this.readonly()) return;
    const current = this.value() ?? [];
    const next = current.includes(node.id)
      ? current.filter((v) => v !== node.id)
      : [...current, node.id];
    this.emitValue(next);
  }
}
