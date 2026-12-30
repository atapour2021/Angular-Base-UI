import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { UiOrientation } from '../../core/types';

export interface UiTabItem {
  id: string;
  label: string;
  disabled?: boolean;
}

@Component({
  selector: 'ui-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-tabs" [attr.data-orientation]="orientation()">
      <div
        class="ui-tablist"
        role="tablist"
        [attr.aria-orientation]="orientation()"
      >
        @for (tab of tabs(); track tab.id) {
          <button
            type="button"
            role="tab"
            class="ui-tab-btn"
            [class.ui-tab-active]="activeTab() === tab.id"
            [disabled]="!!tab.disabled"
            [attr.aria-selected]="activeTab() === tab.id"
            (click)="selectTab(tab)"
          >
            {{ tab.label }}
          </button>
        }
      </div>
      <div class="ui-tabpanel" role="tabpanel">
        <ng-content />
      </div>
    </div>
  `,
  styles: `
    .ui-tabs {
      display: flex;
      flex-direction: column;
      gap: var(--ui-space-4);
      font-family: var(--ui-font-sans);
    }
    .ui-tabs[data-orientation='vertical'] {
      flex-direction: row;
      align-items: flex-start;
    }
    .ui-tablist {
      display: flex;
      border-bottom: 1px solid var(--ui-border);
      gap: var(--ui-space-1);
    }
    .ui-tabs[data-orientation='vertical'] .ui-tablist {
      flex-direction: column;
      border-bottom: 0;
      border-right: 1px solid var(--ui-border);
      min-width: 180px;
    }
    .ui-tab-btn {
      border: 0;
      background: transparent;
      color: var(--ui-text-muted);
      font-size: var(--ui-text-sm);
      font-weight: 500;
      padding: var(--ui-space-2) var(--ui-space-4);
      cursor: pointer;
      border-bottom: 2px solid transparent;
      text-align: left;
    }
    .ui-tabs[data-orientation='vertical'] .ui-tab-btn {
      border-bottom: 0;
      border-right: 2px solid transparent;
    }
    .ui-tab-btn.ui-tab-active {
      color: var(--ui-primary);
      border-color: var(--ui-primary);
    }
    .ui-tab-btn:focus-visible {
      outline: var(--ui-focus-outline);
      outline-offset: -2px;
    }
    .ui-tab-btn:disabled {
      opacity: var(--ui-disabled-opacity);
      cursor: not-allowed;
    }
    .ui-tabpanel {
      flex: 1 1 auto;
    }
  `,
})
export class UiTabsComponent {
  readonly tabs = input<UiTabItem[]>([]);
  readonly activeTab = model<string>('');
  readonly orientation = input<UiOrientation>('horizontal');

  selectTab(tab: UiTabItem): void {
    if (!tab.disabled) {
      this.activeTab.set(tab.id);
    }
  }
}
