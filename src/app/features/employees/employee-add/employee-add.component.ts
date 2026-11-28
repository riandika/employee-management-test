import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  FormsModule,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowLeft,
  lucideCheck,
  lucideChevronDown,
  lucideSearch,
  lucideUserX,
} from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabelImports } from '@spartan-ng/helm/label';
import { HlmPopoverImports } from '@spartan-ng/helm/popover';
import { HlmSelectImports } from '@spartan-ng/helm/select';

import { NewEmployee } from '../../../core/models/employee.models';
import { EmployeeService } from '../../../core/services/employee.service';
import { EMPLOYEE_GROUPS, EMPLOYEE_STATUS_OPTIONS } from '../__data/employee.mock';

function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function nonBlankValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (typeof value !== 'string' || !value.length) return null;
  return value.trim().length > 0 ? null : { blank: true };
}

function maxTodayValidator(control: AbstractControl): ValidationErrors | null {
  const value = String(control.value ?? '').trim();
  if (!value) return null;
  return value > getTodayIsoDate() ? { maxToday: true } : null;
}

@Component({
  imports: [
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    NgIcon,
    HlmButtonImports,
    HlmInputImports,
    HlmLabelImports,
    HlmPopoverImports,
    HlmSelectImports,
  ],
  providers: [
    provideIcons({
      lucideArrowLeft,
      lucideCheck,
      lucideChevronDown,
      lucideSearch,
      lucideUserX,
    }),
  ],
  selector: 'app-employee-add',
  templateUrl: './employee-add.component.html',
})
export class EmployeeAddComponent {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly employeeService = inject(EmployeeService);

  private readonly paramMap = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });

  protected readonly maxBirthDate = getTodayIsoDate();
  protected readonly groups = EMPLOYEE_GROUPS;
  protected readonly statuses = EMPLOYEE_STATUS_OPTIONS;
  protected readonly groupSearch = signal('');

  protected readonly filteredGroups = computed(() => {
    const query = this.groupSearch().trim().toLowerCase();
    if (!query) return this.groups;
    return this.groups.filter((group) => group.toLowerCase().includes(query));
  });

  protected readonly editingId = computed(() => {
    const rawId = this.paramMap().get('id');
    if (rawId === null) return null;
    const parsed = Number(rawId);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : -1;
  });

  protected readonly isEditMode = computed(() => this.editingId() !== null);

  protected readonly editingEmployee = computed(() => {
    const id = this.editingId();
    if (id === null || id <= 0) return undefined;
    return this.employeeService.getEmployeeById(id);
  });

  protected readonly employeeForm = this.fb.nonNullable.group({
    username: ['', [Validators.required, nonBlankValidator, this.uniqueValidator('username')]],
    firstName: ['', [Validators.required, nonBlankValidator]],
    lastName: ['', [Validators.required, nonBlankValidator]],
    email: ['', [Validators.required, Validators.email, this.uniqueValidator('email')]],
    birthDate: ['', [Validators.required, maxTodayValidator]],
    basicSalary: [
      '',
      [Validators.required, Validators.pattern(/^\d+(\.\d{1,2})?$/), Validators.min(1)],
    ],
    status: ['', [Validators.required]],
    group: ['', [Validators.required]],
    description: ['', [Validators.required, nonBlankValidator]],
  });

  constructor() {
    effect(() => {
      const emp = this.editingEmployee();
      if (emp) {
        this.employeeForm.reset({
          username: emp.username,
          firstName: emp.firstName,
          lastName: emp.lastName,
          email: emp.email,
          birthDate: emp.birthDate,
          basicSalary: String(emp.basicSalary),
          status: emp.status,
          group: emp.group,
          description: emp.description,
        });
      } else if (!this.isEditMode()) {
        this.employeeForm.reset({
          username: '',
          firstName: '',
          lastName: '',
          email: '',
          birthDate: '',
          basicSalary: '',
          status: '',
          group: '',
          description: '',
        });
      }
    });
  }

  protected selectGroup(group: string, closePopover: () => void): void {
    this.employeeForm.controls.group.setValue(group);
    this.employeeForm.controls.group.markAsTouched();
    this.employeeForm.controls.group.markAsDirty();
    this.groupSearch.set('');
    closePopover();
  }

  protected onGroupPopoverClosed(): void {
    this.groupSearch.set('');
    this.employeeForm.controls.group.markAsTouched();
  }

  protected isInvalid(controlName: keyof typeof this.employeeForm.controls): boolean {
    const control = this.employeeForm.controls[controlName];
    return control.invalid && (control.touched || control.dirty);
  }

  protected getErrorMessage(controlName: keyof typeof this.employeeForm.controls): string {
    const control = this.employeeForm.controls[controlName];
    if (!control.errors) return '';

    if (control.errors['required'] || control.errors['blank']) {
      return 'This field is required.';
    }
    if (control.errors['email']) {
      return 'Please enter a valid email address.';
    }
    if (control.errors['maxToday']) {
      return 'Birth date cannot exceed today.';
    }
    if (control.errors['pattern'] || control.errors['min']) {
      return 'Basic salary must be a valid positive number.';
    }
    if (control.errors['duplicate']) {
      return controlName === 'username' ? 'Username already exists.' : 'Email already exists.';
    }

    return 'Invalid value.';
  }

  protected submitForm(): void {
    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      toast.warning('Incomplete Form', {
        description: 'Please fill in all required fields correctly.',
      });
      return;
    }

    const raw = this.employeeForm.getRawValue();
    const payload: NewEmployee = {
      username: raw.username.trim(),
      firstName: raw.firstName.trim(),
      lastName: raw.lastName.trim(),
      email: raw.email.trim(),
      birthDate: raw.birthDate,
      basicSalary: Number(raw.basicSalary),
      status: raw.status,
      group: raw.group,
      description: raw.description.trim(),
    };

    try {
      const editId = this.editingId();

      if (editId !== null && editId > 0) {
        this.employeeService.updateEmployee(editId, payload);
        toast.success('Employee Updated', {
          class: 'bg-[var(--warning-bg)]! border-[var(--warning-border)]! text-[var(--warning-text)]!',
          description: `${payload.firstName} ${payload.lastName} (@${payload.username}) has been updated.`,
        });
      } else {
        this.employeeService.addEmployee(payload);
        toast.success('Employee Added', {
          description: `${payload.firstName} ${payload.lastName} (@${payload.username}) has been added.`,
        });
      }

      this.navigateToList();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to save employee data.';
      toast.error('Save Failed', { description: message });
    }
  }

  protected cancel(): void {
    this.navigateToList();
  }

  private navigateToList(): void {
    this.router.navigate(['/employees'], {
      queryParamsHandling: 'preserve',
    });
  }

  private uniqueValidator(field: 'username' | 'email'): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const normalized = String(control.value ?? '')
        .trim()
        .toLowerCase();
      if (!normalized) return null;

      const currentId = this.editingId();
      const exists = this.employeeService
        .employees()
        .some((emp) => emp.id !== currentId && emp[field].trim().toLowerCase() === normalized);

      return exists ? { duplicate: true } : null;
    };
  }
}
