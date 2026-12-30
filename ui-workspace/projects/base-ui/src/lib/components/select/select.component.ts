import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  contentChild,
  forwardRef,
  input,
  output,
  signal,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { UiControlValueAccessor } from '../../core/cva-base';
import { UiOption } from '../../core/types';
import { UiClickOutsideDirective } from '../../directives/click-outside.directive';
import { nextUiId } from '../../utilities/id-generator';

@Component({
  selector: 'ui-select',
  imports: [NgTemplateOutlet, UiClickOutsideDirective],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiSelectComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="ui-select"
      (uiClickOutside)="close()"
      [class.ui-disabled]="isControlDisabled()"
    >
      <button
        type="button"
        class="ui-select-trigger"
        role="combobox"
        [id]="controlId()"
        [disabled]="isControlDisabled()"
        [class.ui-invalid]="invalid()"
        [attr.aria-expanded]="open()"
        [attr.aria-controls]="listboxId"
        [attr.aria-haspopup]="'listbox'"
        [attr.aria-label]="ariaLabel() || placeholder()"
        (click)="toggleOpen()"
        (keydown)="onTriggerKeyDown($event)"
      >
        <span class="ui-select-value" [class.ui-placeholder]="!selectedOption()">
          {{ selectedOption()?.label ?? placeholder() }}
        </span>
        <span class="ui-select-actions">
          @if (clearable() && value() !== null && value() !== undefined && !isControlDisabled() && !readonly()) {
            <span
              role="button"
              tabindex="-1"
              class="ui-select-clear"
              aria-label="Clear selection"
              (click)="clear($event)"
            >
              ×
            </span>
          }
          <span class="ui-select-chevron" aria-hidden="true">▾</span>
        </span>
      </button>

      @if (open()) {
        <div class="ui-select-dropdown">
          @if (searchable()) {
            <div class="ui-select-search-box">
              <input
                type="search"
                class="ui-select-search"
                placeholder="Search..."
                [value]="query()"
                (input)="onSearchInput($event)"
                (keydown)="onTriggerKeyDown($event)"
              />
            </div>
          }

          @if (loading()) {
            <div class="ui-select-state" role="status">Loading options...</div>
          } @else if (visibleOptions().length === 0) {
            <div class="ui-select-state">No matching options</div>
          } @else {
            <ul
              class="ui-select-list"
              role="listbox"
              [id]="listboxId"
              (scroll)="onScroll($event)"
            >
              @for (opt of virtualSlice(); track opt.value; let i = $index) {
                <li
                  role="option"
                  class="ui-select-option"
                  [class.ui-selected]="opt.value === value()"
                  [class.ui-active]="startIndex() + i === activeIndex()"
                  [class.ui-option-disabled]="!!opt.disabled"
                  [attr.aria-selected]="opt.value === value()"
                  [attr.aria-disabled]="opt.disabled ? 'true' : null"
                  (click)="selectOption(opt)"
                >
                  @if (optionTemplate(); as tpl) {
                    <ng-container *ngTemplateOutlet="tpl; context: { $implicit: opt }" />
                  } @else {
                    <span>{{ opt.label }}</span>
                    @if (opt.group) {
                      <small class="ui-option-group">{{ opt.group }}</small>
                    }
                  }
                </li>
              }
            </ul>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .ui-select {
      position: relative;
      width: 100%;
      font-family: var(--ui-font-sans);
    }
    .ui-select-trigger {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--ui-space-2);
      width: 100%;
      padding: var(--ui-space-2) var(--ui-space-3);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      background: var(--ui-surface);
      color: var(--ui-text);
      font-size: var(--ui-text-sm);
      text-align: left;
      cursor: pointer;
    }
    .ui-select-trigger:focus-visible {
      outline: var(--ui-focus-outline);
      outline-offset: var(--ui-focus-offset);
    }
    .ui-select-trigger.ui-invalid {
      border-color: var(--ui-danger);
    }
    .ui-select-trigger:disabled {
      background: var(--ui-disabled-bg);
      opacity: var(--ui-disabled-opacity);
      cursor: not-allowed;
    }
    .ui-placeholder {
      color: var(--ui-text-subtle);
    }
    .ui-select-actions {
      display: inline-flex;
      align-items: center;
      gap: var(--ui-space-1);
    }
    .ui-select-clear {
      padding: 0 var(--ui-space-1);
      color: var(--ui-text-muted);
      cursor: pointer;
    }
    .ui-select-dropdown {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      right: 0;
      z-index: var(--ui-z-dropdown);
      background: var(--ui-surface);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      box-shadow: var(--ui-shadow-lg);
      overflow: hidden;
    }
    .ui-select-search-box {
      padding: var(--ui-space-2);
      border-bottom: 1px solid var(--ui-border);
    }
    .ui-select-search {
      width: 100%;
      box-sizing: border-box;
      padding: var(--ui-space-1) var(--ui-space-2);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius-sm);
      background: var(--ui-surface);
      color: var(--ui-text);
      font-size: var(--ui-text-sm);
    }
    .ui-select-list {
      margin: 0;
      padding: var(--ui-space-1);
      list-style: none;
      max-height: 240px;
      overflow-y: auto;
    }
    .ui-select-option {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--ui-space-2) var(--ui-space-3);
      border-radius: var(--ui-radius-sm);
      font-size: var(--ui-text-sm);
      color: var(--ui-text);
      cursor: pointer;
    }
    .ui-select-option:hover:not(.ui-option-disabled),
    .ui-select-option.ui-active:not(.ui-option-disabled) {
      background: var(--ui-surface-muted);
    }
    .ui-select-option.ui-selected {
      background: var(--ui-primary-subtle);
      color: var(--ui-primary);
      font-weight: 500;
    }
    .ui-select-option.ui-option-disabled {
      opacity: var(--ui-disabled-opacity);
      cursor: not-allowed;
    }
    .ui-option-group {
      font-size: var(--ui-text-xs);
      color: var(--ui-text-subtle);
    }
    .ui-select-state {
      padding: var(--ui-space-3);
      text-align: center;
      font-size: var(--ui-text-sm);
      color: var(--ui-text-subtle);
    }
  `,
})
export class UiSelectComponent<T = string> extends UiControlValueAccessor<T> {
  readonly controlId = input<string>(nextUiId('ui-select'));
  readonly options = input<UiOption<T>[]>([]);
  readonly placeholder = input<string>('Select an option');
  readonly searchable = input<boolean>(true);
  readonly clearable = input<boolean>(true);
  readonly loading = input<boolean>(false);
  readonly virtualWindowSize = input<number>(100);
  readonly ariaLabel = input<string>('');
  readonly searchChanged = output<string>();

  readonly optionTemplate = contentChild<TemplateRef<{ $implicit: UiOption<T> }>>('optionTemplate');

  readonly open = signal(false);
  readonly query = signal('');
  readonly activeIndex = signal(0);
  readonly startIndex = signal(0);
  readonly listboxId = nextUiId('ui-select-listbox');

  readonly selectedOption = computed(() =>
    this.options().find((o) => o.value === this.value())
  );

  readonly visibleOptions = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.options();
    return this.options().filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        (o.group?.toLowerCase().includes(q) ?? false)
    );
  });

  readonly virtualSlice = computed(() => {
    const start = this.startIndex();
    return this.visibleOptions().slice(start, start + this.virtualWindowSize());
  });

  toggleOpen(): void {
    if (this.isControlDisabled() || this.readonly()) return;
    this.open.update((v) => !v);
  }

  close(): void {
    if (this.open()) {
      this.open.set(false);
      this.markTouched();
    }
  }

  selectOption(opt: UiOption<T>): void {
    if (opt.disabled || this.isControlDisabled() || this.readonly()) return;
    this.emitValue(opt.value);
    this.open.set(false);
    this.markTouched();
  }

  clear(event: Event): void {
    event.stopPropagation();
    if (this.isControlDisabled() || this.readonly()) return;
    this.emitValue(null);
    this.markTouched();
  }

  onSearchInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.query.set(val);
    this.activeIndex.set(0);
    this.startIndex.set(0);
    this.searchChanged.emit(val);
  }

  onScroll(event: Event): void {
    const el = event.target as HTMLElement;
    const approxRowHeight = 36;
    const nextStart = Math.max(0, Math.floor(el.scrollTop / approxRowHeight) - 5);
    if (this.visibleOptions().length > this.virtualWindowSize()) {
      this.startIndex.set(nextStart);
    }
  }

  onTriggerKeyDown(event: KeyboardEvent): void {
    const opts = this.visibleOptions();
    if (event.key === 'Escape') {
      this.close();
      return;
    }
    if (!this.open() && (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      this.open.set(true);
      return;
    }
    if (!this.open()) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.activeIndex.update((i) => Math.min(opts.length - 1, i + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.activeIndex.update((i) => Math.max(0, i - 1));
    } else if (event.key === 'Home') {
      event.preventDefault();
      this.activeIndex.set(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      this.activeIndex.set(Math.max(0, opts.length - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = opts[this.activeIndex()];
      if (target) this.selectOption(target);
    }
  }
}
