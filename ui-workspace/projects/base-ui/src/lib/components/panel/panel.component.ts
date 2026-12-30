import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';

@Component({
  selector: 'ui-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="ui-panel">
      <header class="ui-panel-header">
        <h3 class="ui-panel-title">{{ title() }}</h3>
        @if (collapsible()) {
          <button
            type="button"
            class="ui-panel-toggle"
            [attr.aria-expanded]="!collapsed()"
            (click)="collapsed.set(!collapsed())"
          >
            {{ collapsed() ? 'Expand' : 'Collapse' }}
          </button>
        }
      </header>
      @if (!collapsed()) {
        <div class="ui-panel-body">
          <ng-content />
        </div>
      }
    </section>
  `,
  styles: `
    .ui-panel {
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      background: var(--ui-surface);
      font-family: var(--ui-font-sans);
    }
    .ui-panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--ui-space-3) var(--ui-space-4);
      background: var(--ui-surface-elevated);
      border-bottom: 1px solid var(--ui-border);
    }
    .ui-panel-title {
      margin: 0;
      font-size: var(--ui-text-sm);
      font-weight: 600;
      color: var(--ui-text);
    }
    .ui-panel-toggle {
      border: 0;
      background: transparent;
      color: var(--ui-primary);
      font-size: var(--ui-text-xs);
      cursor: pointer;
    }
    .ui-panel-body {
      padding: var(--ui-space-4);
    }
  `,
})
export class UiPanelComponent {
  readonly title = input<string>('');
  readonly collapsible = input<boolean>(false);
  readonly collapsed = signal(false);
}
