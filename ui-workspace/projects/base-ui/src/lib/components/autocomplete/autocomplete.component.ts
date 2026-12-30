import {
  ChangeDetectionStrategy,
  Component,
  computed,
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
  selector: 'ui-autocomplete',
  imports: [UiClickOutsideDirective],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiAutocompleteComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-ac" (uiClickOutside)="close()">
      <input
        type="text"
        class="ui-ac-input"
        role="combobox"
        autocomplete="off"
        [id]="controlId()"
        [value]="value() ?? ''"
        [placeholder]="placeholder()"
        [disabled]="isControlDisabled()"
        [readOnly]="readonly()"
        [attr.aria-expanded]="open()"
        [attr.aria-controls]="listboxId"
        [attr.aria-autocomplete]="'list'"
        (focus)="open.set(true)"
        (input)="onInput($event)"
        (keydown)="onKeyDown($event)"
      />
      @if (open() && filtered().length > 0) {
        <ul class="ui-ac-list" role="listbox" [id]="listboxId">
          @for (opt of filtered(); track opt.value; let i = $index) {
            <li
              role="option"
              class="ui-ac-option"
              [class.ui-active]="i === activeIndex()"
              [attr.aria-selected]="opt.value === value()"
              (click)="choose(opt)"
            >
              {{ opt.label }}
            </li>
          }
        </ul>
      }
    </div>
  `,
  styles: `
    .ui-ac {
      position: relative;
      width: 100%;
      font-family: var(--ui-font-sans);
    }
    .ui-ac-input {
      width: 100%;
      box-sizing: border-box;
      padding: var(--ui-space-2) var(--ui-space-3);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      background: var(--ui-surface);
      color: var(--ui-text);
      font-size: var(--ui-text-sm);
      outline: none;
    }
    .ui-ac-input:focus:not(:disabled) {
      border-color: var(--ui-primary);
      box-shadow: 0 0 0 3px var(--ui-ring);
    }
    .ui-ac-list {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      right: 0;
      z-index: var(--ui-z-dropdown);
      margin: 0;
      padding: var(--ui-space-1);
      list-style: none;
      max-height: 220px;
      overflow-y: auto;
      background: var(--ui-surface);
      border: 1px solid var(--ui-border);
      border-radius: var(--ui-radius);
      box-shadow: var(--ui-shadow-lg);
    }
    .ui-ac-option {
      padding: var(--ui-space-2) var(--ui-space-3);
      border-radius: var(--ui-radius-sm);
      font-size: var(--ui-text-sm);
      cursor: pointer;
    }
    .ui-ac-option:hover,
    .ui-ac-option.ui-active {
      background: var(--ui-surface-muted);
    }
  `,
})
export class UiAutocompleteComponent extends UiControlValueAccessor<string> {
  readonly controlId = input<string>(nextUiId('ui-ac'));
  readonly options = input<UiOption<string>[]>([]);
  readonly placeholder = input<string>('Type to search...');
  readonly queryChanged = output<string>();

  readonly open = signal(false);
  readonly activeIndex = signal(0);
  readonly listboxId = nextUiId('ui-ac-list');

  readonly filtered = computed(() => {
    const q = (this.value() ?? '').trim().toLowerCase();
    if (!q) return this.options();
    return this.options().filter((o) => o.label.toLowerCase().includes(q));
  });

  onInput(event: Event): void {
    const next = (event.target as HTMLInputElement).value;
    this.emitValue(next);
    this.queryChanged.emit(next);
    this.open.set(true);
    this.activeIndex.set(0);
  }

  choose(opt: UiOption<string>): void {
    if (opt.disabled) return;
    this.emitValue(opt.value);
    this.open.set(false);
    this.markTouched();
  }

  close(): void {
    this.open.set(false);
  }

  onKeyDown(event: KeyboardEvent): void {
    const list = this.filtered();
    if (event.key === 'Escape') {
      this.close();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.open.set(true);
      this.activeIndex.update((i) => Math.min(list.length - 1, i + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.activeIndex.update((i) => Math.max(0, i - 1));
    } else if (event.key === 'Enter' && this.open() && list[this.activeIndex()]) {
      event.preventDefault();
      this.choose(list[this.activeIndex()]);
    }
  }
}
