import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';

@Component({
  selector: 'ui-image-viewer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-image-viewer">
      <img
        class="ui-iv-thumb"
        [src]="src()"
        [alt]="alt()"
        (click)="lightboxOpen.set(true)"
      />
      @if (lightboxOpen()) {
        <div
          class="ui-iv-lightbox"
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="alt() || 'Image preview'"
          (click)="lightboxOpen.set(false)"
          (keydown.escape)="lightboxOpen.set(false)"
        >
          <img
            class="ui-iv-full"
            [src]="src()"
            [alt]="alt()"
            [style.transform]="'scale(' + zoom() + ')'"
            (click)="$event.stopPropagation()"
          />
          <div class="ui-iv-controls" (click)="$event.stopPropagation()">
            <button type="button" (click)="zoom.set(Math.max(0.5, zoom() - 0.25))">−</button>
            <button type="button" (click)="zoom.set(1)">100%</button>
            <button type="button" (click)="zoom.set(Math.min(3, zoom() + 0.25))">+</button>
            <button type="button" (click)="lightboxOpen.set(false)">Close</button>
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .ui-iv-thumb {
      max-width: 100%;
      border-radius: var(--ui-radius);
      cursor: zoom-in;
      border: 1px solid var(--ui-border);
    }
    .ui-iv-lightbox {
      position: fixed;
      inset: 0;
      z-index: var(--ui-z-modal);
      background: rgba(15, 23, 42, 0.85);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--ui-space-4);
    }
    .ui-iv-full {
      max-width: 85vw;
      max-height: 75vh;
      border-radius: var(--ui-radius);
      transition: transform var(--ui-duration-fast) var(--ui-ease-standard);
    }
    .ui-iv-controls {
      display: flex;
      gap: var(--ui-space-2);
    }
    .ui-iv-controls button {
      padding: var(--ui-space-1) var(--ui-space-3);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius-sm);
      background: var(--ui-surface);
      color: var(--ui-text);
      cursor: pointer;
    }
  `,
})
export class UiImageViewerComponent {
  readonly src = input.required<string>();
  readonly alt = input<string>('');
  readonly lightboxOpen = signal(false);
  readonly zoom = signal(1);
  protected readonly Math = Math;
}
