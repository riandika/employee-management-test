import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { EmployeeService } from '../../../core/services/employee.service';
import { EmployeeAddComponent } from './employee-add.component';

describe('EmployeeAddComponent', () => {
  let component: EmployeeAddComponent;
  let fixture: ComponentFixture<EmployeeAddComponent>;
  let employeeService: EmployeeService;
  let router: Router;

  beforeAll(() => {
    if (typeof globalThis.ResizeObserver === 'undefined') {
      globalThis.ResizeObserver = class {
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
      };
    }
  });

  const setup = async (id?: string) => {
    localStorage.clear();
    const params = id ? { id } : {};

    await TestBed.configureTestingModule({
      imports: [EmployeeAddComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: convertToParamMap(params) },
            paramMap: of(convertToParamMap(params)),
          },
        },
      ],
    }).compileComponents();

    employeeService = TestBed.inject(EmployeeService);
    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(EmployeeAddComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  };

  it('should create in add mode with distinct status options', async () => {
    await setup();
    expect(component).toBeTruthy();
    expect((component as unknown as { statuses: string[] }).statuses).toEqual([
      'Active',
      'Inactive',
      'On Leave',
    ]);
  });

  it('should not save when required fields are empty or invalid', async () => {
    await setup();
    const initialTotal = employeeService.totalEmployees();
    const form = (component as unknown as { employeeForm: { invalid: boolean } }).employeeForm;

    (component as unknown as { submitForm: () => void }).submitForm();

    expect(form.invalid).toBe(true);
    expect(employeeService.totalEmployees()).toBe(initialTotal);
  });

  it('should reject birthDate in the future and invalid email or salary', async () => {
    await setup();
    const form = (component as unknown as {
      employeeForm: {
        controls: {
          email: { valid: boolean; setValue: (v: string) => void };
          birthDate: { valid: boolean; errors: Record<string, unknown> | null; setValue: (v: string) => void };
          basicSalary: { valid: boolean; setValue: (v: string) => void };
        };
      };
    }).employeeForm;

    form.controls.email.setValue('invalid-email');
    form.controls.birthDate.setValue('2099-01-01');
    form.controls.basicSalary.setValue('0');

    expect(form.controls.email.valid).toBe(false);
    expect(form.controls.birthDate.valid).toBe(false);
    expect(form.controls.birthDate.errors?.['maxToday']).toBe(true);
    expect(form.controls.basicSalary.valid).toBe(false);
  });

  it('should add a new employee and navigate back preserving queryParams', async () => {
    await setup();
    const navigateSpy = vi.spyOn(router, 'navigate');
    const initialTotal = employeeService.totalEmployees();

    const comp = component as unknown as {
      employeeForm: { setValue: (v: Record<string, string>) => void };
      submitForm: () => void;
    };

    comp.employeeForm.setValue({
      username: 'new.employee.test',
      firstName: 'Sari',
      lastName: 'Dewi',
      email: 'sari.dewi.test@example.com',
      birthDate: '1995-05-15',
      basicSalary: '8500000',
      status: 'Active',
      group: 'Frontend Development',
      description: 'Frontend Engineer',
    });

    comp.submitForm();

    expect(employeeService.totalEmployees()).toBe(initialTotal + 1);
    expect(navigateSpy).toHaveBeenCalledWith(['/employees'], {
      queryParamsHandling: 'preserve',
    });
  });

  it('should prefill and update an existing employee in edit mode', async () => {
    await setup('1');
    const navigateSpy = vi.spyOn(router, 'navigate');
    const comp = component as unknown as {
      employeeForm: {
        controls: { firstName: { value: string; setValue: (v: string) => void } };
      };
      submitForm: () => void;
    };

    expect(comp.employeeForm.controls.firstName.value).toBe(
      employeeService.getEmployeeById(1)?.firstName
    );

    comp.employeeForm.controls.firstName.setValue('UpdatedName');
    comp.submitForm();

    expect(employeeService.getEmployeeById(1)?.firstName).toBe('UpdatedName');
    expect(navigateSpy).toHaveBeenCalledWith(['/employees'], {
      queryParamsHandling: 'preserve',
    });
  });
});
