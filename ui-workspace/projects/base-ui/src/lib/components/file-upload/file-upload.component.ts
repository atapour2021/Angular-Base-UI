import { ChangeDetectionStrategy, Component, forwardRef, input, output, signal } from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { UiControlValueAccessor } from '../../core/cva-base';
import { nextUiId } from '../../utilities/id-generator';

@Component({
  selector: 'ui-file-upload',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiFileUploadComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ui-upload-zone"
      [class.ui-upload-dragging]="dragging()"
      [class.ui-disabled]="isControlDisabled()"
      (dragover)="onDragOver($event)"
      (dragleave)="dragging.set(false)"
      (drop)="onDrop($event)"
    >
      <input
        #fileInput
        type="file"
        class="ui-upload-native"
        [id]="inputId()"
        [accept]="accept()"
        [multiple]="multiple()"
        [disabled]="isControlDisabled()"
        (change)="onFileSelect($event)"
      />
      <label class="ui-upload-trigger" [attr.for]="inputId()">
        <span class="ui-upload-title">{{ label() }}</span>
        <span class="ui-upload-hint">{{ hint() }}</span>
      </label>

      @if ((value() ?? []).length > 0) {
        <ul class="ui-upload-list" aria-label="Selected files">
          @for (file of value() ?? []; track file.name + file.size; let idx = $index) {
            <li class="ui-upload-item">
              <span class="ui-upload-name">{{ file.name }} ({{ formatSize(file.size) }})</span>
              @if (!isControlDisabled() && !readonly()) {
                <button
                  type="button"
                  class="ui-upload-remove"
                  [attr.aria-label]="'Remove ' + file.name"
                  (click)="removeAt(idx)"
                >
                  ×
                </button>
              }
            </li>
          }
        </ul>
      }
    </div>
  `,
  styles: `
    .ui-upload-zone {
      border: 2px dashed var(--ui-border-strong);
      border-radius: var(--ui-radius);
      background: var(--ui-surface);
      padding: var(--ui-space-4);
      text-align: center;
      transition: border-color var(--ui-duration-fast) var(--ui-ease-standard),
        background-color var(--ui-duration-fast) var(--ui-ease-standard);
    }
    .ui-upload-dragging {
      border-color: var(--ui-primary);
      background: var(--ui-primary-subtle);
    }
    .ui-upload-zone.ui-disabled {
      opacity: var(--ui-disabled-opacity);
      cursor: not-allowed;
    }
    .ui-upload-native {
      position: absolute;
      width: 1px;
      height: 1px;
      opacity: 0;
      overflow: hidden;
    }
    .ui-upload-trigger {
      display: flex;
      flex-direction: column;
      gap: var(--ui-space-1);
      cursor: pointer;
    }
    .ui-upload-native:focus-visible + .ui-upload-trigger {
      outline: var(--ui-focus-outline);
      outline-offset: var(--ui-focus-offset);
    }
    .ui-upload-title {
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-sm);
      font-weight: 500;
      color: var(--ui-primary);
    }
    .ui-upload-hint {
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-xs);
      color: var(--ui-text-subtle);
    }
    .ui-upload-list {
      margin: var(--ui-space-3) 0 0;
      padding: 0;
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: var(--ui-space-1);
      text-align: left;
    }
    .ui-upload-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--ui-space-1) var(--ui-space-2);
      border-radius: var(--ui-radius-sm);
      background: var(--ui-surface-muted);
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-xs);
      color: var(--ui-text);
    }
    .ui-upload-remove {
      border: 0;
      background: transparent;
      color: var(--ui-text-muted);
      cursor: pointer;
      font-size: var(--ui-text-base);
      line-height: 1;
    }
  `,
})
export class UiFileUploadComponent extends UiControlValueAccessor<File[]> {
  readonly inputId = input<string>(nextUiId('ui-file'));
  readonly accept = input<string>('');
  readonly multiple = input<boolean>(false);
  readonly label = input<string>('Click or drag files to upload');
  readonly hint = input<string>('Supports standard browser file selection');
  readonly filesChanged = output<File[]>();
  readonly dragging = signal(false);

  onFileSelect(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    if (!inputEl.files) return;
    this.updateFiles(Array.from(inputEl.files));
  }

  onDragOver(event: DragEvent): void {
    if (this.isControlDisabled() || this.readonly()) return;
    event.preventDefault();
    this.dragging.set(true);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    if (this.isControlDisabled() || this.readonly()) return;
    const dropped = event.dataTransfer?.files;
    if (dropped && dropped.length > 0) {
      this.updateFiles(Array.from(dropped));
    }
  }

  removeAt(index: number): void {
    const next = (this.value() ?? []).filter((_, idx) => idx !== index);
    this.emitValue(next);
    this.filesChanged.emit(next);
  }

  formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  private updateFiles(incoming: File[]): void {
    const next = this.multiple() ? [...(this.value() ?? []), ...incoming] : incoming.slice(0, 1);
    this.emitValue(next);
    this.filesChanged.emit(next);
    this.markTouched();
  }
}
