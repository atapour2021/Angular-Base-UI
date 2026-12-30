import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ui-scroll-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-scroll-container" [style.maxHeight]="maxHeight()" tabindex="0">
      <ng-content />
    </div>
  `,
  styles: `
    .ui-scroll-container {
      overflow: auto;
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      padding: var(--ui-space-3);
    }
    .ui-scroll-container:focus-visible {
      outline: var(--ui-focus-outline);
      outline-offset: var(--ui-focus-offset);
    }
  `,
})
export class UiScrollContainerComponent {
  readonly maxHeight = input<string>('280px');
}
