import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { EmployeeService } from '../../../core/services/employee.service';
import { EmployeeListComponent } from './employee-list.component';

describe('EmployeeListComponent', () => {
  let component: EmployeeListComponent;
  let fixture: ComponentFixture<EmployeeListComponent>;
  let employeeService: EmployeeService;

  beforeEach(async () => {
    localStorage.clear();

    if (typeof globalThis.ResizeObserver === 'undefined') {
      globalThis.ResizeObserver = class {
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
      };
    }

    await TestBed.configureTestingModule({
      imports: [EmployeeListComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    employeeService = TestBed.inject(EmployeeService);
    fixture = TestBed.createComponent(EmployeeListComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize at least 100 dummy employees', () => {
    expect(employeeService.totalEmployees()).toBeGreaterThanOrEqual(100);
  });

  it('should filter employees with AND rule and exact status match', () => {
    const page = employeeService.getEmployeePage({
      filters: {
        status: 'Active',
        group: 'Frontend Development',
      },
      pageSize: 50,
    });

    expect(page.totalItems).toBeGreaterThan(0);
    expect(
      page.items.every(
        (item) =>
          item.status === 'Active' && item.group === 'Frontend Development'
      )
    ).toBe(true);
  });

  it('should delete an employee from the store', () => {
    const initialCount = employeeService.totalEmployees();
    const target = employeeService.getAllEmployees()[0];

    const result = employeeService.deleteEmployee(target.id);

    expect(result).toBe(true);
    expect(employeeService.totalEmployees()).toBe(initialCount - 1);
    expect(employeeService.getEmployeeById(target.id)).toBeUndefined();
  });
});
