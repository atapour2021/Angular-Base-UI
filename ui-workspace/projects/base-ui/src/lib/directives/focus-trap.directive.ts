import { DOCUMENT } from '@angular/common';
import {
  AfterViewInit,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
} from '@angular/core';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/**
 * Native focus trap directive for modal dialogs and drawers (WCAG 2.2 AA).
 */
@Directive({
  selector: '[uiFocusTrap]',
})
export class UiFocusTrapDirective implements AfterViewInit {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  readonly uiFocusTrap = input<boolean>(true);
  private previouslyFocused: HTMLElement | null = null;

  ngAfterViewInit(): void {
    if (!this.uiFocusTrap()) return;

    this.previouslyFocused = this.document.activeElement as HTMLElement | null;
    const focusables = this.getFocusableElements();
    if (focusables.length > 0) {
      focusables[0].focus();
    } else {
      this.host.nativeElement.setAttribute('tabindex', '-1');
      this.host.nativeElement.focus();
    }

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Tab' || !this.uiFocusTrap()) return;
      const items = this.getFocusableElements();
      if (items.length === 0) {
        event.preventDefault();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];
      const active = this.document.activeElement;

      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    this.host.nativeElement.addEventListener('keydown', onKeyDown);
    this.destroyRef.onDestroy(() => {
      this.host.nativeElement.removeEventListener('keydown', onKeyDown);
      if (this.previouslyFocused && typeof this.previouslyFocused.focus === 'function') {
        this.previouslyFocused.focus();
      }
    });
  }

  private getFocusableElements(): HTMLElement[] {
    const rootEl: HTMLElement = this.host.nativeElement;
    return Array.from(rootEl.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
      (el): el is HTMLElement =>
        el instanceof HTMLElement &&
        (el.offsetParent !== null || el === this.document.activeElement)
    );
  }
}
