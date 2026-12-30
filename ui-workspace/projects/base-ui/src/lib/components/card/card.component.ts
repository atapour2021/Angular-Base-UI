import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ui-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="ui-card" [class.ui-card-elevated]="elevated()">
      @if (title()) {
        <header class="ui-card-header">
          <h3 class="ui-card-title">{{ title() }}</h3>
          @if (subtitle()) {
            <p class="ui-card-subtitle">{{ subtitle() }}</p>
          }
        </header>
      }
      <div class="ui-card-body">
        <ng-content />
      </div>
      <footer class="ui-card-footer">
        <ng-content select="[uiCardFooter]" />
      </footer>
    </article>
  `,
  styles: `
    .ui-card {
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius-lg);
      background: var(--ui-surface);
      color: var(--ui-text);
      font-family: var(--ui-font-sans);
      overflow: hidden;
    }
    .ui-card-elevated {
      box-shadow: var(--ui-shadow-md);
    }
    .ui-card-header {
      padding: var(--ui-space-4) var(--ui-space-5);
      border-bottom: 1px solid var(--ui-border);
    }
    .ui-card-title {
      margin: 0;
      font-size: var(--ui-text-base);
      font-weight: 600;
    }
    .ui-card-subtitle {
      margin: var(--ui-space-1) 0 0;
      font-size: var(--ui-text-xs);
      color: var(--ui-text-muted);
    }
    .ui-card-body {
      padding: var(--ui-space-5);
    }
    .ui-card-footer:empty {
      display: none;
    }
    .ui-card-footer {
      padding: var(--ui-space-3) var(--ui-space-5);
      border-top: 1px solid var(--ui-border);
      background: var(--ui-surface-elevated);
    }
  `,
})
export class UiCardComponent {
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly elevated = input<boolean>(false);
}
