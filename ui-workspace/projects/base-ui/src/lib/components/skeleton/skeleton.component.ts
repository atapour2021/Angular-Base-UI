import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ui-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ui-skeleton"
      aria-hidden="true"
      [style.width]="width()"
      [style.height]="height()"
      [class.ui-skeleton-circle]="shape() === 'circle'"
    ></div>
  `,
  styles: `
    .ui-skeleton {
      background: linear-gradient(
        90deg,
        var(--ui-surface-muted) 25%,
        var(--ui-border) 50%,
        var(--ui-surface-muted) 75%
      );
      background-size: 200% 100%;
      border-radius: var(--ui-radius);
      animation: ui-shimmer 1.4s infinite linear;
    }
    .ui-skeleton-circle {
      border-radius: var(--ui-radius-full);
    }
    @keyframes ui-shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
  `,
})
export class UiSkeletonComponent {
  readonly width = input<string>('100%');
  readonly height = input<string>('1rem');
  readonly shape = input<'rect' | 'circle'>('rect');
}
