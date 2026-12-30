import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { UiControlValueAccessor } from '../../core/cva-base';
import { UiSize } from '../../core/types';
import { nextUiId } from '../../utilities/id-generator';

@Component({
  selector: 'ui-number-input',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiNumberInputComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ui-number-wrapper"
      [attr.data-size]="size()"
      [class.ui-invalid]="invalid()"
      [class.ui-disabled]="isControlDisabled()"
    >
      <input
        class="ui-number-native"
        type="number"
        [id]="inputId()"
        [value]="value() ?? ''"
        [min]="min() ?? null"
        [max]="max() ?? null"
        [step]="step()"
        [placeholder]="placeholder()"
        [disabled]="isControlDisabled()"
        [readOnly]="readonly()"
        [required]="required()"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        [attr.aria-label]="ariaLabel() || null"
        (input)="onNativeInput($event)"
        (blur)="markTouched()"
      />
      @if (showSteppers() && !readonly()) {
        <div class="ui-number-steppers">
          <button
            type="button"
            class="ui-step-btn"
            aria-label="Increment"
            [disabled]="isControlDisabled()"
            (click)="adjust(1)"
          >
            +
          </button>
          <button
            type="button"
            class="ui-step-btn"
            aria-label="Decrement"
            [disabled]="isControlDisabled()"
            (click)="adjust(-1)"
          >
            −
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    .ui-number-wrapper {
      display: flex;
      align-items: stretch;
      width: 100%;
      background: var(--ui-surface);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      overflow: hidden;
    }
    .ui-number-wrapper:focus-within:not(.ui-disabled) {
      border-color: var(--ui-primary);
      box-shadow: 0 0 0 3px var(--ui-ring);
    }
    .ui-number-wrapper.ui-invalid {
      border-color: var(--ui-danger);
    }
    .ui-number-wrapper.ui-disabled {
      background: var(--ui-disabled-bg);
      opacity: var(--ui-disabled-opacity);
    }
    .ui-number-native {
      flex: 1 1 auto;
      min-width: 0;
      border: 0;
      outline: none;
      background: transparent;
      color: var(--ui-text);
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-sm);
      padding: var(--ui-space-2) var(--ui-space-3);
    }
    .ui-number-steppers {
      display: flex;
      border-left: 1px solid var(--ui-border);
    }
    .ui-step-btn {
      border: 0;
      background: var(--ui-surface-muted);
      color: var(--ui-text);
      padding: 0 var(--ui-space-2);
      cursor: pointer;
      font-size: var(--ui-text-sm);
    }
    .ui-step-btn:hover:not(:disabled) {
      background: var(--ui-border);
    }
    .ui-step-btn + .ui-step-btn {
      border-left: 1px solid var(--ui-border);
    }
  `,
})
export class UiNumberInputComponent extends UiControlValueAccessor<number> {
  readonly inputId = input<string>(nextUiId('ui-num'));
  readonly min = input<number | undefined>(undefined);
  readonly max = input<number | undefined>(undefined);
  readonly step = input<number>(1);
  readonly placeholder = input<string>('');
  readonly size = input<UiSize>('md');
  readonly showSteppers = input<boolean>(true);
  readonly ariaLabel = input<string>('');

  onNativeInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    if (raw === '') {
      this.emitValue(null);
      return;
    }
    const parsed = Number(raw);
    this.emitValue(Number.isNaN(parsed) ? null : parsed);
  }

  adjust(direction: 1 | -1): void {
    if (this.isControlDisabled() || this.readonly()) return;
    const current = this.value() ?? 0;
    let next = current + direction * this.step();
    const minVal = this.min();
    const maxVal = this.max();
    if (minVal !== undefined && next < minVal) next = minVal;
    if (maxVal !== undefined && next > maxVal) next = maxVal;
    this.emitValue(next);
  }
}
