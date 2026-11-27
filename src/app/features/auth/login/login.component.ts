import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { HlmLabel } from '@spartan-ng/helm/label';
import { HlmInput } from '@spartan-ng/helm/input';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCheck,
  lucideEye,
  lucideEyeOff,
  lucideFileText,
  lucideNetwork,
  lucideUser,
} from '@ng-icons/lucide';
import { toast } from '@spartan-ng/brain/sonner';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  imports: [ReactiveFormsModule, HlmLabel, HlmInput, NgIcon],
  providers: [
    provideIcons({
      lucideEye,
      lucideEyeOff,
      lucideUser,
      lucideCheck,
      lucideFileText,
      lucideNetwork,
    }),
  ],
  selector: 'app-login',
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  
  protected readonly showPassword = signal(false);

  protected loginForm = this.fb.nonNullable.group({
    username: ['riandika.pratama', [Validators.required]],
    password: ['admin@2026', [Validators.required]],
  });

  protected submitLogin(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { username, password } = this.loginForm.getRawValue();
    const user = this.auth.login(username, password);

    if (!user) {
      toast.error('Login Gagal', {
        description: 'Username atau password salah.',
      });
      return;
    }

    toast.success('Login Berhasil', {
      description: `Selamat datang, ${user.fullName}!`,
    });    
    this.router.navigate(['/employees']);
  }

  protected onForgotPassword(): void {
    toast.info('Reset Kata Sandi', {
      description: 'Silakan hubungi Admin Departemen atau Admin IT untuk reset password akun Anda.',
    });
  }
}
