import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiSpinnerComponent } from '../spinner/spinner.component';

@Component({
  selector: 'ui-loading-overlay',
  imports: [UiSpinnerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-loading-host" [attr.aria-busy]="loading()">
      <ng-content />
      @if (loading()) {
        <div class="ui-loading-backdrop" role="status">
          <ui-spinner size="lg" [label]="label()" />
          @if (label()) {
            <span class="ui-loading-text">{{ label() }}</span>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .ui-loading-host {
      position: relative;
    }
    .ui-loading-backdrop {
      position: absolute;
      inset: 0;
      z-index: var(--ui-z-overlay);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--ui-space-2);
      background: rgba(255, 255, 255, 0.72);
      backdrop-filter: blur(2px);
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-sm);
      color: var(--ui-text);
    }
  `,
})
export class UiLoadingOverlayComponent {
  readonly loading = input<boolean>(false);
  readonly label = input<string>('Loading...');
}
