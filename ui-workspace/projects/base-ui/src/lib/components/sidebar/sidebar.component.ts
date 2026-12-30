import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ui-sidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside
      class="ui-sidebar"
      [class.ui-sidebar-collapsed]="collapsed()"
      [style.width]="collapsed() ? '64px' : width()"
      [attr.aria-label]="ariaLabel()"
    >
      <ng-content />
    </aside>
  `,
  styles: `
    .ui-sidebar {
      display: flex;
      flex-direction: column;
      border-right: 1px solid var(--ui-border);
      background: var(--ui-surface);
      height: 100%;
      transition: width var(--ui-duration-normal) var(--ui-ease-standard);
      overflow-y: auto;
    }
  `,
})
export class UiSidebarComponent {
  readonly width = input<string>('260px');
  readonly collapsed = input<boolean>(false);
  readonly ariaLabel = input<string>('Sidebar navigation');
}
