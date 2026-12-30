import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { nextUiId } from '../../utilities/id-generator';
import { UiLabelComponent } from '../label/label.component';
import { UiValidationMessageComponent } from '../validation-message/validation-message.component';

@Component({
  selector: 'ui-form-field',
  imports: [UiLabelComponent, UiValidationMessageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-form-field" [class.ui-form-field-invalid]="!!error()">
      @if (label()) {
        <ui-label [forId]="controlId()" [required]="required()">{{ label() }}</ui-label>
      }
      <div class="ui-form-field-control">
        <ng-content />
      </div>
      @if (error()) {
        <ui-validation-message [message]="error()" severity="danger" />
      } @else if (hint()) {
        <p class="ui-form-field-hint" [id]="hintId">{{ hint() }}</p>
      }
    </div>
  `,
  styles: `
    .ui-form-field {
      display: flex;
      flex-direction: column;
      gap: var(--ui-space-1);
      width: 100%;
    }
    .ui-form-field-control {
      display: flex;
      flex-direction: column;
    }
    .ui-form-field-hint {
      margin: 0;
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-xs);
      color: var(--ui-text-subtle);
    }
  `,
})
export class UiFormFieldComponent {
  readonly label = input<string>('');
  readonly controlId = input<string>('');
  readonly required = input<boolean>(false);
  readonly hint = input<string>('');
  readonly error = input<string>('');
  readonly hintId = nextUiId('ui-hint');
}
