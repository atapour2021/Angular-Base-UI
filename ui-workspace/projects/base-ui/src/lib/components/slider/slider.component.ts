import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { UiControlValueAccessor } from '../../core/cva-base';

@Component({
  selector: 'ui-slider',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiSliderComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-slider">
      <input
        type="range"
        class="ui-slider-native"
        [min]="min()"
        [max]="max()"
        [step]="step()"
        [value]="value() ?? min()"
        [disabled]="isControlDisabled()"
        [attr.aria-label]="ariaLabel()"
        (input)="onSlide($event)"
      />
      @if (showValue()) {
        <span class="ui-slider-val">{{ value() ?? min() }}</span>
      }
    </div>
  `,
  styles: `
    .ui-slider {
      display: flex;
      align-items: center;
      gap: var(--ui-space-3);
      width: 100%;
      font-family: var(--ui-font-sans);
    }
    .ui-slider-native {
      flex: 1 1 auto;
      accent-color: var(--ui-primary);
      cursor: pointer;
    }
    .ui-slider-val {
      min-width: 2.5rem;
      text-align: right;
      font-size: var(--ui-text-xs);
      color: var(--ui-text-muted);
    }
  `,
})
export class UiSliderComponent extends UiControlValueAccessor<number> {
  readonly min = input<number>(0);
  readonly max = input<number>(100);
  readonly step = input<number>(1);
  readonly showValue = input<boolean>(true);
  readonly ariaLabel = input<string>('Slider');

  onSlide(event: Event): void {
    if (!this.readonly()) {
      this.emitValue(Number((event.target as HTMLInputElement).value));
    }
  }
}
