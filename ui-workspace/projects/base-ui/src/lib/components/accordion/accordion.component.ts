import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';

export interface UiAccordionItem {
  id: string;
  title: string;
  content: string;
  disabled?: boolean;
}

@Component({
  selector: 'ui-accordion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-accordion">
      @for (item of items(); track item.id) {
        <div class="ui-acc-item">
          <button
            type="button"
            class="ui-acc-trigger"
            [disabled]="!!item.disabled"
            [attr.aria-expanded]="isOpen(item.id)"
            (click)="toggle(item)"
          >
            <span>{{ item.title }}</span>
            <span aria-hidden="true">{{ isOpen(item.id) ? '−' : '+' }}</span>
          </button>
          @if (isOpen(item.id)) {
            <div class="ui-acc-panel">{{ item.content }}</div>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .ui-accordion {
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      overflow: hidden;
      font-family: var(--ui-font-sans);
    }
    .ui-acc-item + .ui-acc-item {
      border-top: 1px solid var(--ui-border);
    }
    .ui-acc-trigger {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      padding: var(--ui-space-3) var(--ui-space-4);
      border: 0;
      background: var(--ui-surface);
      color: var(--ui-text);
      font-size: var(--ui-text-sm);
      font-weight: 500;
      text-align: left;
      cursor: pointer;
    }
    .ui-acc-trigger:hover:not(:disabled) {
      background: var(--ui-surface-muted);
    }
    .ui-acc-trigger:focus-visible {
      outline: var(--ui-focus-outline);
      outline-offset: -2px;
    }
    .ui-acc-panel {
      padding: var(--ui-space-3) var(--ui-space-4);
      background: var(--ui-surface-elevated);
      color: var(--ui-text-muted);
      font-size: var(--ui-text-sm);
      border-top: 1px solid var(--ui-border);
    }
  `,
})
export class UiAccordionComponent {
  readonly items = input<UiAccordionItem[]>([]);
  readonly multiple = input<boolean>(false);
  readonly openIds = signal<Set<string>>(new Set());

  isOpen(id: string): boolean {
    return this.openIds().has(id);
  }

  toggle(item: UiAccordionItem): void {
    if (item.disabled) return;
    this.openIds.update((set) => {
      const next = this.multiple() ? new Set(set) : new Set<string>();
      if (set.has(item.id)) next.delete(item.id);
      else next.add(item.id);
      return next;
    });
  }
}
