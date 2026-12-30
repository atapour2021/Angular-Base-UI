import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { UiControlValueAccessor } from '../../core/cva-base';
import { nextUiId } from '../../utilities/id-generator';

@Component({
  selector: 'ui-switch',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiSwitchComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-switch-wrapper">
      <button
        type="button"
        role="switch"
        class="ui-switch-track"
        [id]="inputId()"
        [class.ui-switch-checked]="!!value()"
        [disabled]="isControlDisabled()"
        [attr.aria-checked]="!!value()"
        [attr.aria-readonly]="readonly() ? 'true' : null"
        [attr.aria-label]="ariaLabel() || label() || null"
        (click)="toggle()"
        (blur)="markTouched()"
      >
        <span class="ui-switch-thumb"></span>
      </button>
      @if (label()) {
        <label class="ui-switch-label" [attr.for]="inputId()">{{ label() }}</label>
      }
    </div>
  `,
  styles: `
    .ui-switch-wrapper {
      display: inline-flex;
      align-items: center;
      gap: var(--ui-space-2);
    }
    .ui-switch-track {
      position: relative;
      display: inline-flex;
      align-items: center;
      width: 2.5rem;
      height: 1.375rem;
      padding: 2px;
      border: 0;
      border-radius: var(--ui-radius-full);
      background: var(--ui-border-strong);
      cursor: pointer;
      transition: background-color var(--ui-duration-fast) var(--ui-ease-standard);
    }
    .ui-switch-track.ui-switch-checked {
      background: var(--ui-primary);
    }
    .ui-switch-track:disabled {
      opacity: var(--ui-disabled-opacity);
      cursor: not-allowed;
    }
    .ui-switch-track:focus-visible {
      outline: var(--ui-focus-outline);
      outline-offset: var(--ui-focus-offset);
    }
    .ui-switch-thumb {
      width: 1.125rem;
      height: 1.125rem;
      border-radius: var(--ui-radius-full);
      background: #ffffff;
      box-shadow: var(--ui-shadow-xs);
      transform: translateX(0);
      transition: transform var(--ui-duration-fast) var(--ui-ease-standard);
    }
    .ui-switch-checked .ui-switch-thumb {
      transform: translateX(1.125rem);
    }
    .ui-switch-label {
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-sm);
      color: var(--ui-text);
      cursor: pointer;
    }
  `,
})
export class UiSwitchComponent extends UiControlValueAccessor<boolean> {
  readonly inputId = input<string>(nextUiId('ui-switch'));
  readonly label = input<string>('');
  readonly ariaLabel = input<string>('');

  toggle(): void {
    if (!this.isControlDisabled() && !this.readonly()) {
      this.emitValue(!this.value());
    }
  }
}
