import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ui-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-container" [style.maxWidth]="maxWidth()">
      <ng-content />
    </div>
  `,
  styles: `
    .ui-container {
      width: 100%;
      margin-inline: auto;
      padding-inline: var(--ui-space-4);
      box-sizing: border-box;
    }
  `,
})
export class UiContainerComponent {
  readonly maxWidth = input<string>('1200px');
}
