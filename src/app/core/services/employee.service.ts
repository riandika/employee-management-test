
import { isPlatformBrowser } from '@angular/common';
import { computed, inject, PLATFORM_ID, Service, signal } from '@angular/core';

import { Employee, EmployeeListParams, EmployeePage, NewEmployee } from '../models/employee.models';
import { generateEmployees } from '../../features/employees/__data/employee.mock';

@Service()
export class EmployeeService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly STORAGE_KEY = 'employee-management:employees:v1';
  private readonly INITIAL_EMPLOYEE_COUNT = 120;

  private readonly _employees = signal<Employee[]>([]);

  readonly employees = this._employees.asReadonly();

  readonly totalEmployees = computed(
    () => this._employees().length
  );

  constructor() {
    this.initializeEmployees();
  }

  private initializeEmployees(): void {
    if (!this.isBrowser) return;

    const storedEmployees = this.loadFromStorage();

    if (storedEmployees !== null) {
      this._employees.set(storedEmployees);
      return;
    }

    const initialEmployees = generateEmployees(
      this.INITIAL_EMPLOYEE_COUNT
    );

    this._employees.set(initialEmployees);
    this.persistEmployees();
  }

  private loadFromStorage(): Employee[] | null {
    try {
      const storedData = localStorage.getItem(this.STORAGE_KEY);

      if (!storedData) return null;

      const employees: unknown = JSON.parse(storedData);

      if (
        !Array.isArray(employees) ||
        !employees.every((item) => this.isValidEmployee(item))
      ) {
        return null;
      }

      return employees as Employee[];
    } catch {
      return null;
    }
  }

  private persistEmployees(): void {
    if (!this.isBrowser) return;

    try {
      localStorage.setItem(
        this.STORAGE_KEY,
        JSON.stringify(this._employees())
      );
    } catch (error) {
      console.error('Failed to save employee data:', error);
    }
  }

  private isValidEmployee(value: unknown): value is Employee {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const employee = value as Record<string, unknown>;

    return (
      typeof employee['id'] === 'number' &&
      typeof employee['username'] === 'string' &&
      typeof employee['firstName'] === 'string' &&
      typeof employee['lastName'] === 'string' &&
      typeof employee['email'] === 'string' &&
      typeof employee['birthDate'] === 'string' &&
      typeof employee['basicSalary'] === 'number' &&
      typeof employee['status'] === 'string' &&
      typeof employee['group'] === 'string' &&
      typeof employee['description'] === 'string'
    );
  }

  getAllEmployees(): Employee[] {
    return this._employees();
  }

  getEmployeeById(id: number): Employee | undefined {
    return this._employees().find(
      (employee) => employee.id === id
    );
  }

  addEmployee(data: NewEmployee): Employee {
    this.validateUniqueFields(data);
    
    const newEmployee: Employee = {
      ...data,
      id: this.generateNextId(),
    };

    this._employees.update((employees) => [
      ...employees,
      newEmployee,
    ]);

    this.persistEmployees();

    return newEmployee;
  }

  updateEmployee(
    id: number,
    data: Partial<NewEmployee>
  ): Employee | null {
    const existingEmployee = this.getEmployeeById(id);

    if (!existingEmployee) return null;

    this.validateUniqueFields(data, id);

    const updatedEmployee: Employee = {
      ...existingEmployee,
      ...data,
      id,
    };

    this._employees.update((employees) =>
      employees.map((employee) =>
        employee.id === id ? updatedEmployee : employee
      )
    );

    this.persistEmployees();

    return updatedEmployee;
  }

  deleteEmployee(id: number): boolean {
    const exists = this.getEmployeeById(id);

    if (!exists) return false;

    this._employees.update((employees) =>
      employees.filter((employee) => employee.id !== id)
    );

    this.persistEmployees();

    return true;
  }

  private validateUniqueFields(
    data: Partial<NewEmployee>,
    excludeId?: number
  ): void {
    const employees = this._employees().filter(
      (employee) => employee.id !== excludeId
    );

    if (
      data.username &&
      employees.some(
        (employee) =>
          employee.username.toLowerCase() ===
          data.username!.trim().toLowerCase()
      )
    ) {
      throw new Error('Username already exists.');
    }

    if (
      data.email &&
      employees.some(
        (employee) =>
          employee.email.toLowerCase() ===
          data.email!.trim().toLowerCase()
      )
    ) {
      throw new Error('Email already exists.');
    }
  }

  private generateNextId(): number {
    const employees = this._employees();

    if (employees.length === 0) return 1;

    return Math.max(
      ...employees.map((employee) => employee.id)
    ) + 1;
  }

  getEmployeePage(params: EmployeeListParams = {}): EmployeePage {
    const {
      filters = {},
      page = 1,
      pageSize = 10,
      sortBy = null,
      sortDirection = 'asc',
    } = params;

    // Step 1: Search / Filtering (AND condition)
    let result = this._employees().filter((employee) => {
      return Object.entries(filters).every(([key, value]) => {
        if (!value?.trim()) return true;

        const employeeValue = employee[
          key as keyof Employee
        ];

        const normalizedFilter = value.trim().toLowerCase();
        const normalizedValue = String(employeeValue).toLowerCase();

        if (key === 'status' || key === 'group') {
          return normalizedValue === normalizedFilter;
        }

        return normalizedValue.includes(normalizedFilter);
      });
    });

    // Step 2: Sorting
    if (sortBy) {
      const direction = sortDirection === 'desc' ? 'desc' : 'asc';

      result = [...result].sort((a, b) => {
        const valueA = a[sortBy];
        const valueB = b[sortBy];

        let comparison = 0;

        if (
          typeof valueA === 'number' &&
          typeof valueB === 'number'
        ) {
          comparison = valueA - valueB;
        } else {
          comparison = String(valueA).localeCompare(
            String(valueB),
            undefined,
            { numeric: true, sensitivity: 'base' }
          );
        }

        return direction === 'asc'
          ? comparison
          : -comparison;
      });
    }

    // Step 3: Pagination
    const safePageSize =
      Number.isFinite(pageSize) && pageSize > 0
        ? Math.floor(pageSize)
        : 10;

    const totalItems = result.length;
    const totalPages = Math.ceil(totalItems / safePageSize);

    const currentPage =
      totalPages === 0
        ? 1
        : Math.min(
            Math.max(1, Math.floor(page) || 1),
            totalPages
          );

    const startIndex = (currentPage - 1) * safePageSize;

    const items = result.slice(
      startIndex,
      startIndex + safePageSize
    );

    return {
      items,
      totalItems,
      totalPages,
      currentPage,
      pageSize: safePageSize,
    };
  }
}
