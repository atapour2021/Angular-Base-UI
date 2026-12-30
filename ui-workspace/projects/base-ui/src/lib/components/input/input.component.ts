import { ChangeDetectionStrategy, Component, forwardRef, input, output } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { UiControlValueAccessor } from '../../core/cva-base';
import { UiSize } from '../../core/types';
import { nextUiId } from '../../utilities/id-generator';

export type UiInputType = 'text' | 'email' | 'search' | 'url' | 'tel';

@Component({
  selector: 'ui-input',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiInputComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ui-input-wrapper"
      [attr.data-size]="size()"
      [class.ui-invalid]="invalid()"
      [class.ui-disabled]="isControlDisabled()"
    >
      <input
        class="ui-input-native"
        [id]="inputId()"
        [type]="type()"
        [value]="value() ?? ''"
        [placeholder]="placeholder()"
        [disabled]="isControlDisabled()"
        [readOnly]="readonly()"
        [required]="required()"
        [attr.autocomplete]="autocomplete() || null"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        [attr.aria-label]="ariaLabel() || null"
        (input)="onNativeInput($event)"
        (blur)="onNativeBlur()"
      />
      @if (type() === 'search' && clearable() && (value() ?? '').length > 0 && !isControlDisabled() && !readonly()) {
        <button
          type="button"
          class="ui-input-clear"
          aria-label="Clear search"
          (click)="clear()"
        >
          ×
        </button>
      }
    </div>
  `,
  styles: `
    .ui-input-wrapper {
      display: flex;
      align-items: center;
      width: 100%;
      background: var(--ui-surface);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      transition: border-color var(--ui-duration-fast) var(--ui-ease-standard),
        box-shadow var(--ui-duration-fast) var(--ui-ease-standard);
    }
    .ui-input-wrapper:focus-within:not(.ui-disabled) {
      border-color: var(--ui-primary);
      box-shadow: 0 0 0 3px var(--ui-ring);
    }
    .ui-input-wrapper.ui-invalid {
      border-color: var(--ui-danger);
    }
    .ui-input-wrapper.ui-disabled {
      background: var(--ui-disabled-bg);
      opacity: var(--ui-disabled-opacity);
      cursor: not-allowed;
    }
    .ui-input-native {
      width: 100%;
      border: 0;
      outline: none;
      background: transparent;
      color: var(--ui-text);
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-sm);
      padding: var(--ui-space-2) var(--ui-space-3);
      line-height: var(--ui-leading-normal);
    }
    .ui-input-wrapper[data-size='sm'] .ui-input-native {
      padding: var(--ui-space-1) var(--ui-space-2);
      font-size: var(--ui-text-xs);
    }
    .ui-input-wrapper[data-size='lg'] .ui-input-native {
      padding: var(--ui-space-3) var(--ui-space-4);
      font-size: var(--ui-text-base);
    }
    .ui-input-native::placeholder {
      color: var(--ui-text-subtle);
    }
    .ui-input-native:disabled {
      cursor: not-allowed;
      color: var(--ui-disabled-text);
    }
    .ui-input-clear {
      border: 0;
      background: transparent;
      color: var(--ui-text-subtle);
      cursor: pointer;
      padding: 0 var(--ui-space-2);
      font-size: var(--ui-text-base);
      line-height: 1;
    }
    .ui-input-clear:hover {
      color: var(--ui-text);
    }
  `,
})
export class UiInputComponent extends UiControlValueAccessor<string> {
  readonly inputId = input<string>(nextUiId('ui-input'));
  readonly type = input<UiInputType>('text');
  readonly placeholder = input<string>('');
  readonly size = input<UiSize>('md');
  readonly clearable = input<boolean>(true);
  readonly autocomplete = input<string>('');
  readonly ariaLabel = input<string>('');
  readonly cleared = output<void>();

  onNativeInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.emitValue(target.value);
  }

  onNativeBlur(): void {
    this.markTouched();
  }

  clear(): void {
    this.emitValue('');
    this.cleared.emit();
  }
}
