import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ui-label',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="ui-label" [attr.for]="forId() || null">
      <ng-content />
      @if (required()) {
        <span class="ui-label-required" aria-hidden="true">*</span>
      }
    </label>
  `,
  styles: `
    .ui-label {
      display: inline-flex;
      align-items: center;
      gap: var(--ui-space-1);
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-sm);
      font-weight: 500;
      color: var(--ui-text);
      line-height: var(--ui-leading-tight);
    }
    .ui-label-required {
      color: var(--ui-danger);
    }
  `,
})
export class UiLabelComponent {
  readonly forId = input<string>('');
  readonly required = input<boolean>(false);
}
