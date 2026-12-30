import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { UiFocusTrapDirective } from '../../directives/focus-trap.directive';

@Component({
  selector: 'ui-drawer',
  imports: [UiFocusTrapDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open()) {
      <div
        class="ui-drawer-backdrop"
        (click)="open.set(false)"
        (keydown.escape)="open.set(false)"
      >
        <aside
          class="ui-drawer-panel"
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="title() || 'Drawer'"
          [attr.data-position]="position()"
          [style.width]="width()"
          [uiFocusTrap]="true"
          (click)="$event.stopPropagation()"
        >
          <div class="ui-drawer-header">
            <h2 class="ui-drawer-title">{{ title() }}</h2>
            <button
              type="button"
              class="ui-drawer-close"
              aria-label="Close drawer"
              (click)="open.set(false)"
            >
              ×
            </button>
          </div>
          <div class="ui-drawer-body">
            <ng-content />
          </div>
        </aside>
      </div>
    }
  `,
  styles: `
    .ui-drawer-backdrop {
      position: fixed;
      inset: 0;
      z-index: var(--ui-z-modal);
      background: rgba(15, 23, 42, 0.5);
      display: flex;
      justify-content: flex-end;
    }
    .ui-drawer-panel {
      height: 100%;
      max-width: 100vw;
      background: var(--ui-surface);
      color: var(--ui-text);
      border-left: 1px solid var(--ui-border);
      box-shadow: var(--ui-shadow-xl);
      display: flex;
      flex-direction: column;
      font-family: var(--ui-font-sans);
    }
    .ui-drawer-panel[data-position='left'] {
      margin-right: auto;
      border-left: 0;
      border-right: 1px solid var(--ui-border);
    }
    .ui-drawer-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--ui-space-4);
      border-bottom: 1px solid var(--ui-border);
    }
    .ui-drawer-title {
      margin: 0;
      font-size: var(--ui-text-lg);
    }
    .ui-drawer-close {
      border: 0;
      background: transparent;
      color: var(--ui-text-muted);
      font-size: 1.25rem;
      cursor: pointer;
    }
    .ui-drawer-body {
      flex: 1 1 auto;
      overflow-y: auto;
      padding: var(--ui-space-4);
    }
  `,
})
export class UiDrawerComponent {
  readonly open = model<boolean>(false);
  readonly title = input<string>('');
  readonly position = input<'left' | 'right'>('right');
  readonly width = input<string>('360px');
}
