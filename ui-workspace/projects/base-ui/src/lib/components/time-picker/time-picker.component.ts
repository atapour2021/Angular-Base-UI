import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { UiControlValueAccessor } from '../../core/cva-base';
import { nextUiId } from '../../utilities/id-generator';

@Component({
  selector: 'ui-time-picker',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiTimePickerComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <input
      type="time"
      class="ui-time-native"
      [id]="inputId()"
      [value]="value() ?? ''"
      [min]="min() || null"
      [max]="max() || null"
      [step]="step() ?? null"
      [disabled]="isControlDisabled()"
      [readOnly]="readonly()"
      [required]="required()"
      [class.ui-invalid]="invalid()"
      [attr.aria-invalid]="invalid() ? 'true' : null"
      [attr.aria-label]="ariaLabel() || null"
      (input)="onNativeInput($event)"
      (blur)="markTouched()"
    />
  `,
  styles: `
    .ui-time-native {
      width: 100%;
      box-sizing: border-box;
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      background: var(--ui-surface);
      color: var(--ui-text);
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-sm);
      padding: var(--ui-space-2) var(--ui-space-3);
      outline: none;
    }
    .ui-time-native:focus:not(:disabled) {
      border-color: var(--ui-primary);
      box-shadow: 0 0 0 3px var(--ui-ring);
    }
    .ui-time-native.ui-invalid {
      border-color: var(--ui-danger);
    }
    .ui-time-native:disabled {
      background: var(--ui-disabled-bg);
      opacity: var(--ui-disabled-opacity);
      cursor: not-allowed;
    }
  `,
})
export class UiTimePickerComponent extends UiControlValueAccessor<string> {
  readonly inputId = input<string>(nextUiId('ui-time'));
  readonly min = input<string>('');
  readonly max = input<string>('');
  readonly step = input<number | undefined>(undefined);
  readonly ariaLabel = input<string>('');

  onNativeInput(event: Event): void {
    this.emitValue((event.target as HTMLInputElement).value);
  }
}
