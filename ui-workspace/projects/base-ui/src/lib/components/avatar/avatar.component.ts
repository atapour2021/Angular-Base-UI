import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { UiSize } from '../../core/types';

@Component({
  selector: 'ui-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="ui-avatar" [attr.data-size]="size()" [attr.aria-label]="name()">
      @if (src()) {
        <img class="ui-avatar-img" [src]="src()" [alt]="name()" />
      } @else {
        <span class="ui-avatar-initials">{{ initials() }}</span>
      }
    </span>
  `,
  styles: `
    .ui-avatar {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2.25rem;
      height: 2.25rem;
      border-radius: var(--ui-radius-full);
      background: var(--ui-primary-subtle);
      color: var(--ui-primary);
      font-family: var(--ui-font-sans);
      font-size: var(--ui-text-sm);
      font-weight: 600;
      overflow: hidden;
    }
    .ui-avatar[data-size='sm'] {
      width: 1.75rem;
      height: 1.75rem;
      font-size: var(--ui-text-xs);
    }
    .ui-avatar[data-size='lg'] {
      width: 3rem;
      height: 3rem;
      font-size: var(--ui-text-base);
    }
    .ui-avatar-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  `,
})
export class UiAvatarComponent {
  readonly src = input<string>('');
  readonly name = input<string>('');
  readonly size = input<UiSize>('md');

  readonly initials = computed(() => {
    const parts = this.name().trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  });
}
