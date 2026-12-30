import { ChangeDetectionStrategy, Component, ElementRef, inject, model } from '@angular/core';

@Component({
  selector: 'ui-splitter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-splitter">
      <div class="ui-splitter-pane" [style.flexBasis.%]="splitPercent()">
        <ng-content select="[uiSplitterStart]" />
      </div>
      <div
        class="ui-splitter-gutter"
        role="separator"
        aria-orientation="vertical"
        tabindex="0"
        [attr.aria-valuenow]="splitPercent()"
        aria-valuemin="15"
        aria-valuemax="85"
        (mousedown)="startDrag($event)"
        (keydown)="onKeyDown($event)"
      ></div>
      <div class="ui-splitter-pane ui-splitter-end">
        <ng-content select="[uiSplitterEnd]" />
      </div>
    </div>
  `,
  styles: `
    .ui-splitter {
      display: flex;
      width: 100%;
      min-height: 160px;
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      overflow: hidden;
    }
    .ui-splitter-pane {
      overflow: auto;
      padding: var(--ui-space-3);
    }
    .ui-splitter-end {
      flex: 1 1 0%;
    }
    .ui-splitter-gutter {
      width: 6px;
      background: var(--ui-border);
      cursor: col-resize;
      flex: 0 0 6px;
    }
    .ui-splitter-gutter:hover,
    .ui-splitter-gutter:focus-visible {
      background: var(--ui-primary);
      outline: none;
    }
  `,
})
export class UiSplitterComponent {
  private readonly host = inject(ElementRef<HTMLElement>);
  readonly splitPercent = model<number>(50);

  startDrag(event: MouseEvent): void {
    event.preventDefault();
    const container = this.host.nativeElement.querySelector('.ui-splitter');
    if (!container) return;
    const rect = container.getBoundingClientRect();

    const onMove = (moveEvent: MouseEvent): void => {
      const pct = ((moveEvent.clientX - rect.left) / rect.width) * 100;
      this.splitPercent.set(Math.max(15, Math.min(85, Math.round(pct))));
    };
    const onUp = (): void => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'ArrowLeft') {
      this.splitPercent.update((v) => Math.max(15, v - 5));
    } else if (event.key === 'ArrowRight') {
      this.splitPercent.update((v) => Math.min(85, v + 5));
    }
  }
}
