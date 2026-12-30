import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'ui-progress',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ui-progress"
      role="progressbar"
      [attr.aria-valuenow]="indeterminate() ? null : clamped()"
      aria-valuemin="0"
      [attr.aria-valuemax]="max()"
      [attr.aria-label]="ariaLabel()"
    >
      <div
        class="ui-progress-bar"
        [class.ui-progress-indeterminate]="indeterminate()"
        [style.width.%]="indeterminate() ? 40 : percent()"
      ></div>
    </div>
  `,
  styles: `
    .ui-progress {
      width: 100%;
      height: 0.5rem;
      background: var(--ui-surface-muted);
      border-radius: var(--ui-radius-full);
      overflow: hidden;
    }
    .ui-progress-bar {
      height: 100%;
      background: var(--ui-primary);
      transition: width var(--ui-duration-normal) var(--ui-ease-standard);
    }
    .ui-progress-indeterminate {
      animation: ui-indeterminate 1.2s infinite ease-in-out;
    }
    @keyframes ui-indeterminate {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(300%); }
    }
  `,
})
export class UiProgressComponent {
  readonly value = input<number>(0);
  readonly max = input<number>(100);
  readonly indeterminate = input<boolean>(false);
  readonly ariaLabel = input<string>('Progress');

  readonly clamped = computed(() => Math.max(0, Math.min(this.max(), this.value())));
  readonly percent = computed(() => (this.max() > 0 ? (this.clamped() / this.max()) * 100 : 0));
}
