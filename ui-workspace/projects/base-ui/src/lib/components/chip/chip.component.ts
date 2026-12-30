import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'ui-chip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="ui-chip" [class.ui-chip-selected]="selected()">
      <ng-content />
      @if (removable()) {
        <button
          type="button"
          class="ui-chip-remove"
          aria-label="Remove"
          (click)="removed.emit()"
        >
          ×
        </button>
      }
    </span>
  `,
  styles: `
    .ui-chip {
      display: inline-flex;
      align-items: center;
      gap: var(--ui-space-1);
      padding: var(--ui-space-1) var(--ui-space-3);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius-full);
      background: var(--ui-surface-muted);
      color: var(--ui-text);
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-xs);
      font-weight: 500;
    }
    .ui-chip-selected {
      background: var(--ui-primary-subtle);
      border-color: var(--ui-primary);
      color: var(--ui-primary);
    }
    .ui-chip-remove {
      border: 0;
      background: transparent;
      color: inherit;
      cursor: pointer;
      padding: 0;
      font-size: var(--ui-text-sm);
      line-height: 1;
    }
  `,
})
export class UiChipComponent {
  readonly removable = input<boolean>(false);
  readonly selected = input<boolean>(false);
  readonly removed = output<void>();
}
