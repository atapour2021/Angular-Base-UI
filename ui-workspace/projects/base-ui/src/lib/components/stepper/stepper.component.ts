import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

export interface UiStepItem {
  id: string;
  label: string;
  description?: string;
}

@Component({
  selector: 'ui-stepper',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ol class="ui-stepper" aria-label="Progress steps">
      @for (step of steps(); track step.id; let i = $index) {
        <li
          class="ui-step"
          [class.ui-step-active]="i === activeIndex()"
          [class.ui-step-done]="i < activeIndex()"
        >
          <button
            type="button"
            class="ui-step-btn"
            [attr.aria-current]="i === activeIndex() ? 'step' : null"
            (click)="activeIndex.set(i)"
          >
            <span class="ui-step-index">{{ i < activeIndex() ? '✓' : i + 1 }}</span>
            <span class="ui-step-text">
              <span class="ui-step-label">{{ step.label }}</span>
              @if (step.description) {
                <span class="ui-step-desc">{{ step.description }}</span>
              }
            </span>
          </button>
        </li>
      }
    </ol>
  `,
  styles: `
    .ui-stepper {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ui-space-4);
      margin: 0;
      padding: 0;
      list-style: none;
      font-family: var(--ui-font-sans);
    }
    .ui-step-btn {
      display: inline-flex;
      align-items: center;
      gap: var(--ui-space-2);
      border: 0;
      background: transparent;
      cursor: pointer;
      padding: var(--ui-space-1);
      text-align: left;
    }
    .ui-step-index {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 1.75rem;
      height: 1.75rem;
      border-radius: var(--ui-radius-full);
      border: 1px solid var(--ui-border-strong);
      font-size: var(--ui-text-xs);
      font-weight: 600;
      color: var(--ui-text-muted);
    }
    .ui-step-active .ui-step-index {
      background: var(--ui-primary);
      border-color: var(--ui-primary);
      color: var(--ui-primary-foreground);
    }
    .ui-step-done .ui-step-index {
      background: var(--ui-success);
      border-color: var(--ui-success);
      color: var(--ui-success-foreground);
    }
    .ui-step-text {
      display: flex;
      flex-direction: column;
    }
    .ui-step-label {
      font-size: var(--ui-text-sm);
      font-weight: 500;
      color: var(--ui-text);
    }
    .ui-step-desc {
      font-size: var(--ui-text-xs);
      color: var(--ui-text-subtle);
    }
  `,
})
export class UiStepperComponent {
  readonly steps = input<UiStepItem[]>([]);
  readonly activeIndex = model<number>(0);
}
