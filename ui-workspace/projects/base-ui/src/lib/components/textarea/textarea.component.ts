import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { UiControlValueAccessor } from '../../core/cva-base';
import { nextUiId } from '../../utilities/id-generator';

@Component({
  selector: 'ui-textarea',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiTextareaComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-textarea-wrapper">
      <textarea
        class="ui-textarea-native"
        [id]="inputId()"
        [rows]="rows()"
        [value]="value() ?? ''"
        [placeholder]="placeholder()"
        [disabled]="isControlDisabled()"
        [readOnly]="readonly()"
        [required]="required()"
        [attr.maxlength]="maxLength() ?? null"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        [attr.aria-label]="ariaLabel() || null"
        [class.ui-invalid]="invalid()"
        (input)="onNativeInput($event)"
        (blur)="markTouched()"
      ></textarea>
      @if (maxLength() !== undefined) {
        <div class="ui-textarea-counter" aria-live="polite">
          {{ (value() ?? '').length }} / {{ maxLength() }}
        </div>
      }
    </div>
  `,
  styles: `
    .ui-textarea-wrapper {
      display: flex;
      flex-direction: column;
      gap: var(--ui-space-1);
      width: 100%;
    }
    .ui-textarea-native {
      width: 100%;
      box-sizing: border-box;
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      background: var(--ui-surface);
      color: var(--ui-text);
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-sm);
      line-height: var(--ui-leading-normal);
      padding: var(--ui-space-2) var(--ui-space-3);
      resize: vertical;
      outline: none;
    }
    .ui-textarea-native:focus:not(:disabled) {
      border-color: var(--ui-primary);
      box-shadow: 0 0 0 3px var(--ui-ring);
    }
    .ui-textarea-native.ui-invalid {
      border-color: var(--ui-danger);
    }
    .ui-textarea-native:disabled {
      background: var(--ui-disabled-bg);
      color: var(--ui-disabled-text);
      opacity: var(--ui-disabled-opacity);
      cursor: not-allowed;
    }
    .ui-textarea-counter {
      text-align: right;
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-xs);
      color: var(--ui-text-subtle);
    }
  `,
})
export class UiTextareaComponent extends UiControlValueAccessor<string> {
  readonly inputId = input<string>(nextUiId('ui-textarea'));
  readonly rows = input<number>(4);
  readonly placeholder = input<string>('');
  readonly maxLength = input<number | undefined>(undefined);
  readonly ariaLabel = input<string>('');

  onNativeInput(event: Event): void {
    this.emitValue((event.target as HTMLTextAreaElement).value);
  }
}
