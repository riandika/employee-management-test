import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowLeft, lucidePencil, lucideUserX } from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmButtonImports } from '@spartan-ng/helm/button';

import { Employee } from '../../../core/models/employee.models';
import { EmployeeService } from '../../../core/services/employee.service';
import { AvatarInitialsComponent } from '../../../shared/components/avatar-initials/avatar-initials.component';
import {
  BadgeVariant,
  getEmployeeStatusVariant,
  StatusBadgeComponent,
} from '../../../shared/components/status-badge/status-badge.component';
import { RupiahPipe } from '../../../shared/pipes/rupiah.pipe';

@Component({
  imports: [
    DatePipe,
    RouterLink,
    NgIcon,
    HlmButtonImports,
    AvatarInitialsComponent,
    StatusBadgeComponent,
    RupiahPipe,
  ],
  providers: [
    provideIcons({
      lucideArrowLeft,
      lucidePencil,
      lucideUserX,
    }),
  ],
  selector: 'app-employee-detail',
  templateUrl: './employee-detail.component.html',
})
export class EmployeeDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly employeeService = inject(EmployeeService);

  private readonly paramMap = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });

  protected readonly employeeId = computed(() => {
    const rawId = this.paramMap().get('id');
    const parsed = Number(rawId);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  });

  protected readonly employee = computed(() => {
    const id = this.employeeId();
    return id !== null ? this.employeeService.getEmployeeById(id) : undefined;
  });

  protected getStatusVariant(status: string): BadgeVariant {
    return getEmployeeStatusVariant(status);
  }

  protected getAge(birthDate: string): number | null {
    const birth = new Date(birthDate);
    if (Number.isNaN(birth.getTime())) return null;

    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birth.getDate())
    ) {
      age--;
    }

    return age >= 0 ? age : null;
  }

  protected goToEdit(employee: Employee): void {
    toast.warning('Edit Employee', {
      description: `Opening edit form for ${employee.firstName} ${employee.lastName} (@${employee.username}).`,
    });
    this.router.navigate(['/employees', employee.id, 'edit'], {
      queryParamsHandling: 'preserve',
    });
  }

  protected goBack(): void {
    this.router.navigate(['/employees'], {
      queryParamsHandling: 'preserve',
    });
  }
}
