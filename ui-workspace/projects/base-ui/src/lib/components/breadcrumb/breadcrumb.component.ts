import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

export interface UiBreadcrumbItem {
  label: string;
  href?: string;
}

@Component({
  selector: 'ui-breadcrumb',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav aria-label="Breadcrumb">
      <ol class="ui-breadcrumb">
        @for (item of items(); track item.label; let last = $last) {
          <li class="ui-breadcrumb-item">
            @if (last) {
              <span aria-current="page" class="ui-breadcrumb-current">{{ item.label }}</span>
            } @else {
              <a
                class="ui-breadcrumb-link"
                [href]="item.href ?? '#'"
                (click)="onNavigate($event, item)"
              >
                {{ item.label }}
              </a>
              <span class="ui-breadcrumb-sep" aria-hidden="true">/</span>
            }
          </li>
        }
      </ol>
    </nav>
  `,
  styles: `
    .ui-breadcrumb {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--ui-space-2);
      margin: 0;
      padding: 0;
      list-style: none;
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-sm);
    }
    .ui-breadcrumb-item {
      display: inline-flex;
      align-items: center;
      gap: var(--ui-space-2);
    }
    .ui-breadcrumb-link {
      color: var(--ui-text-muted);
      text-decoration: none;
    }
    .ui-breadcrumb-link:hover {
      color: var(--ui-primary);
      text-decoration: underline;
    }
    .ui-breadcrumb-sep {
      color: var(--ui-text-subtle);
    }
    .ui-breadcrumb-current {
      color: var(--ui-text);
      font-weight: 500;
    }
  `,
})
export class UiBreadcrumbComponent {
  readonly items = input<UiBreadcrumbItem[]>([]);
  readonly itemClick = output<UiBreadcrumbItem>();

  onNavigate(event: Event, item: UiBreadcrumbItem): void {
    if (!item.href) {
      event.preventDefault();
    }
    this.itemClick.emit(item);
  }
}
