import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  signal,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { UiControlValueAccessor } from '../../core/cva-base';
import { UiOption } from '../../core/types';
import { UiClickOutsideDirective } from '../../directives/click-outside.directive';
import { nextUiId } from '../../utilities/id-generator';

@Component({
  selector: 'ui-multi-select',
  imports: [UiClickOutsideDirective],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiMultiSelectComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-multi-select" (uiClickOutside)="close()">
      <button
        type="button"
        class="ui-ms-trigger"
        role="combobox"
        [id]="controlId()"
        [disabled]="isControlDisabled()"
        [attr.aria-expanded]="open()"
        [attr.aria-label]="ariaLabel() || placeholder()"
        (click)="toggleOpen()"
        (keydown)="onKeyDown($event)"
      >
        <div class="ui-ms-chips">
          @if (selectedOptions().length === 0) {
            <span class="ui-ms-placeholder">{{ placeholder() }}</span>
          } @else {
            @for (item of selectedOptions(); track item.value) {
              <span class="ui-ms-chip">
                {{ item.label }}
                @if (!isControlDisabled() && !readonly()) {
                  <span
                    role="button"
                    tabindex="-1"
                    class="ui-ms-chip-remove"
                    [attr.aria-label]="'Remove ' + item.label"
                    (click)="removeValue(item.value, $event)"
                  >
                    ×
                  </span>
                }
              </span>
            }
          }
        </div>
        <span aria-hidden="true">▾</span>
      </button>

      @if (open()) {
        <div class="ui-ms-dropdown">
          @if (searchable()) {
            <div class="ui-ms-search-row">
              <input
                type="search"
                class="ui-ms-search"
                placeholder="Filter options..."
                [value]="query()"
                (input)="onSearch($event)"
              />
            </div>
          }
          <ul class="ui-ms-list" role="listbox" aria-multiselectable="true">
            @for (opt of filteredOptions(); track opt.value) {
              <li
                role="option"
                class="ui-ms-option"
                [class.ui-selected]="isSelected(opt.value)"
                [class.ui-option-disabled]="!!opt.disabled"
                [attr.aria-selected]="isSelected(opt.value)"
                (click)="toggleOption(opt)"
              >
                <input
                  type="checkbox"
                  tabindex="-1"
                  [checked]="isSelected(opt.value)"
                  [disabled]="!!opt.disabled"
                />
                <span>{{ opt.label }}</span>
              </li>
            }
          </ul>
        </div>
      }
    </div>
  `,
  styles: `
    .ui-multi-select {
      position: relative;
      width: 100%;
      font-family: var(--ui-font-sans);
    }
    .ui-ms-trigger {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--ui-space-2);
      width: 100%;
      min-height: 2.375rem;
      padding: var(--ui-space-1) var(--ui-space-3);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      background: var(--ui-surface);
      color: var(--ui-text);
      cursor: pointer;
    }
    .ui-ms-trigger:focus-visible {
      outline: var(--ui-focus-outline);
      outline-offset: var(--ui-focus-offset);
    }
    .ui-ms-trigger:disabled {
      background: var(--ui-disabled-bg);
      opacity: var(--ui-disabled-opacity);
      cursor: not-allowed;
    }
    .ui-ms-chips {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ui-space-1);
    }
    .ui-ms-placeholder {
      color: var(--ui-text-subtle);
      font-size: var(--ui-text-sm);
    }
    .ui-ms-chip {
      display: inline-flex;
      align-items: center;
      gap: var(--ui-space-1);
      padding: 2px var(--ui-space-2);
      border-radius: var(--ui-radius-full);
      background: var(--ui-primary-subtle);
      color: var(--ui-primary);
      font-size: var(--ui-text-xs);
      font-weight: 500;
    }
    .ui-ms-chip-remove {
      cursor: pointer;
      font-weight: 700;
    }
    .ui-ms-dropdown {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      right: 0;
      z-index: var(--ui-z-dropdown);
      background: var(--ui-surface);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      box-shadow: var(--ui-shadow-lg);
    }
    .ui-ms-search-row {
      padding: var(--ui-space-2);
      border-bottom: 1px solid var(--ui-border);
    }
    .ui-ms-search {
      width: 100%;
      box-sizing: border-box;
      padding: var(--ui-space-1) var(--ui-space-2);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius-sm);
      background: var(--ui-surface);
      color: var(--ui-text);
    }
    .ui-ms-list {
      margin: 0;
      padding: var(--ui-space-1);
      list-style: none;
      max-height: 220px;
      overflow-y: auto;
    }
    .ui-ms-option {
      display: flex;
      align-items: center;
      gap: var(--ui-space-2);
      padding: var(--ui-space-2);
      border-radius: var(--ui-radius-sm);
      font-size: var(--ui-text-sm);
      cursor: pointer;
    }
    .ui-ms-option:hover:not(.ui-option-disabled) {
      background: var(--ui-surface-muted);
    }
    .ui-ms-option.ui-option-disabled {
      opacity: var(--ui-disabled-opacity);
      cursor: not-allowed;
    }
  `,
})
export class UiMultiSelectComponent<T = string> extends UiControlValueAccessor<T[]> {
  readonly controlId = input<string>(nextUiId('ui-ms'));
  readonly options = input<UiOption<T>[]>([]);
  readonly placeholder = input<string>('Select options');
  readonly searchable = input<boolean>(true);
  readonly ariaLabel = input<string>('');

  readonly open = signal(false);
  readonly query = signal('');

  readonly selectedOptions = computed(() => {
    const selected = new Set(this.value() ?? []);
    return this.options().filter((o) => selected.has(o.value));
  });

  readonly filteredOptions = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.options();
    return this.options().filter((o) => o.label.toLowerCase().includes(q));
  });

  isSelected(val: T): boolean {
    return (this.value() ?? []).includes(val);
  }

  toggleOpen(): void {
    if (!this.isControlDisabled() && !this.readonly()) {
      this.open.update((v) => !v);
    }
  }

  close(): void {
    if (this.open()) {
      this.open.set(false);
      this.markTouched();
    }
  }

  toggleOption(opt: UiOption<T>): void {
    if (opt.disabled || this.isControlDisabled() || this.readonly()) return;
    const current = this.value() ?? [];
    const next = current.includes(opt.value)
      ? current.filter((v) => v !== opt.value)
      : [...current, opt.value];
    this.emitValue(next);
  }

  removeValue(val: T, event: Event): void {
    event.stopPropagation();
    if (this.isControlDisabled() || this.readonly()) return;
    this.emitValue((this.value() ?? []).filter((v) => v !== val));
  }

  onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') this.close();
  }
}
