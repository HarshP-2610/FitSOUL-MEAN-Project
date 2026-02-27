import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class AdminGuard implements CanActivate {
  constructor(
    private auth: AuthService,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) { }

  canActivate() {
    const user = this.auth.currentUser();
    if (user && (user.role === 'admin' || (user.email || '').toLowerCase() === 'gym@gmail.com')) {
      return true;
    }
    // On the server, we might not have auth state. Allow optimistic rendering or just block?
    // If we block (return false), it might redirect.
    // If we return true, it renders the admin shell.
    // Let's return true on server to let client hydrate.
    if (!isPlatformBrowser(this.platformId)) {
      return true;
    }

    this.router.navigate(['/login']);
    return false;
  }
}
