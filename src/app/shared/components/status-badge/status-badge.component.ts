import { Component, computed, input } from '@angular/core';

export type BadgeVariant = 'active' | 'inactive' | 'on_leave' | 'neutral';

export function getEmployeeStatusVariant(status: string): BadgeVariant {
  switch (status) {
    case 'Active':
      return 'active';
    case 'Inactive':
      return 'inactive';
    case 'On Leave':
      return 'on_leave';
    default:
      return 'neutral';
  }
}

@Component({
  imports: [],
  selector: 'app-status-badge',
  templateUrl: './status-badge.component.html',
})
export class StatusBadgeComponent {
  readonly variant = input.required<BadgeVariant>();
  readonly label = input.required<string>();

  protected readonly styles = computed(() => {
    switch (this.variant()) {
      case 'active':
        return {
          wrapper: 'bg-emerald-50/80 border-emerald-200/70 text-[#0f766e]',
          dot: 'bg-[#0d9488]',
        };
      case 'inactive':
        return {
          wrapper: 'bg-rose-50/80 border-rose-200/70 text-rose-600',
          dot: 'bg-rose-500',
        };
      case 'on_leave':
        return {
          wrapper: 'bg-amber-50/90 border-amber-200/80 text-amber-700',
          dot: 'bg-amber-500',
        };
      case 'neutral':
      default:
        return {
          wrapper: 'bg-neutral-100 border-neutral-200 text-neutral-600',
          dot: 'bg-neutral-400',
        };
    }
  });
}
