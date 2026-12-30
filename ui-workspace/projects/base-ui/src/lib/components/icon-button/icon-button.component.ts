import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiSize, UiVariant } from '../../core/types';

@Component({
  selector: 'ui-icon-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="ui-icon-btn"
      [disabled]="disabled()"
      [attr.data-variant]="variant()"
      [attr.data-size]="size()"
      [attr.aria-label]="ariaLabel()"
    >
      <ng-content />
    </button>
  `,
  styles: `
    .ui-icon-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2.25rem;
      height: 2.25rem;
      border: 1px solid transparent;
      border-radius: var(--ui-radius);
      background: transparent;
      color: var(--ui-text);
      cursor: pointer;
    }
    .ui-icon-btn[data-size='sm'] {
      width: 1.75rem;
      height: 1.75rem;
    }
    .ui-icon-btn[data-size='lg'] {
      width: 2.75rem;
      height: 2.75rem;
    }
    .ui-icon-btn[data-variant='primary'] {
      background: var(--ui-primary);
      color: var(--ui-primary-foreground);
    }
    .ui-icon-btn[data-variant='outline'] {
      border-color: var(--ui-border-strong);
    }
    .ui-icon-btn:hover:not(:disabled) {
      filter: brightness(0.95);
      background: var(--ui-surface-muted);
    }
    .ui-icon-btn[data-variant='primary']:hover:not(:disabled) {
      background: var(--ui-primary-hover);
    }
    .ui-icon-btn:focus-visible {
      outline: var(--ui-focus-outline);
      outline-offset: var(--ui-focus-offset);
    }
    .ui-icon-btn:disabled {
      opacity: var(--ui-disabled-opacity);
      cursor: not-allowed;
    }
  `,
})
export class UiIconButtonComponent {
  readonly ariaLabel = input.required<string>();
  readonly variant = input<UiVariant>('ghost');
  readonly size = input<UiSize>('md');
  readonly disabled = input<boolean>(false);
}
