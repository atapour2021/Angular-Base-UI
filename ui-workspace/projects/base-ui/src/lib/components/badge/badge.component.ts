import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiSeverity } from '../../core/types';

@Component({
  selector: 'ui-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="ui-badge" [attr.data-severity]="severity()">
      <ng-content />
    </span>
  `,
  styles: `
    .ui-badge {
      display: inline-flex;
      align-items: center;
      padding: 2px var(--ui-space-2);
      border-radius: var(--ui-radius-full);
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-xs);
      font-weight: 600;
      background: var(--ui-primary-subtle);
      color: var(--ui-primary);
    }
    .ui-badge[data-severity='success'] {
      background: var(--ui-success-subtle);
      color: var(--ui-success);
    }
    .ui-badge[data-severity='warning'] {
      background: var(--ui-warning-subtle);
      color: var(--ui-warning);
    }
    .ui-badge[data-severity='danger'] {
      background: var(--ui-danger-subtle);
      color: var(--ui-danger);
    }
  `,
})
export class UiBadgeComponent {
  readonly severity = input<UiSeverity>('info');
}
