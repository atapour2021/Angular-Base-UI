import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export interface UiDescriptionItem {
  term: string;
  description: string;
}

@Component({
  selector: 'ui-description-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dl class="ui-dl" [class.ui-dl-horizontal]="layout() === 'horizontal'">
      @for (item of items(); track item.term) {
        <div class="ui-dl-row">
          <dt class="ui-dt">{{ item.term }}</dt>
          <dd class="ui-dd">{{ item.description }}</dd>
        </div>
      }
    </dl>
  `,
  styles: `
    .ui-dl {
      margin: 0;
      display: grid;
      gap: var(--ui-space-3);
      font-family: var(--ui-font-sans);
    }
    .ui-dl-row {
      display: flex;
      flex-direction: column;
      gap: var(--ui-space-1);
      padding-bottom: var(--ui-space-2);
      border-bottom: 1px solid var(--ui-border);
    }
    .ui-dl-horizontal .ui-dl-row {
      flex-direction: row;
      justify-content: space-between;
    }
    .ui-dt {
      font-size: var(--ui-text-xs);
      font-weight: 600;
      color: var(--ui-text-muted);
    }
    .ui-dd {
      margin: 0;
      font-size: var(--ui-text-sm);
      color: var(--ui-text);
    }
  `,
})
export class UiDescriptionListComponent {
  readonly items = input<UiDescriptionItem[]>([]);
  readonly layout = input<'vertical' | 'horizontal'>('vertical');
}
