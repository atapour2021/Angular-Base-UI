import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiSeverity } from '../../core/types';

@Component({
  selector: 'ui-validation-message',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (message()) {
      <p
        class="ui-validation-message"
        [class.ui-validation-danger]="severity() === 'danger'"
        [class.ui-validation-warning]="severity() === 'warning'"
        [class.ui-validation-success]="severity() === 'success'"
        [attr.role]="severity() === 'danger' ? 'alert' : 'status'"
        aria-live="polite"
      >
        {{ message() }}
      </p>
    }
  `,
  styles: `
    .ui-validation-message {
      margin: var(--ui-space-1) 0 0;
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-xs);
      line-height: var(--ui-leading-tight);
      color: var(--ui-text-muted);
    }
    .ui-validation-danger {
      color: var(--ui-danger);
    }
    .ui-validation-warning {
      color: var(--ui-warning);
    }
    .ui-validation-success {
      color: var(--ui-success);
    }
  `,
})
export class UiValidationMessageComponent {
  readonly message = input<string>('');
  readonly severity = input<UiSeverity>('danger');
}
