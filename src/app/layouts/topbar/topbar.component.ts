import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { AvatarInitialsComponent } from '../../shared/components/avatar-initials/avatar-initials.component';
import { AuthService } from '../../core/services/auth.service';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLogOut, lucideMoreVertical } from '@ng-icons/lucide';
import { HlmPopoverImports } from '@spartan-ng/helm/popover';
import { HlmButtonImports } from '@spartan-ng/helm/button';

@Component({
  imports: [RouterLink, AvatarInitialsComponent, NgIcon, HlmPopoverImports, HlmButtonImports],
  providers: [
    provideIcons({
      lucideMoreVertical: lucideMoreVertical,
      lucideLogOut: lucideLogOut,
    }), 
  ],
  selector: 'app-topbar',
  templateUrl: './topbar.component.html',
})
export class TopbarComponent {
  protected readonly auth = inject(AuthService);
  protected readonly router = inject(Router);

  protected logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}
