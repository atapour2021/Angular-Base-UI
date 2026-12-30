import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';

@Component({
  selector: 'ui-copy-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="ui-copy-btn"
      [attr.aria-label]="copied() ? copiedLabel() : label()"
      (click)="copy()"
    >
      {{ copied() ? copiedLabel() : label() }}
    </button>
  `,
  styles: `
    .ui-copy-btn {
      padding: var(--ui-space-1) var(--ui-space-3);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius-sm);
      background: var(--ui-surface);
      color: var(--ui-text);
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-xs);
      font-weight: 500;
      cursor: pointer;
    }
    .ui-copy-btn:hover {
      background: var(--ui-surface-muted);
    }
    .ui-copy-btn:focus-visible {
      outline: var(--ui-focus-outline);
      outline-offset: var(--ui-focus-offset);
    }
  `,
})
export class UiCopyButtonComponent {
  readonly text = input.required<string>();
  readonly label = input<string>('Copy');
  readonly copiedLabel = input<string>('Copied!');
  readonly copiedChange = output<boolean>();
  readonly copied = signal(false);

  async copy(): Promise<void> {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(this.text());
    }
    this.copied.set(true);
    this.copiedChange.emit(true);
    setTimeout(() => {
      this.copied.set(false);
      this.copiedChange.emit(false);
    }, 1800);
  }
}
