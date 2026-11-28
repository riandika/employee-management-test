import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMoreHorizontal, lucidePlus } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmPaginationImports } from '@spartan-ng/helm/pagination';
import { HlmTableImports } from '@spartan-ng/helm/table';

import { EmployeeService } from '../../../core/services/employee.service';
import { AvatarInitialsComponent } from '../../../shared/components/avatar-initials/avatar-initials.component';
import {
  BadgeVariant,
  StatusBadgeComponent,
} from '../../../shared/components/status-badge/status-badge.component';
import { RupiahPipe } from '../../../shared/pipes/rupiah.pipe';

@Component({
  imports: [
    DatePipe,
    RouterLink,
    NgIcon,
    HlmButtonImports,
    HlmTableImports,
    HlmPaginationImports,
    AvatarInitialsComponent,
    StatusBadgeComponent,
    RupiahPipe,
  ],
  providers: [
    provideIcons({
      lucidePlus,
      lucideMoreHorizontal,
    }),
  ],
  selector: 'app-employee-list',
  templateUrl: './employee-list.component.html',
})
export class EmployeeListComponent {
  private readonly employeeService = inject(EmployeeService);

  protected readonly currentPage = signal(1);
  protected readonly pageSize = signal(10);
  protected readonly pageSizes = [10, 20, 50, 100];

  protected readonly stats = computed(() => {
    const employees = this.employeeService.employees();
    const total = employees.length;
    const active = employees.filter((e) => e.status === 'Active').length;
    const inactive = employees.filter((e) => e.status === 'Inactive').length;
    const onLeave = employees.filter((e) => e.status === 'On Leave').length;

    const pct = (count: number) =>
      total > 0 ? ((count / total) * 100).toFixed(1) : '0.0';

    return {
      total,
      active,
      inactive,
      onLeave,
      activePct: pct(active),
      inactivePct: pct(inactive),
      onLeavePct: pct(onLeave),
    };
  });

  protected readonly employeePage = computed(() =>
    this.employeeService.getEmployeePage({
      page: this.currentPage(),
      pageSize: this.pageSize(),
    })
  );

  protected onPageSizeChange(size: number): void {
    this.pageSize.set(size);
    this.currentPage.set(1);
  }

  protected getStatusVariant(status: string): BadgeVariant {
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
}
