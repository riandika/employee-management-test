export interface AuthUser {
  fullName: string;
  username: string;
  password?: string;
  role: string;
  roleLabel: string;
}
export interface Employee {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  birthDate: string;
  basicSalary: number;
  status: string;
  group: string;
  description: string;
}

export type NewEmployee = Omit<Employee, 'id'>;

export type EmployeeSortField =
  | 'username'
  | 'firstName'
  | 'lastName'
  | 'email'
  | 'birthDate'
  | 'basicSalary'
  | 'status'
  | 'group'
  | 'description';

export type SortDirection = 'asc' | 'desc';

export interface EmployeeFilters {
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  status?: string;
  group?: string;
}

export interface EmployeeListParams {
  filters?: EmployeeFilters;
  page?: number;
  pageSize?: number;
  sortBy?: EmployeeSortField | null;
  sortDirection?: SortDirection | null;
}

export interface EmployeePage {
  items: Employee[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}