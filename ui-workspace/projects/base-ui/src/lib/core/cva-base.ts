import { Directive, input, model, signal } from '@angular/core';
import { ControlValueAccessor } from '@angular/forms';

/**
 * Reusable signal-based ControlValueAccessor base class for Angular 22 form controls.
 */
@Directive()
export abstract class UiControlValueAccessor<T> implements ControlValueAccessor {
  readonly value = model<T | null>(null);
  readonly disabled = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly invalid = input<boolean>(false);
  readonly required = input<boolean>(false);

  protected readonly cvaDisabled = signal(false);

  protected isControlDisabled(): boolean {
    return this.disabled() || this.cvaDisabled();
  }

  private onChangeFn: (value: T | null) => void = () => {};
  private onTouchedFn: () => void = () => {};

  writeValue(obj: T | null): void {
    this.value.set(obj);
  }

  registerOnChange(fn: (value: T | null) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
  }

  protected emitValue(next: T | null): void {
    this.value.set(next);
    this.onChangeFn(next);
  }

  protected markTouched(): void {
    this.onTouchedFn();
  }
}
