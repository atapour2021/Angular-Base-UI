import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { UiButtonComponent } from '../button/button.component';
import { UiDialogComponent } from '../dialog/dialog.component';

@Component({
  selector: 'ui-confirm-dialog',
  imports: [UiDialogComponent, UiButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ui-dialog [(open)]="open" [title]="title()" [closeOnBackdrop]="false">
      <p class="ui-confirm-message">{{ message() }}</p>
      <div uiDialogFooter class="ui-confirm-actions">
        <ui-button variant="outline" (click)="onCancel()">{{ cancelText() }}</ui-button>
        <ui-button [variant]="destructive() ? 'danger' : 'primary'" (click)="onConfirm()">
          {{ confirmText() }}
        </ui-button>
      </div>
    </ui-dialog>
  `,
  styles: `
    .ui-confirm-message {
      margin: 0;
      color: var(--ui-text-muted);
    }
    .ui-confirm-actions {
      display: flex;
      gap: var(--ui-space-2);
    }
  `,
})
export class UiConfirmDialogComponent {
  readonly open = model<boolean>(false);
  readonly title = input<string>('Confirm action');
  readonly message = input<string>('Are you sure you want to proceed?');
  readonly confirmText = input<string>('Confirm');
  readonly cancelText = input<string>('Cancel');
  readonly destructive = input<boolean>(false);

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  onConfirm(): void {
    this.open.set(false);
    this.confirmed.emit();
  }

  onCancel(): void {
    this.open.set(false);
    this.cancelled.emit();
  }
}
