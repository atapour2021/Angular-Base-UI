import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ui-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-empty">
      <div class="ui-empty-icon" aria-hidden="true">{{ icon() }}</div>
      <h3 class="ui-empty-title">{{ title() }}</h3>
      @if (description()) {
        <p class="ui-empty-desc">{{ description() }}</p>
      }
      <div class="ui-empty-actions">
        <ng-content />
      </div>
    </div>
  `,
  styles: `
    .ui-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: var(--ui-space-8);
      border: 1px dashed var(--ui-border-strong);
      border-radius: var(--ui-radius-lg);
      font-family: var(--ui-font-sans);
    }
    .ui-empty-icon {
      font-size: 2rem;
      margin-bottom: var(--ui-space-2);
    }
    .ui-empty-title {
      margin: 0 0 var(--ui-space-1);
      font-size: var(--ui-text-base);
      color: var(--ui-text);
    }
    .ui-empty-desc {
      margin: 0 0 var(--ui-space-4);
      font-size: var(--ui-text-sm);
      color: var(--ui-text-muted);
    }
  `,
})
export class UiEmptyStateComponent {
  readonly title = input<string>('No data available');
  readonly description = input<string>('');
  readonly icon = input<string>('∅');
}
