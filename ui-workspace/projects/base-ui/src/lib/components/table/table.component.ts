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

export interface UiTableColumn<T extends Record<string, unknown>> {
  key: keyof T & string;
  header: string;
  sortable?: boolean;
  filterable?: boolean;
  width?: string;
  visible?: boolean;
  cellTemplate?: TemplateRef<{ $implicit: T; column: UiTableColumn<T> }>;
  headerTemplate?: TemplateRef<{ $implicit: UiTableColumn<T> }>;
}

export type UiSortDirection = 'asc' | 'desc' | null;

@Component({
  selector: 'ui-table',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-table-container">
      @if (searchable() || columnVisibilityToggle()) {
        <div class="ui-table-toolbar">
          @if (searchable()) {
            <input
              type="search"
              class="ui-table-search"
              placeholder="Search all columns..."
              aria-label="Global table search"
              [value]="globalQuery()"
              (input)="onGlobalSearch($event)"
            />
          }
          @if (columnVisibilityToggle()) {
            <div class="ui-table-col-toggles">
              @for (col of columns(); track col.key) {
                <label class="ui-table-col-toggle">
                  <input
                    type="checkbox"
                    [checked]="isColumnVisible(col)"
                    (change)="toggleColumnVisibility(col.key)"
                  />
                  <span>{{ col.header }}</span>
                </label>
              }
            </div>
          }
        </div>
      }

      <div
        class="ui-table-scroll"
        [class.ui-table-sticky]="stickyHeader()"
        [style.maxHeight]="virtualScroll() ? '360px' : null"
        (scroll)="onScroll($event)"
      >
        <table class="ui-table" role="grid">
          <thead>
            <tr>
              @if (selectionMode() !== 'none') {
                <th class="ui-table-select-col">
                  @if (selectionMode() === 'multiple') {
                    <input
                      type="checkbox"
                      aria-label="Select all rows"
                      [checked]="allPageSelected()"
                      (change)="toggleAllPage()"
                    />
                  }
                </th>
              }
              @if (expandable()) {
                <th class="ui-table-expand-col" aria-label="Expand row"></th>
              }
              @for (col of visibleColumns(); track col.key) {
                <th
                  [style.width]="columnWidths()[col.key] ?? col.width ?? null"
                  [attr.aria-sort]="sortKey() === col.key ? (sortDir() === 'asc' ? 'ascending' : 'descending') : 'none'"
                >
                  <div class="ui-th-inner">
                    <button
                      type="button"
                      class="ui-th-btn"
                      [disabled]="!col.sortable"
                      (click)="col.sortable && toggleSort(col.key)"
                    >
                      @if (col.headerTemplate) {
                        <ng-container *ngTemplateOutlet="col.headerTemplate; context: { $implicit: col }" />
                      } @else {
                        <span>{{ col.header }}</span>
                      }
                      @if (col.sortable && sortKey() === col.key) {
                        <span aria-hidden="true">{{ sortDir() === 'asc' ? '▲' : '▼' }}</span>
                      }
                    </button>
                    @if (resizable()) {
                      <span
                        class="ui-col-resizer"
                        (mousedown)="startResize($event, col.key)"
                      ></span>
                    }
                  </div>
                  @if (col.filterable) {
                    <input
                      type="text"
                      class="ui-col-filter"
                      [placeholder]="'Filter ' + col.header"
                      [value]="columnFilters()[col.key] ?? ''"
                      (input)="onColumnFilter(col.key, $event)"
                    />
                  }
                </th>
              }
            </tr>
          </thead>

          <tbody>
            @if (loading()) {
              <tr>
                <td [attr.colspan]="totalColSpan()" class="ui-table-state" role="status">
                  Loading data...
                </td>
              </tr>
            } @else if (renderedRows().length === 0) {
              <tr>
                <td [attr.colspan]="totalColSpan()" class="ui-table-state">
                  {{ emptyText() }}
                </td>
              </tr>
            } @else {
              @for (row of renderedRows(); track trackRow(row, $index)) {
                <tr
                  [class.ui-row-selected]="isRowSelected(row)"
                  (click)="onRowClick(row)"
                >
                  @if (selectionMode() !== 'none') {
                    <td class="ui-table-select-col" (click)="$event.stopPropagation()">
                      <input
                        [type]="selectionMode() === 'multiple' ? 'checkbox' : 'radio'"
                        [name]="radioGroupName"
                        [checked]="isRowSelected(row)"
                        [attr.aria-label]="'Select row ' + ($index + 1)"
                        (change)="toggleRowSelection(row)"
                      />
                    </td>
                  }
                  @if (expandable()) {
                    <td class="ui-table-expand-col" (click)="$event.stopPropagation()">
                      <button
                        type="button"
                        class="ui-expand-btn"
                        [attr.aria-expanded]="isRowExpanded(row)"
                        [attr.aria-label]="isRowExpanded(row) ? 'Collapse row' : 'Expand row'"
                        (click)="toggleRowExpand(row)"
                      >
                        {{ isRowExpanded(row) ? '▾' : '▸' }}
                      </button>
                    </td>
                  }
                  @for (col of visibleColumns(); track col.key) {
                    <td>
                      @if (col.cellTemplate) {
                        <ng-container
                          *ngTemplateOutlet="col.cellTemplate; context: { $implicit: row, column: col }"
                        />
                      } @else {
                        {{ row[col.key] }}
                      }
                    </td>
                  }
                </tr>
                @if (expandable() && isRowExpanded(row) && expandedRowTemplate(); as expTpl) {
                  <tr class="ui-expanded-row">
                    <td [attr.colspan]="totalColSpan()">
                      <ng-container *ngTemplateOutlet="expTpl; context: { $implicit: row }" />
                    </td>
                  </tr>
                }
              }
            }
          </tbody>
        </table>
      </div>

      @if (paginated() && !virtualScroll()) {
        <div class="ui-table-pagination">
          <span class="ui-table-page-info">
            Page {{ page() }} of {{ totalPages() }} ({{ filteredAndSorted().length }} items)
          </span>
          <div class="ui-table-page-btns">
            <button
              type="button"
              class="ui-page-btn"
              [disabled]="page() <= 1"
              (click)="page.set(page() - 1)"
            >
              Prev
            </button>
            <button
              type="button"
              class="ui-page-btn"
              [disabled]="page() >= totalPages()"
              (click)="page.set(page() + 1)"
            >
              Next
            </button>
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .ui-table-container {
      display: flex;
      flex-direction: column;
      gap: var(--ui-space-2);
      font-family: var(--ui-font-sans);
      color: var(--ui-text);
    }
    .ui-table-toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--ui-space-3);
    }
    .ui-table-search {
      padding: var(--ui-space-2) var(--ui-space-3);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      background: var(--ui-surface);
      color: var(--ui-text);
      font-size: var(--ui-text-sm);
      min-width: 220px;
    }
    .ui-table-col-toggles {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ui-space-2);
      font-size: var(--ui-text-xs);
    }
    .ui-table-col-toggle {
      display: inline-flex;
      align-items: center;
      gap: var(--ui-space-1);
      cursor: pointer;
    }
    .ui-table-scroll {
      width: 100%;
      overflow: auto;
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      background: var(--ui-surface);
    }
    .ui-table {
      width: 100%;
      border-collapse: collapse;
      font-size: var(--ui-text-sm);
      text-align: left;
    }
    .ui-table th,
    .ui-table td {
      padding: var(--ui-space-3);
      border-bottom: 1px solid var(--ui-border);
    }
    .ui-table-sticky thead th {
      position: sticky;
      top: 0;
      z-index: var(--ui-z-sticky);
      background: var(--ui-surface-elevated);
    }
    .ui-th-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: relative;
    }
    .ui-th-btn {
      display: inline-flex;
      align-items: center;
      gap: var(--ui-space-1);
      border: 0;
      background: transparent;
      color: var(--ui-text);
      font-weight: 600;
      font-size: var(--ui-text-sm);
      padding: 0;
      cursor: pointer;
    }
    .ui-th-btn:disabled {
      cursor: default;
    }
    .ui-col-resizer {
      width: 6px;
      height: 18px;
      cursor: col-resize;
      border-right: 2px solid var(--ui-border-strong);
    }
    .ui-col-filter {
      margin-top: var(--ui-space-1);
      width: 100%;
      box-sizing: border-box;
      padding: 2px var(--ui-space-2);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius-sm);
      background: var(--ui-surface);
      color: var(--ui-text);
      font-size: var(--ui-text-xs);
    }
    .ui-table tbody tr:hover {
      background: var(--ui-surface-muted);
    }
    .ui-table tbody tr.ui-row-selected {
      background: var(--ui-primary-subtle);
    }
    .ui-expand-btn {
      border: 0;
      background: transparent;
      color: var(--ui-text-muted);
      cursor: pointer;
    }
    .ui-table-state {
      text-align: center;
      color: var(--ui-text-subtle);
      padding: var(--ui-space-6) !important;
    }
    .ui-table-pagination {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: var(--ui-text-xs);
      color: var(--ui-text-muted);
    }
    .ui-table-page-btns {
      display: flex;
      gap: var(--ui-space-2);
    }
    .ui-page-btn {
      padding: var(--ui-space-1) var(--ui-space-3);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius-sm);
      background: var(--ui-surface);
      color: var(--ui-text);
      cursor: pointer;
    }
    .ui-page-btn:disabled {
      opacity: var(--ui-disabled-opacity);
      cursor: not-allowed;
    }
  `,
})
export class UiTableComponent<T extends Record<string, unknown>> {
  readonly data = input<T[]>([]);
  readonly columns = input<UiTableColumn<T>[]>([]);
  readonly rowKey = input<keyof T & string>('id' as keyof T & string);
  readonly searchable = input<boolean>(false);
  readonly paginated = input<boolean>(false);
  readonly pageSize = input<number>(10);
  readonly selectionMode = input<'none' | 'single' | 'multiple'>('none');
  readonly expandable = input<boolean>(false);
  readonly stickyHeader = input<boolean>(true);
  readonly resizable = input<boolean>(false);
  readonly columnVisibilityToggle = input<boolean>(false);
  readonly virtualScroll = input<boolean>(false);
  readonly virtualWindowSize = input<number>(40);
  readonly loading = input<boolean>(false);
  readonly emptyText = input<string>('No records found.');

  readonly selectedRows = model<T[]>([]);
  readonly rowClicked = output<T>();

  readonly expandedRowTemplate = contentChild<TemplateRef<{ $implicit: T }>>('expandedRow');

  readonly page = signal(1);
  readonly globalQuery = signal('');
  readonly columnFilters = signal<Record<string, string>>({});
  readonly hiddenColumns = signal<Set<string>>(new Set());
  readonly columnWidths = signal<Record<string, string>>({});
  readonly sortKey = signal<(keyof T & string) | null>(null);
  readonly sortDir = signal<UiSortDirection>(null);
  readonly expandedKeys = signal<Set<unknown>>(new Set());
  readonly virtualStart = signal(0);
  readonly radioGroupName = `ui-table-radio-${Math.random().toString(36).slice(2, 8)}`;

  readonly visibleColumns = computed(() =>
    this.columns().filter((c) => this.isColumnVisible(c))
  );

  readonly totalColSpan = computed(
    () =>
      this.visibleColumns().length +
      (this.selectionMode() !== 'none' ? 1 : 0) +
      (this.expandable() ? 1 : 0)
  );

  readonly filteredAndSorted = computed(() => {
    const gq = this.globalQuery().trim().toLowerCase();
    const cf = this.columnFilters();
    const cols = this.visibleColumns();

    let rows = this.data().filter((row) => {
      if (gq) {
        const matchesGlobal = cols.some((c) =>
          String(row[c.key] ?? '')
            .toLowerCase()
            .includes(gq)
        );
        if (!matchesGlobal) return false;
      }
      for (const [key, filterVal] of Object.entries(cf)) {
        const needle = filterVal.trim().toLowerCase();
        if (needle && !String(row[key] ?? '').toLowerCase().includes(needle)) {
          return false;
        }
      }
      return true;
    });

    const sk = this.sortKey();
    const sd = this.sortDir();
    if (sk && sd) {
      rows = [...rows].sort((a, b) => {
        const av = String(a[sk] ?? '');
        const bv = String(b[sk] ?? '');
        const cmp = av.localeCompare(bv, undefined, { numeric: true });
        return sd === 'asc' ? cmp : -cmp;
      });
    }
    return rows;
  });

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredAndSorted().length / this.pageSize()))
  );

  readonly renderedRows = computed(() => {
    const all = this.filteredAndSorted();
    if (this.virtualScroll()) {
      const start = this.virtualStart();
      return all.slice(start, start + this.virtualWindowSize());
    }
    if (!this.paginated()) return all;
    const start = (this.page() - 1) * this.pageSize();
    return all.slice(start, start + this.pageSize());
  });

  readonly allPageSelected = computed(() => {
    const pageRows = this.renderedRows();
    return pageRows.length > 0 && pageRows.every((r) => this.isRowSelected(r));
  });

  isColumnVisible(col: UiTableColumn<T>): boolean {
    if (this.hiddenColumns().has(col.key)) return false;
    return col.visible !== false;
  }

  toggleColumnVisibility(key: string): void {
    this.hiddenColumns.update((set) => {
      const next = new Set(set);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  toggleSort(key: keyof T & string): void {
    if (this.sortKey() !== key) {
      this.sortKey.set(key);
      this.sortDir.set('asc');
    } else if (this.sortDir() === 'asc') {
      this.sortDir.set('desc');
    } else {
      this.sortKey.set(null);
      this.sortDir.set(null);
    }
  }

  onGlobalSearch(event: Event): void {
    this.globalQuery.set((event.target as HTMLInputElement).value);
    this.page.set(1);
  }

  onColumnFilter(key: string, event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.columnFilters.update((prev) => ({ ...prev, [key]: val }));
    this.page.set(1);
  }

  onScroll(event: Event): void {
    if (!this.virtualScroll()) return;
    const el = event.target as HTMLElement;
    this.virtualStart.set(Math.max(0, Math.floor(el.scrollTop / 42) - 5));
  }

  trackRow(row: T, index: number): unknown {
    return row[this.rowKey()] ?? index;
  }

  isRowSelected(row: T): boolean {
    const key = this.rowKey();
    const id = row[key];
    return this.selectedRows().some((r) => (id !== undefined ? r[key] === id : r === row));
  }

  toggleRowSelection(row: T): void {
    if (this.selectionMode() === 'single') {
      this.selectedRows.set([row]);
      return;
    }
    if (this.selectionMode() === 'multiple') {
      if (this.isRowSelected(row)) {
        const key = this.rowKey();
        const id = row[key];
        this.selectedRows.update((rows) =>
          rows.filter((r) => (id !== undefined ? r[key] !== id : r !== row))
        );
      } else {
        this.selectedRows.update((rows) => [...rows, row]);
      }
    }
  }

  toggleAllPage(): void {
    const pageRows = this.renderedRows();
    if (this.allPageSelected()) {
      const pageSet = new Set(pageRows);
      this.selectedRows.update((rows) => rows.filter((r) => !pageSet.has(r)));
    } else {
      const next = [...this.selectedRows()];
      for (const r of pageRows) {
        if (!this.isRowSelected(r)) next.push(r);
      }
      this.selectedRows.set(next);
    }
  }

  isRowExpanded(row: T): boolean {
    return this.expandedKeys().has(row[this.rowKey()] ?? row);
  }

  toggleRowExpand(row: T): void {
    const k = row[this.rowKey()] ?? row;
    this.expandedKeys.update((set) => {
      const next = new Set(set);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  }

  onRowClick(row: T): void {
    this.rowClicked.emit(row);
  }

  startResize(event: MouseEvent, key: string): void {
    event.preventDefault();
    const startX = event.clientX;
    const th = (event.target as HTMLElement).closest('th');
    const startWidth = th ? th.getBoundingClientRect().width : 120;

    const onMove = (moveEvent: MouseEvent): void => {
      const nextWidth = Math.max(60, startWidth + (moveEvent.clientX - startX));
      this.columnWidths.update((prev) => ({ ...prev, [key]: `${nextWidth}px` }));
    };

    const onUp = (): void => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }
}
