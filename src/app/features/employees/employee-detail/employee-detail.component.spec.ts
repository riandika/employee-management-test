import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { EmployeeService } from '../../../core/services/employee.service';
import { EmployeeDetailComponent } from './employee-detail.component';

describe('EmployeeDetailComponent', () => {
  let component: EmployeeDetailComponent;
  let fixture: ComponentFixture<EmployeeDetailComponent>;
  let router: Router;
  let employeeService: EmployeeService;

  beforeAll(() => {
    if (typeof globalThis.ResizeObserver === 'undefined') {
      globalThis.ResizeObserver = class {
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
      };
    }
  });

  const setup = async (id: string) => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [EmployeeDetailComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: convertToParamMap({ id }) },
            paramMap: of(convertToParamMap({ id })),
          },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    employeeService = TestBed.inject(EmployeeService);
    fixture = TestBed.createComponent(EmployeeDetailComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  };

  it('should create and render formatted employee details', async () => {
    await setup('1');
    const firstEmployee = employeeService.getEmployeeById(1)!;
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(component).toBeTruthy();
    expect(text).toContain(`${firstEmployee.firstName} ${firstEmployee.lastName}`);
    expect(text).toContain(`@${firstEmployee.username}`);
    expect(text).toContain('Rp.');
  });

  it('should navigate back to /employees preserving queryParams on OK click', async () => {
    await setup('1');
    const navigateSpy = vi.spyOn(router, 'navigate');

    const okButton = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button')
    ).find((btn) => btn.textContent?.trim() === 'OK');

    expect(okButton).toBeTruthy();
    okButton?.click();

    expect(navigateSpy).toHaveBeenCalledWith(['/employees'], {
      queryParamsHandling: 'preserve',
    });
  });

  it('should render not found state when employee id does not exist', async () => {
    await setup('99999');
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(text).toContain('Employee Not Found');
  });
});
