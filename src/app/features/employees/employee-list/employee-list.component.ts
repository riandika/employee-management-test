import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlus } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';

import { EmployeeService } from '../../../core/services/employee.service';

@Component({
  imports: [RouterLink, NgIcon, HlmButtonImports],
  providers: [
    provideIcons({
      lucidePlus,
    }),
  ],
  selector: 'app-employee-list',
  templateUrl: './employee-list.component.html',
})
export class EmployeeListComponent {
  private readonly employeeService = inject(EmployeeService);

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
}
