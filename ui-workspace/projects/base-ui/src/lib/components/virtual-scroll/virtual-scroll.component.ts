import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  contentChild,
  input,
  signal,
} from '@angular/core';

@Component({
  selector: 'ui-virtual-scroll',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ui-vs-viewport"
      [style.height.px]="viewportHeight()"
      (scroll)="onScroll($event)"
    >
      <div class="ui-vs-spacer" [style.height.px]="totalHeight()">
        <div class="ui-vs-window" [style.transform]="'translateY(' + offsetY() + 'px)'">
          @for (item of visibleItems(); track $index) {
            <div class="ui-vs-row" [style.height.px]="itemHeight()">
              @if (itemTemplate(); as tpl) {
                <ng-container *ngTemplateOutlet="tpl; context: { $implicit: item }" />
              } @else {
                <span>{{ item }}</span>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: `
    .ui-vs-viewport {
      overflow-y: auto;
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      background: var(--ui-surface);
      font-family: var(--ui-font-sans);
    }
    .ui-vs-spacer {
      position: relative;
      width: 100%;
    }
    .ui-vs-window {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
    }
    .ui-vs-row {
      display: flex;
      align-items: center;
      padding: 0 var(--ui-space-3);
      border-bottom: 1px solid var(--ui-border);
      box-sizing: border-box;
      font-size: var(--ui-text-sm);
    }
  `,
})
export class UiVirtualScrollComponent<T = unknown> {
  readonly items = input<T[]>([]);
  readonly itemHeight = input<number>(40);
  readonly viewportHeight = input<number>(280);
  readonly overscan = input<number>(4);
  readonly itemTemplate = contentChild<TemplateRef<{ $implicit: T }>>('itemTemplate');

  readonly scrollTop = signal(0);

  readonly totalHeight = computed(() => this.items().length * this.itemHeight());

  readonly startIndex = computed(() =>
    Math.max(0, Math.floor(this.scrollTop() / this.itemHeight()) - this.overscan())
  );

  readonly endIndex = computed(() => {
    const visibleCount = Math.ceil(this.viewportHeight() / this.itemHeight());
    return Math.min(
      this.items().length,
      this.startIndex() + visibleCount + this.overscan() * 2
    );
  });

  readonly offsetY = computed(() => this.startIndex() * this.itemHeight());

  readonly visibleItems = computed(() =>
    this.items().slice(this.startIndex(), this.endIndex())
  );

  onScroll(event: Event): void {
    this.scrollTop.set((event.target as HTMLElement).scrollTop);
  }
}
