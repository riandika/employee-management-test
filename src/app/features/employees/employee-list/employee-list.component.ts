import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowDown,
  lucideArrowUp,
  lucideArrowUpDown,
  lucideEye,
  lucideMoreHorizontal,
  lucidePencil,
  lucidePlus,
  lucideRotateCcw,
  lucideSearch,
  lucideTrash2,
} from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmAlertDialogImports } from '@spartan-ng/helm/alert-dialog';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmPaginationImports } from '@spartan-ng/helm/pagination';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmTableImports } from '@spartan-ng/helm/table';

import {
  Employee,
  EmployeeSortField,
  SortDirection,
} from '../../../core/models/employee.models';
import { EmployeeService } from '../../../core/services/employee.service';
import { AvatarInitialsComponent } from '../../../shared/components/avatar-initials/avatar-initials.component';
import {
  BadgeVariant,
  StatusBadgeComponent,
} from '../../../shared/components/status-badge/status-badge.component';
import { RupiahPipe } from '../../../shared/pipes/rupiah.pipe';
import { EMPLOYEE_GROUPS } from '../__data/employee.mock';

const SORTABLE_FIELDS: readonly EmployeeSortField[] = [
  'username',
  'firstName',
  'lastName',
  'email',
  'birthDate',
  'basicSalary',
  'status',
  'group',
  'description',
];

@Component({
  imports: [
    DatePipe,
    FormsModule,
    RouterLink,
    NgIcon,
    HlmAlertDialogImports,
    HlmButtonImports,
    HlmDropdownMenuImports,
    HlmInputImports,
    HlmSelectImports,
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
      lucideSearch,
      lucideRotateCcw,
      lucideArrowUpDown,
      lucideArrowUp,
      lucideArrowDown,
      lucideEye,
      lucidePencil,
      lucideTrash2,
    }),
  ],
  selector: 'app-employee-list',
  templateUrl: './employee-list.component.html',
})
export class EmployeeListComponent {
  private readonly employeeService = inject(EmployeeService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly queryParams = toSignal(this.route.queryParamMap, {
    initialValue: this.route.snapshot.queryParamMap,
  });

  protected readonly pageSizes = [10, 20, 50, 100];
  protected readonly groups = EMPLOYEE_GROUPS;
  protected readonly deleteTarget = signal<Employee | null>(null);

  protected readonly usernameFilter = computed(
    () => this.queryParams().get('username') ?? ''
  );
  protected readonly emailFilter = computed(
    () => this.queryParams().get('email') ?? ''
  );
  protected readonly groupFilter = computed(
    () => this.queryParams().get('group') ?? ''
  );
  protected readonly statusFilter = computed(
    () => this.queryParams().get('status') ?? ''
  );

  protected readonly sortBy = computed<EmployeeSortField | null>(() => {
    const raw = this.queryParams().get('sortBy') as EmployeeSortField | null;
    return raw && SORTABLE_FIELDS.includes(raw) ? raw : null;
  });

  protected readonly sortDirection = computed<SortDirection | null>(() => {
    if (!this.sortBy()) return null;
    return this.queryParams().get('sortDir') === 'desc' ? 'desc' : 'asc';
  });

  protected readonly currentPage = computed(() => {
    const page = Number(this.queryParams().get('page'));
    return Number.isInteger(page) && page > 0 ? page : 1;
  });

  protected readonly pageSize = computed(() => {
    const size = Number(this.queryParams().get('pageSize'));
    return this.pageSizes.includes(size) ? size : 10;
  });

  protected readonly hasActiveFilters = computed(
    () =>
      Boolean(this.usernameFilter().trim()) ||
      Boolean(this.emailFilter().trim()) ||
      Boolean(this.groupFilter()) ||
      Boolean(this.statusFilter())
  );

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

  protected readonly tabs = computed(() => [
    { key: '', label: 'All', count: this.stats().total },
    { key: 'Active', label: 'Active', count: this.stats().active },
    { key: 'Inactive', label: 'Inactive', count: this.stats().inactive },
    { key: 'On Leave', label: 'On Leave', count: this.stats().onLeave },
  ]);

  protected readonly employeePage = computed(() =>
    this.employeeService.getEmployeePage({
      filters: {
        username: this.usernameFilter(),
        email: this.emailFilter(),
        group: this.groupFilter(),
        status: this.statusFilter(),
      },
      sortBy: this.sortBy(),
      sortDirection: this.sortDirection(),
      page: this.currentPage(),
      pageSize: this.pageSize(),
    })
  );

  protected onUsernameSearch(value: string): void {
    this.updateQueryParams({ username: value || null, page: null });
  }

  protected onEmailSearch(value: string): void {
    this.updateQueryParams({ email: value || null, page: null });
  }

  protected onGroupChange(value: string | null | undefined): void {
    const group = !value || value === 'ALL Groups' ? null : value;
    this.updateQueryParams({ group, page: null });
  }

  protected onStatusTabChange(status: string): void {
    this.updateQueryParams({ status: status || null, page: null });
  }

  protected toggleSort(field: EmployeeSortField): void {
    const currentField = this.sortBy();
    const currentDirection = this.sortDirection();

    if (currentField !== field) {
      this.updateQueryParams({
        sortBy: field,
        sortDir: 'asc',
        page: null,
      });
      return;
    }

    if (currentDirection === 'asc') {
      this.updateQueryParams({
        sortBy: field,
        sortDir: 'desc',
        page: null,
      });
      return;
    }

    this.updateQueryParams({
      sortBy: null,
      sortDir: null,
      page: null,
    });
  }

  protected getSortIcon(field: EmployeeSortField): string {
    if (this.sortBy() !== field) return 'lucideArrowUpDown';
    return this.sortDirection() === 'asc' ? 'lucideArrowUp' : 'lucideArrowDown';
  }

  protected onPageChange(page: number): void {
    this.updateQueryParams({ page: page > 1 ? page : null });
  }

  protected onPageSizeChange(size: number): void {
    this.updateQueryParams({
      pageSize: size !== 10 ? size : null,
      page: null,
    });
  }

  protected resetFilters(): void {
    this.updateQueryParams({
      username: null,
      email: null,
      group: null,
      status: null,
      page: null,
    });
  }

  protected viewDetail(employee: Employee): void {
    this.router.navigate(['/employees', employee.id], {
      queryParamsHandling: 'preserve',
    });
  }

  protected editEmployee(employee: Employee): void {
    toast.warning('Edit Employee', {
      description: `Opening edit form for ${employee.firstName} ${employee.lastName} (@${employee.username}).`,
    });
    this.router.navigate(['/employees', employee.id, 'edit'], {
      queryParamsHandling: 'preserve',
    });
  }

  protected openDeleteDialog(employee: Employee): void {
    this.deleteTarget.set(employee);
  }

  protected closeDeleteDialog(): void {
    this.deleteTarget.set(null);
  }

  protected confirmDelete(): void {
    const target = this.deleteTarget();
    if (!target) return;

    const deleted = this.employeeService.deleteEmployee(target.id);
    this.deleteTarget.set(null);

    if (deleted) {
      toast.success('Employee Deleted', {
        class: 'bg-[var(--error-bg)]! border-[var(--error-border)]! text-[var(--error-text)]!',
        description: `${target.firstName} ${target.lastName} (@${target.username}) has been deleted.`,
      });
    }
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

  private updateQueryParams(
    params: Record<string, string | number | null>
  ): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: params,
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
