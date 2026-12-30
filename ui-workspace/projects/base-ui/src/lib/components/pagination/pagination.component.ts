import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';

@Component({
  selector: 'ui-pagination',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="ui-pagination" aria-label="Pagination">
      <button
        type="button"
        class="ui-pg-btn"
        [disabled]="page() <= 1"
        (click)="goTo(page() - 1)"
      >
        Previous
      </button>
      @for (p of pages(); track p) {
        <button
          type="button"
          class="ui-pg-btn"
          [class.ui-pg-active]="p === page()"
          [attr.aria-current]="p === page() ? 'page' : null"
          (click)="goTo(p)"
        >
          {{ p }}
        </button>
      }
      <button
        type="button"
        class="ui-pg-btn"
        [disabled]="page() >= totalPages()"
        (click)="goTo(page() + 1)"
      >
        Next
      </button>
    </nav>
  `,
  styles: `
    .ui-pagination {
      display: inline-flex;
      align-items: center;
      gap: var(--ui-space-1);
      font-family: var(--ui-font-sans);
    }
    .ui-pg-btn {
      padding: var(--ui-space-1) var(--ui-space-3);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius-sm);
      background: var(--ui-surface);
      color: var(--ui-text);
      font-size: var(--ui-text-sm);
      cursor: pointer;
    }
    .ui-pg-btn.ui-pg-active {
      background: var(--ui-primary);
      border-color: var(--ui-primary);
      color: var(--ui-primary-foreground);
    }
    .ui-pg-btn:disabled {
      opacity: var(--ui-disabled-opacity);
      cursor: not-allowed;
    }
    .ui-pg-btn:focus-visible {
      outline: var(--ui-focus-outline);
      outline-offset: var(--ui-focus-offset);
    }
  `,
})
export class UiPaginationComponent {
  readonly totalItems = input<number>(0);
  readonly pageSize = input<number>(10);
  readonly page = model<number>(1);

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.totalItems() / Math.max(1, this.pageSize())))
  );

  readonly pages = computed(() =>
    Array.from({ length: this.totalPages() }, (_, idx) => idx + 1)
  );

  goTo(target: number): void {
    const clamped = Math.max(1, Math.min(this.totalPages(), target));
    this.page.set(clamped);
  }
}
