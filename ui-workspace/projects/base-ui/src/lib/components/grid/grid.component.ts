import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ui-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ui-grid"
      [style.gridTemplateColumns]="'repeat(' + columns() + ', minmax(0, 1fr))'"
      [style.gap]="gap()"
    >
      <ng-content />
    </div>
  `,
  styles: `
    .ui-grid {
      display: grid;
      width: 100%;
    }
  `,
})
export class UiGridComponent {
  readonly columns = input<number>(2);
  readonly gap = input<string>('var(--ui-space-4)');
}
