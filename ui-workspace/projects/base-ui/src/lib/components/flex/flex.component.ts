import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ui-flex',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ui-flex"
      [style.flexDirection]="direction()"
      [style.alignItems]="align()"
      [style.justifyContent]="justify()"
      [style.gap]="gap()"
      [style.flexWrap]="wrap() ? 'wrap' : 'nowrap'"
    >
      <ng-content />
    </div>
  `,
  styles: `
    .ui-flex {
      display: flex;
    }
  `,
})
export class UiFlexComponent {
  readonly direction = input<'row' | 'column'>('row');
  readonly align = input<string>('center');
  readonly justify = input<string>('flex-start');
  readonly gap = input<string>('var(--ui-space-3)');
  readonly wrap = input<boolean>(true);
}
