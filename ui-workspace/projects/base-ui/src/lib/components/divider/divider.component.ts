import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiOrientation } from '../../core/types';

@Component({
  selector: 'ui-divider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ui-divider"
      role="separator"
      [attr.aria-orientation]="orientation()"
      [attr.data-orientation]="orientation()"
    ></div>
  `,
  styles: `
    .ui-divider {
      background: var(--ui-border);
      width: 100%;
      height: 1px;
    }
    .ui-divider[data-orientation='vertical'] {
      width: 1px;
      height: auto;
      align-self: stretch;
    }
  `,
})
export class UiDividerComponent {
  readonly orientation = input<UiOrientation>('horizontal');
}
