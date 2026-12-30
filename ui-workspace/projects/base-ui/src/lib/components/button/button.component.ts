import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiSize, UiVariant } from '../../core/types';

@Component({
  selector: 'ui-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      class="ui-btn"
      [type]="type()"
      [disabled]="disabled() || loading()"
      [attr.data-variant]="variant()"
      [attr.data-size]="size()"
      [class.ui-btn-full]="fullWidth()"
      [attr.aria-busy]="loading() ? 'true' : null"
    >
      @if (loading()) {
        <span class="ui-btn-spinner" aria-hidden="true"></span>
      }
      <ng-content />
    </button>
  `,
  styles: `
    .ui-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--ui-space-2);
      border: 1px solid transparent;
      border-radius: var(--ui-radius);
      font-family: var(--ui-font-sans);
      font-weight: 500;
      font-size: var(--ui-text-sm);
      padding: var(--ui-space-2) var(--ui-space-4);
      cursor: pointer;
      transition: background-color var(--ui-duration-fast) var(--ui-ease-standard),
        border-color var(--ui-duration-fast) var(--ui-ease-standard);
    }
    .ui-btn:focus-visible {
      outline: var(--ui-focus-outline);
      outline-offset: var(--ui-focus-offset);
    }
    .ui-btn:disabled {
      opacity: var(--ui-disabled-opacity);
      cursor: not-allowed;
    }
    .ui-btn-full {
      width: 100%;
    }
    .ui-btn[data-size='sm'] {
      padding: var(--ui-space-1) var(--ui-space-3);
      font-size: var(--ui-text-xs);
    }
    .ui-btn[data-size='lg'] {
      padding: var(--ui-space-3) var(--ui-space-6);
      font-size: var(--ui-text-base);
    }
    .ui-btn[data-variant='primary'] {
      background: var(--ui-primary);
      color: var(--ui-primary-foreground);
    }
    .ui-btn[data-variant='primary']:hover:not(:disabled) {
      background: var(--ui-primary-hover);
    }
    .ui-btn[data-variant='secondary'] {
      background: var(--ui-secondary);
      color: var(--ui-secondary-foreground);
    }
    .ui-btn[data-variant='secondary']:hover:not(:disabled) {
      background: var(--ui-secondary-hover);
    }
    .ui-btn[data-variant='outline'] {
      background: transparent;
      border-color: var(--ui-border-strong);
      color: var(--ui-text);
    }
    .ui-btn[data-variant='outline']:hover:not(:disabled) {
      background: var(--ui-surface-muted);
    }
    .ui-btn[data-variant='ghost'] {
      background: transparent;
      color: var(--ui-text);
    }
    .ui-btn[data-variant='ghost']:hover:not(:disabled) {
      background: var(--ui-surface-muted);
    }
    .ui-btn[data-variant='danger'] {
      background: var(--ui-danger);
      color: var(--ui-danger-foreground);
    }
    .ui-btn[data-variant='danger']:hover:not(:disabled) {
      background: var(--ui-danger-hover);
    }
    .ui-btn-spinner {
      width: 0.875rem;
      height: 0.875rem;
      border: 2px solid currentColor;
      border-right-color: transparent;
      border-radius: var(--ui-radius-full);
      animation: ui-btn-spin 0.7s linear infinite;
    }
    @keyframes ui-btn-spin {
      to { transform: rotate(360deg); }
    }
  `,
})
export class UiButtonComponent {
  readonly variant = input<UiVariant>('primary');
  readonly size = input<UiSize>('md');
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly fullWidth = input<boolean>(false);
}
