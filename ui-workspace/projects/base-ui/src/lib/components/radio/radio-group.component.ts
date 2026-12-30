import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { UiControlValueAccessor } from '../../core/cva-base';
import { UiOption, UiOrientation } from '../../core/types';
import { nextUiId } from '../../utilities/id-generator';

@Component({
  selector: 'ui-radio-group',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiRadioGroupComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ui-radio-group"
      role="radiogroup"
      [attr.aria-label]="ariaLabel() || null"
      [attr.data-orientation]="orientation()"
    >
      @for (opt of options(); track opt.value) {
        <label
          class="ui-radio-item"
          [class.ui-disabled]="isControlDisabled() || !!opt.disabled"
        >
          <input
            type="radio"
            class="ui-radio-native"
            [name]="groupName()"
            [value]="opt.value"
            [checked]="value() === opt.value"
            [disabled]="isControlDisabled() || !!opt.disabled"
            (change)="selectOption(opt.value)"
            (blur)="markTouched()"
          />
          <span class="ui-radio-label">{{ opt.label }}</span>
        </label>
      }
    </div>
  `,
  styles: `
    .ui-radio-group {
      display: flex;
      flex-direction: column;
      gap: var(--ui-space-2);
    }
    .ui-radio-group[data-orientation='horizontal'] {
      flex-direction: row;
      flex-wrap: wrap;
      gap: var(--ui-space-4);
    }
    .ui-radio-item {
      display: inline-flex;
      align-items: center;
      gap: var(--ui-space-2);
      cursor: pointer;
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-sm);
      color: var(--ui-text);
    }
    .ui-radio-item.ui-disabled {
      opacity: var(--ui-disabled-opacity);
      cursor: not-allowed;
    }
    .ui-radio-native {
      width: 1rem;
      height: 1rem;
      accent-color: var(--ui-primary);
      cursor: inherit;
    }
    .ui-radio-native:focus-visible {
      outline: var(--ui-focus-outline);
      outline-offset: var(--ui-focus-offset);
    }
  `,
})
export class UiRadioGroupComponent<T = string> extends UiControlValueAccessor<T> {
  readonly groupName = input<string>(nextUiId('ui-radio-group'));
  readonly options = input<UiOption<T>[]>([]);
  readonly orientation = input<UiOrientation>('vertical');
  readonly ariaLabel = input<string>('');

  selectOption(val: T): void {
    if (!this.isControlDisabled() && !this.readonly()) {
      this.emitValue(val);
    }
  }
}
