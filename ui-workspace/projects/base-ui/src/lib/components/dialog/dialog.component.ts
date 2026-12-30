import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { UiFocusTrapDirective } from '../../directives/focus-trap.directive';

@Component({
  selector: 'ui-dialog',
  imports: [UiFocusTrapDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open()) {
      <div
        class="ui-dialog-backdrop"
        (click)="closeOnBackdrop() && open.set(false)"
        (keydown.escape)="open.set(false)"
      >
        <div
          class="ui-dialog-panel"
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="title() || 'Dialog'"
          [style.maxWidth]="maxWidth()"
          [uiFocusTrap]="true"
          (click)="$event.stopPropagation()"
        >
          @if (title()) {
            <div class="ui-dialog-header">
              <h2 class="ui-dialog-title">{{ title() }}</h2>
              <button
                type="button"
                class="ui-dialog-close"
                aria-label="Close dialog"
                (click)="open.set(false)"
              >
                ×
              </button>
            </div>
          }
          <div class="ui-dialog-body">
            <ng-content />
          </div>
          <div class="ui-dialog-footer">
            <ng-content select="[uiDialogFooter]" />
          </div>
        </div>
      </div>
    }
  `,
  styles: `
    .ui-dialog-backdrop {
      position: fixed;
      inset: 0;
      z-index: var(--ui-z-modal);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--ui-space-4);
      background: rgba(15, 23, 42, 0.55);
    }
    .ui-dialog-panel {
      width: 100%;
      background: var(--ui-surface);
      color: var(--ui-text);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius-lg);
      box-shadow: var(--ui-shadow-xl);
      overflow: hidden;
      font-family: var(--ui-font-sans);
    }
    .ui-dialog-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--ui-space-4);
      border-bottom: 1px solid var(--ui-border);
    }
    .ui-dialog-title {
      margin: 0;
      font-size: var(--ui-text-lg);
      font-weight: 600;
    }
    .ui-dialog-close {
      border: 0;
      background: transparent;
      color: var(--ui-text-muted);
      font-size: 1.25rem;
      cursor: pointer;
    }
    .ui-dialog-body {
      padding: var(--ui-space-4);
      font-size: var(--ui-text-sm);
    }
    .ui-dialog-footer {
      display: flex;
      justify-content: flex-end;
      gap: var(--ui-space-2);
      padding: 0 var(--ui-space-4) var(--ui-space-4);
    }
  `,
})
export class UiDialogComponent {
  readonly open = model<boolean>(false);
  readonly title = input<string>('');
  readonly maxWidth = input<string>('480px');
  readonly closeOnBackdrop = input<boolean>(true);
}
