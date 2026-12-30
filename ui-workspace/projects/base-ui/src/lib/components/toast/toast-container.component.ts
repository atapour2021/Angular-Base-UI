import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { UiToastService } from './toast.service';

@Component({
  selector: 'ui-toast-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-toast-region" aria-live="polite" aria-label="Notifications">
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="ui-toast"
          role="status"
          [attr.data-severity]="toast.severity"
        >
          <div class="ui-toast-body">
            <strong class="ui-toast-title">{{ toast.title }}</strong>
            @if (toast.description) {
              <p class="ui-toast-desc">{{ toast.description }}</p>
            }
          </div>
          <button
            type="button"
            class="ui-toast-close"
            aria-label="Dismiss notification"
            (click)="toastService.dismiss(toast.id)"
          >
            ×
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    .ui-toast-region {
      position: fixed;
      top: var(--ui-space-4);
      right: var(--ui-space-4);
      z-index: var(--ui-z-toast);
      display: flex;
      flex-direction: column;
      gap: var(--ui-space-2);
      max-width: 360px;
      width: calc(100vw - 2rem);
      font-family: var(--ui-font-sans);
    }
    .ui-toast {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--ui-space-3);
      padding: var(--ui-space-3) var(--ui-space-4);
      border-radius: var(--ui-radius);
      border: 1px solid var(--ui-border);
      border-left: 4px solid var(--ui-info);
      background: var(--ui-surface);
      color: var(--ui-text);
      box-shadow: var(--ui-shadow-lg);
    }
    .ui-toast[data-severity='success'] {
      border-left-color: var(--ui-success);
    }
    .ui-toast[data-severity='warning'] {
      border-left-color: var(--ui-warning);
    }
    .ui-toast[data-severity='danger'] {
      border-left-color: var(--ui-danger);
    }
    .ui-toast-title {
      font-size: var(--ui-text-sm);
    }
    .ui-toast-desc {
      margin: var(--ui-space-1) 0 0;
      font-size: var(--ui-text-xs);
      color: var(--ui-text-muted);
    }
    .ui-toast-close {
      border: 0;
      background: transparent;
      color: var(--ui-text-muted);
      cursor: pointer;
      font-size: var(--ui-text-base);
      line-height: 1;
    }
  `,
})
export class UiToastContainerComponent {
  readonly toastService = inject(UiToastService);
}
