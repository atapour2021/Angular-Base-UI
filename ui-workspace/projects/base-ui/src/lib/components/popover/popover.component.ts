import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { UiClickOutsideDirective } from '../../directives/click-outside.directive';

@Component({
  selector: 'ui-popover',
  imports: [UiClickOutsideDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-popover" (uiClickOutside)="open.set(false)" (keydown.escape)="open.set(false)">
      <button
        type="button"
        class="ui-popover-trigger"
        [attr.aria-expanded]="open()"
        (click)="open.set(!open())"
      >
        {{ triggerLabel() }}
      </button>
      @if (open()) {
        <div class="ui-popover-panel" role="dialog">
          <ng-content />
        </div>
      }
    </div>
  `,
  styles: `
    .ui-popover {
      position: relative;
      display: inline-block;
      font-family: var(--ui-font-sans);
    }
    .ui-popover-trigger {
      padding: var(--ui-space-2) var(--ui-space-3);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      background: var(--ui-surface);
      color: var(--ui-text);
      font-size: var(--ui-text-sm);
      cursor: pointer;
    }
    .ui-popover-panel {
      position: absolute;
      top: calc(100% + 6px);
      left: 0;
      z-index: var(--ui-z-popover);
      min-width: 220px;
      padding: var(--ui-space-3);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      background: var(--ui-surface);
      color: var(--ui-text);
      box-shadow: var(--ui-shadow-lg);
    }
  `,
})
export class UiPopoverComponent {
  readonly triggerLabel = input<string>('Open popover');
  readonly open = signal(false);
}
