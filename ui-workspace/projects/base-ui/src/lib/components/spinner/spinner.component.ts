import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiSize } from '../../core/types';

@Component({
  selector: 'ui-spinner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="ui-spinner"
      role="status"
      [attr.data-size]="size()"
      [attr.aria-label]="label()"
    ></span>
  `,
  styles: `
    .ui-spinner {
      display: inline-block;
      width: 1.25rem;
      height: 1.25rem;
      border: 2px solid var(--ui-border);
      border-top-color: var(--ui-primary);
      border-radius: var(--ui-radius-full);
      animation: ui-spin 0.7s linear infinite;
    }
    .ui-spinner[data-size='sm'] {
      width: 0.875rem;
      height: 0.875rem;
    }
    .ui-spinner[data-size='lg'] {
      width: 2rem;
      height: 2rem;
      border-width: 3px;
    }
    @keyframes ui-spin {
      to { transform: rotate(360deg); }
    }
  `,
})
export class UiSpinnerComponent {
  readonly size = input<UiSize>('md');
  readonly label = input<string>('Loading');
}
