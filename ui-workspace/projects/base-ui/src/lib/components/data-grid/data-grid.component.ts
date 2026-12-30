import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, TemplateRef, contentChild, input } from '@angular/core';

@Component({
  selector: 'ui-data-grid',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ui-data-grid"
      [style.gridTemplateColumns]="'repeat(auto-fill, minmax(' + minColumnWidth() + ', 1fr))'"
    >
      @for (item of items(); track $index) {
        <div class="ui-data-grid-cell">
          @if (itemTemplate(); as tpl) {
            <ng-container *ngTemplateOutlet="tpl; context: { $implicit: item }" />
          } @else {
            <pre class="ui-data-grid-fallback">{{ item }}</pre>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .ui-data-grid {
      display: grid;
      gap: var(--ui-space-4);
      width: 100%;
    }
    .ui-data-grid-cell {
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      background: var(--ui-surface);
      padding: var(--ui-space-4);
    }
    .ui-data-grid-fallback {
      margin: 0;
      font-family: var(--ui-font-mono);
      font-size: var(--ui-text-xs);
    }
  `,
})
export class UiDataGridComponent<T = unknown> {
  readonly items = input<T[]>([]);
  readonly minColumnWidth = input<string>('240px');
  readonly itemTemplate = contentChild<TemplateRef<{ $implicit: T }>>('itemTemplate');
}
