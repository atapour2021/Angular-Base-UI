import { ChangeDetectionStrategy, Component, computed, forwardRef, input } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { UiControlValueAccessor } from '../../core/cva-base';

@Component({
  selector: 'ui-rating',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiRatingComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-rating" role="radiogroup" [attr.aria-label]="ariaLabel()">
      @for (star of stars(); track star) {
        <button
          type="button"
          role="radio"
          class="ui-star-btn"
          [class.ui-star-filled]="(value() ?? 0) >= star"
          [disabled]="isControlDisabled()"
          [attr.aria-checked]="(value() ?? 0) === star"
          [attr.aria-label]="star + ' out of ' + max()"
          (click)="rate(star)"
        >
          ★
        </button>
      }
    </div>
  `,
  styles: `
    .ui-rating {
      display: inline-flex;
      gap: var(--ui-space-1);
    }
    .ui-star-btn {
      border: 0;
      background: transparent;
      color: var(--ui-border-strong);
      font-size: 1.35rem;
      cursor: pointer;
      padding: 0;
      line-height: 1;
    }
    .ui-star-filled {
      color: var(--ui-warning);
    }
    .ui-star-btn:focus-visible {
      outline: var(--ui-focus-outline);
      outline-offset: 2px;
      border-radius: var(--ui-radius-sm);
    }
    .ui-star-btn:disabled {
      opacity: var(--ui-disabled-opacity);
      cursor: not-allowed;
    }
  `,
})
export class UiRatingComponent extends UiControlValueAccessor<number> {
  readonly max = input<number>(5);
  readonly ariaLabel = input<string>('Rating');
  readonly stars = computed(() => Array.from({ length: this.max() }, (_, i) => i + 1));

  rate(star: number): void {
    if (!this.isControlDisabled() && !this.readonly()) {
      this.emitValue(star);
      this.markTouched();
    }
  }
}
