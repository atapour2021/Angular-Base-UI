import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { UiControlValueAccessor } from '../../core/cva-base';
import { nextUiId } from '../../utilities/id-generator';

@Component({
  selector: 'ui-checkbox',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiCheckboxComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="ui-checkbox" [class.ui-disabled]="isControlDisabled()" [attr.for]="inputId()">
      <input
        type="checkbox"
        class="ui-checkbox-native"
        [id]="inputId()"
        [checked]="!!value()"
        [indeterminate]="indeterminate()"
        [disabled]="isControlDisabled()"
        [required]="required()"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        (change)="onNativeChange($event)"
        (blur)="markTouched()"
      />
      <span class="ui-checkbox-label">
        <ng-content />
        @if (label()) {
          {{ label() }}
        }
      </span>
    </label>
  `,
  styles: `
    .ui-checkbox {
      display: inline-flex;
      align-items: center;
      gap: var(--ui-space-2);
      cursor: pointer;
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-sm);
      color: var(--ui-text);
      user-select: none;
    }
    .ui-checkbox.ui-disabled {
      opacity: var(--ui-disabled-opacity);
      cursor: not-allowed;
    }
    .ui-checkbox-native {
      width: 1rem;
      height: 1rem;
      accent-color: var(--ui-primary);
      cursor: inherit;
    }
    .ui-checkbox-native:focus-visible {
      outline: var(--ui-focus-outline);
      outline-offset: var(--ui-focus-offset);
    }
  `,
})
export class UiCheckboxComponent extends UiControlValueAccessor<boolean> {
  readonly inputId = input<string>(nextUiId('ui-chk'));
  readonly label = input<string>('');
  readonly indeterminate = input<boolean>(false);

  onNativeChange(event: Event): void {
    if (this.readonly()) {
      (event.target as HTMLInputElement).checked = !!this.value();
      return;
    }
    this.emitValue((event.target as HTMLInputElement).checked);
  }
}
