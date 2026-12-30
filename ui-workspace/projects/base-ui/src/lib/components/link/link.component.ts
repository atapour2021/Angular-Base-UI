import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ui-link',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      class="ui-link"
      [href]="href()"
      [attr.target]="external() ? '_blank' : null"
      [attr.rel]="external() ? 'noopener noreferrer' : null"
    >
      <ng-content />
    </a>
  `,
  styles: `
    .ui-link {
      color: var(--ui-primary);
      text-decoration: none;
      font-family: var(--ui-font-sans);
      font-weight: 500;
    }
    .ui-link:hover {
      text-decoration: underline;
    }
    .ui-link:focus-visible {
      outline: var(--ui-focus-outline);
      outline-offset: var(--ui-focus-offset);
      border-radius: var(--ui-radius-sm);
    }
  `,
})
export class UiLinkComponent {
  readonly href = input<string>('#');
  readonly external = input<boolean>(false);
}
