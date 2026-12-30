import { DOCUMENT } from '@angular/common';
import { DestroyRef, Directive, ElementRef, OnInit, inject, input } from '@angular/core';

@Directive({
  selector: '[uiTooltip]',
})
export class UiTooltipDirective implements OnInit {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  readonly uiTooltip = input<string>('');
  private tooltipEl: HTMLElement | null = null;

  ngOnInit(): void {
    const el = this.host.nativeElement;
    const show = (): void => this.show();
    const hide = (): void => this.hide();

    el.addEventListener('mouseenter', show);
    el.addEventListener('mouseleave', hide);
    el.addEventListener('focus', show);
    el.addEventListener('blur', hide);

    this.destroyRef.onDestroy(() => {
      el.removeEventListener('mouseenter', show);
      el.removeEventListener('mouseleave', hide);
      el.removeEventListener('focus', show);
      el.removeEventListener('blur', hide);
      this.hide();
    });
  }

  private show(): void {
    const text = this.uiTooltip();
    if (!text || this.tooltipEl) return;

    const tip = this.document.createElement('div');
    tip.setAttribute('role', 'tooltip');
    tip.textContent = text;
    Object.assign(tip.style, {
      position: 'fixed',
      zIndex: 'var(--ui-z-tooltip, 500)',
      padding: '4px 8px',
      borderRadius: 'var(--ui-radius-sm, 4px)',
      background: 'var(--ui-text, #0f172a)',
      color: 'var(--ui-background, #ffffff)',
      fontSize: '12px',
      fontFamily: 'var(--ui-font-sans, sans-serif)',
      pointerEvents: 'none',
      boxShadow: 'var(--ui-shadow-md)',
    });

    this.document.body.appendChild(tip);
    const rect = this.host.nativeElement.getBoundingClientRect();
    const tipRect = tip.getBoundingClientRect();
    tip.style.top = `${Math.max(4, rect.top - tipRect.height - 6)}px`;
    tip.style.left = `${Math.max(4, rect.left + rect.width / 2 - tipRect.width / 2)}px`;
    this.tooltipEl = tip;
  }

  private hide(): void {
    if (this.tooltipEl) {
      this.tooltipEl.remove();
      this.tooltipEl = null;
    }
  }
}
