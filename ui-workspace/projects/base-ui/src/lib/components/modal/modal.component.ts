import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { UiDialogComponent } from '../dialog/dialog.component';

@Component({
  selector: 'ui-modal',
  imports: [UiDialogComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ui-dialog [(open)]="open" [title]="title()" [maxWidth]="maxWidth()" [closeOnBackdrop]="closeOnBackdrop()">
      <ng-content />
      <div uiDialogFooter>
        <ng-content select="[uiModalFooter]" />
      </div>
    </ui-dialog>
  `,
})
export class UiModalComponent {
  readonly open = model<boolean>(false);
  readonly title = input<string>('');
  readonly maxWidth = input<string>('560px');
  readonly closeOnBackdrop = input<boolean>(false);
}
