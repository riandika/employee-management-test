import { Service, signal } from '@angular/core';

import { AuthUser } from '../models/employee.models';

const DEFAULT_ADMIN_USER: AuthUser = {
  fullName: 'Riandika Pratama',
  username: 'riandika.pratama',
  password: 'admin@2026',
  role: 'ROLE_ADMIN',
  roleLabel: 'Admin Departemen',
};

@Service()
export class AuthService {
  private readonly storageKey = 'employee_auth_session';

  readonly currentUser = signal<AuthUser | null>(this.loadInitialUser());

  private loadInitialUser(): AuthUser | null {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw === 'logged_out' || raw === null) {
        return null;
      }
      if (raw) {
        return JSON.parse(raw) as AuthUser;
      }
    } catch {
      return null;
    }

    return null;
  }

  login(username: string, password: string): AuthUser | null {
    if (username !== DEFAULT_ADMIN_USER.username || password !== DEFAULT_ADMIN_USER.password) {
      return null;
    }

    const user: AuthUser = {
      fullName: DEFAULT_ADMIN_USER.fullName,
      username: DEFAULT_ADMIN_USER.username,
      role: DEFAULT_ADMIN_USER.role,
      roleLabel: DEFAULT_ADMIN_USER.roleLabel,
    };

    this.currentUser.set(user);

    try {
      localStorage.setItem(this.storageKey, JSON.stringify(user));
    } catch {
      // Ignore storage errors
      return null;
    }

    return user;
  }

  logout(): void {
    this.currentUser.set(null);
    
    try {
      localStorage.setItem(this.storageKey, 'logged_out');
    } catch {
      // Ignore storage errors
    }
  }

  isAuthenticated(): boolean {
    return this.currentUser() !== null;
  }
}
