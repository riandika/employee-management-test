import { Component, inject, signal } from '@angular/core';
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
  protected readonly showPassword = signal(false);

  protected loginForm = this.fb.nonNullable.group({
    username: ['admin01', [Validators.required]],
    password: ['admin@2026', [Validators.required]],
  });

  protected submitLogin(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
  }

  protected onForgotPassword(): void {
    toast.info('Reset Kata Sandi', {
      description: 'Silakan hubungi Admin Departemen atau Admin IT untuk reset password akun Anda.',
    });
  }
}
