import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { UiSeverity } from '../../core/types';

@Component({
  selector: 'ui-alert',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-alert" role="alert" [attr.data-severity]="severity()">
      <div class="ui-alert-content">
        @if (title()) {
          <strong class="ui-alert-title">{{ title() }}</strong>
        }
        <div class="ui-alert-body">
          <ng-content />
        </div>
      </div>
      @if (dismissible()) {
        <button
          type="button"
          class="ui-alert-close"
          aria-label="Dismiss alert"
          (click)="dismissed.emit()"
        >
          ×
        </button>
      }
    </div>
  `,
  styles: `
    .ui-alert {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--ui-space-3);
      padding: var(--ui-space-3) var(--ui-space-4);
      border-radius: var(--ui-radius);
      border: 1px solid var(--ui-border);
      background: var(--ui-info-subtle);
      color: var(--ui-text);
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-sm);
    }
    .ui-alert[data-severity='success'] {
      background: var(--ui-success-subtle);
    }
    .ui-alert[data-severity='warning'] {
      background: var(--ui-warning-subtle);
    }
    .ui-alert[data-severity='danger'] {
      background: var(--ui-danger-subtle);
    }
    .ui-alert-title {
      display: block;
      margin-bottom: var(--ui-space-1);
    }
    .ui-alert-close {
      border: 0;
      background: transparent;
      color: var(--ui-text-muted);
      cursor: pointer;
      font-size: var(--ui-text-base);
    }
  `,
})
export class UiAlertComponent {
  readonly title = input<string>('');
  readonly severity = input<UiSeverity>('info');
  readonly dismissible = input<boolean>(false);
  readonly dismissed = output<void>();
}
