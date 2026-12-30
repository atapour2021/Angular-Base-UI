import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

export interface UiRangeValue {
  start: number;
  end: number;
}

@Component({
  selector: 'ui-range-slider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-range-slider">
      <div class="ui-range-inputs">
        <input
          type="range"
          [min]="min()"
          [max]="max()"
          [step]="step()"
          [value]="range().start"
          [disabled]="disabled()"
          aria-label="Range start"
          (input)="updateStart($event)"
        />
        <input
          type="range"
          [min]="min()"
          [max]="max()"
          [step]="step()"
          [value]="range().end"
          [disabled]="disabled()"
          aria-label="Range end"
          (input)="updateEnd($event)"
        />
      </div>
      <div class="ui-range-labels">
        <span>{{ range().start }}</span>
        <span>{{ range().end }}</span>
      </div>
    </div>
  `,
  styles: `
    .ui-range-slider {
      display: flex;
      flex-direction: column;
      gap: var(--ui-space-1);
      width: 100%;
      font-family: var(--ui-font-sans);
    }
    .ui-range-inputs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--ui-space-2);
    }
    .ui-range-inputs input {
      accent-color: var(--ui-primary);
    }
    .ui-range-labels {
      display: flex;
      justify-content: space-between;
      font-size: var(--ui-text-xs);
      color: var(--ui-text-muted);
    }
  `,
})
export class UiRangeSliderComponent {
  readonly min = input<number>(0);
  readonly max = input<number>(100);
  readonly step = input<number>(1);
  readonly disabled = input<boolean>(false);
  readonly range = model<UiRangeValue>({ start: 20, end: 80 });

  updateStart(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    this.range.update((r) => ({ start: Math.min(val, r.end), end: r.end }));
  }

  updateEnd(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    this.range.update((r) => ({ start: r.start, end: Math.max(val, r.start) }));
  }
}
