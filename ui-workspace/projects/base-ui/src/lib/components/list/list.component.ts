import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ui-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="ui-list" [class.ui-list-bordered]="bordered()">
      @for (item of items(); track $index) {
        <li class="ui-list-item">{{ item }}</li>
      } @empty {
        <ng-content />
      }
    </ul>
  `,
  styles: `
    .ui-list {
      margin: 0;
      padding: 0;
      list-style: none;
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-sm);
      color: var(--ui-text);
    }
    .ui-list-bordered {
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      overflow: hidden;
    }
    .ui-list-item {
      padding: var(--ui-space-3) var(--ui-space-4);
      border-bottom: 1px solid var(--ui-border);
    }
    .ui-list-item:last-child {
      border-bottom: 0;
    }
  `,
})
export class UiListComponent {
  readonly items = input<string[]>([]);
  readonly bordered = input<boolean>(true);
}
