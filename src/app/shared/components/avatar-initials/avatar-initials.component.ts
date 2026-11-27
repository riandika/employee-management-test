import { Component, computed, input } from '@angular/core';

import { getInitials } from '../../utils/avatar.util';

@Component({
  imports: [],
  selector: 'app-avatar-initials',
  templateUrl: './avatar-initials.component.html',
})
export class AvatarInitialsComponent {
  readonly initials = input.required<string>();
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly tone = input<'light' | 'dark'>('light');

  get avatarInitials(): string {
    return getInitials(this.initials());
  }

  protected readonly classes = computed(() => {
    const sizeCls =
      this.size() === 'sm'
        ? 'size-7 text-[11px]'
        : this.size() === 'lg'
          ? 'size-10 text-xs'
          : 'size-8 text-xs';
    const toneCls =
      this.tone() === 'dark'
        ? 'bg-[#111111] text-white'
        : 'bg-neutral-100 text-neutral-700 border border-neutral-200/80';
    return `${sizeCls} ${toneCls}`;
  });
}
