import { ChangeDetectionStrategy, Component, forwardRef, input, signal } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { UiControlValueAccessor } from '../../core/cva-base';
import { UiSize } from '../../core/types';
import { nextUiId } from '../../utilities/id-generator';

@Component({
  selector: 'ui-password-input',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiPasswordInputComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ui-password-wrapper"
      [attr.data-size]="size()"
      [class.ui-invalid]="invalid()"
      [class.ui-disabled]="isControlDisabled()"
    >
      <input
        class="ui-password-native"
        [id]="inputId()"
        [type]="visible() ? 'text' : 'password'"
        [value]="value() ?? ''"
        [placeholder]="placeholder()"
        [disabled]="isControlDisabled()"
        [readOnly]="readonly()"
        [required]="required()"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        [attr.aria-label]="ariaLabel() || null"
        (input)="onNativeInput($event)"
        (blur)="markTouched()"
      />
      <button
        type="button"
        class="ui-password-toggle"
        [attr.aria-label]="visible() ? 'Hide password' : 'Show password'"
        [attr.aria-pressed]="visible()"
        [disabled]="isControlDisabled()"
        (click)="toggleVisibility()"
      >
        {{ visible() ? 'Hide' : 'Show' }}
      </button>
    </div>
  `,
  styles: `
    .ui-password-wrapper {
      display: flex;
      align-items: center;
      width: 100%;
      background: var(--ui-surface);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      overflow: hidden;
    }
    .ui-password-wrapper:focus-within:not(.ui-disabled) {
      border-color: var(--ui-primary);
      box-shadow: 0 0 0 3px var(--ui-ring);
    }
    .ui-password-wrapper.ui-invalid {
      border-color: var(--ui-danger);
    }
    .ui-password-wrapper.ui-disabled {
      background: var(--ui-disabled-bg);
      opacity: var(--ui-disabled-opacity);
    }
    .ui-password-native {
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
    .ui-password-toggle {
      border: 0;
      border-left: 1px solid var(--ui-border);
      background: var(--ui-surface-muted);
      color: var(--ui-text-muted);
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-xs);
      font-weight: 500;
      padding: var(--ui-space-2) var(--ui-space-3);
      cursor: pointer;
    }
    .ui-password-toggle:hover:not(:disabled) {
      color: var(--ui-text);
      background: var(--ui-border);
    }
    .ui-password-toggle:focus-visible {
      outline: var(--ui-focus-outline);
      outline-offset: -2px;
    }
  `,
})
export class UiPasswordInputComponent extends UiControlValueAccessor<string> {
  readonly inputId = input<string>(nextUiId('ui-pwd'));
  readonly placeholder = input<string>('');
  readonly size = input<UiSize>('md');
  readonly ariaLabel = input<string>('');
  readonly visible = signal(false);

  onNativeInput(event: Event): void {
    this.emitValue((event.target as HTMLInputElement).value);
  }

  toggleVisibility(): void {
    if (!this.isControlDisabled()) {
      this.visible.update((v) => !v);
    }
  }
}
