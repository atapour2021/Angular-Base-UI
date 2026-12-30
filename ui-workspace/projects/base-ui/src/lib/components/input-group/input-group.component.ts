import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiSize } from '../../core/types';

@Component({
  selector: 'ui-input-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-input-group" [attr.data-size]="size()">
      @if (prefix()) {
        <span class="ui-input-addon ui-input-prefix">{{ prefix() }}</span>
      }
      <div class="ui-input-group-slot">
        <ng-content />
      </div>
      @if (suffix()) {
        <span class="ui-input-addon ui-input-suffix">{{ suffix() }}</span>
      }
    </div>
  `,
  styles: `
    .ui-input-group {
      display: flex;
      align-items: stretch;
      width: 100%;
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      background: var(--ui-surface);
      overflow: hidden;
      transition: border-color var(--ui-duration-fast) var(--ui-ease-standard);
    }
    .ui-input-group:focus-within {
      border-color: var(--ui-primary);
      box-shadow: 0 0 0 3px var(--ui-ring);
    }
    .ui-input-group-slot {
      flex: 1 1 auto;
      min-width: 0;
    }
    .ui-input-addon {
      display: inline-flex;
      align-items: center;
      padding: 0 var(--ui-space-3);
      background: var(--ui-surface-muted);
      color: var(--ui-text-muted);
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-sm);
      white-space: nowrap;
    }
    .ui-input-prefix {
      border-right: 1px solid var(--ui-border);
    }
    .ui-input-suffix {
      border-left: 1px solid var(--ui-border);
    }
  `,
})
export class UiInputGroupComponent {
  readonly prefix = input<string>('');
  readonly suffix = input<string>('');
  readonly size = input<UiSize>('md');
}
