import { DOCUMENT } from '@angular/common';
import { DestroyRef, Directive, ElementRef, OnInit, inject, output } from '@angular/core';

/**
 * Emits when a pointerdown event occurs outside the host element.
 */
@Directive({
  selector: '[uiClickOutside]',
})
export class UiClickOutsideDirective implements OnInit {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  readonly uiClickOutside = output<void>();

  ngOnInit(): void {
    const handler = (event: PointerEvent): void => {
      const target = event.target as Node | null;
      if (target && !this.host.nativeElement.contains(target)) {
        this.uiClickOutside.emit();
      }
    };

    this.document.addEventListener('pointerdown', handler, true);
    this.destroyRef.onDestroy(() => {
      this.document.removeEventListener('pointerdown', handler, true);
    });
  }
}
