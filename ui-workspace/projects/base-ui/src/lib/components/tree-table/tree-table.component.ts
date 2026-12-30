import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  contentChild,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { UiTreeNode } from '../../core/types';

export interface UiTreeTableColumn {
  key: string;
  header: string;
}

interface FlatTreeRow<T> {
  node: UiTreeNode<T>;
  level: number;
}

@Component({
  selector: 'ui-tree-table',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-tree-table-wrap">
      <table class="ui-tree-table" role="treegrid">
        <thead>
          <tr>
            @if (selectionMode() !== 'none') {
              <th class="ui-tt-select-col"></th>
            }
            @for (col of columns(); track col.key) {
              <th>{{ col.header }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (item of flattened(); track item.node.id) {
            <tr [class.ui-row-selected]="isSelected(item.node.id)">
              @if (selectionMode() !== 'none') {
                <td>
                  <input
                    [type]="selectionMode() === 'multiple' ? 'checkbox' : 'radio'"
                    name="ui-tt-radio"
                    [checked]="isSelected(item.node.id)"
                    (change)="toggleSelect(item.node.id)"
                  />
                </td>
              }
              @for (col of columns(); track col.key; let first = $first) {
                <td>
                  @if (first) {
                    <div class="ui-tt-first" [style.paddingLeft.px]="item.level * 20">
                      @if ((item.node.children?.length ?? 0) > 0 || item.node.hasChildren) {
                        <button
                          type="button"
                          class="ui-tt-toggle"
                          [attr.aria-expanded]="isExpanded(item.node.id)"
                          [attr.aria-label]="isExpanded(item.node.id) ? 'Collapse' : 'Expand'"
                          (click)="toggleExpand(item.node)"
                        >
                          {{ isExpanded(item.node.id) ? '▾' : '▸' }}
                        </button>
                      } @else {
                        <span class="ui-tt-spacer"></span>
                      }
                      @if (rowTemplate(); as tpl) {
                        <ng-container
                          *ngTemplateOutlet="tpl; context: { $implicit: item.node, column: col }"
                        />
                      } @else {
                        <span>{{ getCellValue(item.node, col.key) }}</span>
                      }
                    </div>
                  } @else {
                    <span>{{ getCellValue(item.node, col.key) }}</span>
                  }
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: `
    .ui-tree-table-wrap {
      width: 100%;
      overflow: auto;
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      background: var(--ui-surface);
      font-family: var(--ui-font-sans);
    }
    .ui-tree-table {
      width: 100%;
      border-collapse: collapse;
      font-size: var(--ui-text-sm);
      text-align: left;
    }
    .ui-tree-table th,
    .ui-tree-table td {
      padding: var(--ui-space-3);
      border-bottom: 1px solid var(--ui-border);
      color: var(--ui-text);
    }
    .ui-tree-table th {
      background: var(--ui-surface-elevated);
      font-weight: 600;
    }
    .ui-row-selected {
      background: var(--ui-primary-subtle);
    }
    .ui-tt-first {
      display: flex;
      align-items: center;
      gap: var(--ui-space-1);
    }
    .ui-tt-toggle {
      border: 0;
      background: transparent;
      color: var(--ui-text-muted);
      cursor: pointer;
      width: 1.25rem;
    }
    .ui-tt-spacer {
      display: inline-block;
      width: 1.25rem;
    }
  `,
})
export class UiTreeTableComponent<T extends Record<string, unknown> = Record<string, unknown>> {
  readonly nodes = input<UiTreeNode<T>[]>([]);
  readonly columns = input<UiTreeTableColumn[]>([]);
  readonly selectionMode = input<'none' | 'single' | 'multiple'>('none');
  readonly selectedIds = model<string[]>([]);
  readonly nodeExpand = output<UiTreeNode<T>>();

  readonly rowTemplate =
    contentChild<TemplateRef<{ $implicit: UiTreeNode<T>; column: UiTreeTableColumn }>>(
      'rowTemplate'
    );

  readonly expandedIds = signal<Set<string>>(new Set());

  readonly flattened = computed(() => {
    const out: FlatTreeRow<T>[] = [];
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

  toggleExpand(node: UiTreeNode<T>): void {
    const currentlyOpen = this.isExpanded(node.id);
    this.expandedIds.update((set) => {
      const next = new Set(set);
      if (currentlyOpen) next.delete(node.id);
      else next.add(node.id);
      return next;
    });
    if (!currentlyOpen) {
      this.nodeExpand.emit(node);
    }
  }

  isSelected(id: string): boolean {
    return this.selectedIds().includes(id);
  }

  toggleSelect(id: string): void {
    if (this.selectionMode() === 'single') {
      this.selectedIds.set([id]);
      return;
    }
    this.selectedIds.update((ids) =>
      ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]
    );
  }

  getCellValue(node: UiTreeNode<T>, key: string): unknown {
    if (key === 'label') return node.label;
    return node.data?.[key] ?? '';
  }
}
