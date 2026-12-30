import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { UiControlValueAccessor } from '../../core/cva-base';

@Component({
  selector: 'ui-color-picker',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiColorPickerComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-color-picker">
      <input
        type="color"
        class="ui-color-swatch"
        [value]="value() ?? '#2563eb'"
        [disabled]="isControlDisabled()"
        [attr.aria-label]="ariaLabel()"
        (input)="onColorInput($event)"
      />
      <span class="ui-color-hex">{{ value() ?? '#2563eb' }}</span>
    </div>
  `,
  styles: `
    .ui-color-picker {
      display: inline-flex;
      align-items: center;
      gap: var(--ui-space-2);
      padding: var(--ui-space-1) var(--ui-space-2);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      background: var(--ui-surface);
      font-family: var(--ui-font-mono);
      font-size: var(--ui-text-xs);
    }
    .ui-color-swatch {
      width: 1.75rem;
      height: 1.75rem;
      border: 0;
      padding: 0;
      background: transparent;
      cursor: pointer;
    }
  `,
})
export class UiColorPickerComponent extends UiControlValueAccessor<string> {
  readonly ariaLabel = input<string>('Pick a color');

  onColorInput(event: Event): void {
    if (!this.readonly()) {
      this.emitValue((event.target as HTMLInputElement).value);
      this.markTouched();
    }
  }
}
