import { Injectable, signal, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { ToastService } from './toast.service';

export interface AuthUser {
  name: string;
  email: string;
  role?: 'admin' | 'user' | string;
  mobileNo?: string;
  gender?: string;
  dob?: string;
  address?: string;
  membership?: {
    planId?: any;
    planName?: string;
    startDate?: Date | string;
    endDate?: Date | string;
    status?: 'active' | 'inactive' | 'cancelled' | string;
    price?: string;
    transactionId?: string;
    paymentMethod?: string;
    purchaseDate?: string;
  };
  createdAt?: Date | string;
  _id?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  currentUser = signal<AuthUser | null>(null);

  constructor(
    private http: HttpClient,
    private toast: ToastService,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    if (isPlatformBrowser(this.platformId)) {
      this.loadFromStorage();
    }
  }

  login(email: string, password: string): Observable<AuthUser> {
    return this.http.post<any>('/api/login', { email, password }).pipe(
      tap((res) => {
        const user: AuthUser = {
          name: res.name,
          email: res.email,
          role: res.role,
          mobileNo: res.mobileNo,
          gender: res.gender,
          dob: res.dob,
          address: res.address,
          membership: res.membership,
          createdAt: res.createdAt,
          _id: res._id
        };
        this.currentUser.set(user);
        if (isPlatformBrowser(this.platformId)) {
          try {
            localStorage.setItem('currentUser', JSON.stringify(user));

            // Sync with Mock Database on Login
            const MOCK_DB_KEY = 'mock_db_users';
            let users: AuthUser[] = JSON.parse(localStorage.getItem(MOCK_DB_KEY) || '[]');
            const index = users.findIndex(u => u.email === user.email);
            if (index !== -1) {
              // Update existing mock user with latest login info if needed, 
              // but preserve their membership if the login response doesn't have it (though it should)
              users[index] = { ...users[index], ...user };
            } else {
              users.push(user);
            }
            localStorage.setItem(MOCK_DB_KEY, JSON.stringify(users));

          } catch (e) {
            // ignore storage errors
          }
        }
      }),
    );
  }

  logout() {
    this.currentUser.set(null);
    if (isPlatformBrowser(this.platformId)) {
      try {
        localStorage.removeItem('currentUser');
      } catch (e) { }
    }

    // Show a toast notification when the user logs out, anchored to the site title
    try {
      this.toast.info('You have been logged out.');
    } catch (e) {
      // ignore toast errors in non-browser environments
      try {
        // fallback to global toast if selector fails
        this.toast.info('You have been logged out.');
      } catch (e) { }
    }
  }

  private loadFromStorage() {
    try {
      const json = localStorage.getItem('currentUser');
      if (json) {
        this.currentUser.set(JSON.parse(json));
      }
    } catch (e) {
      this.currentUser.set(null);
    }
  }

  updateProfile(data: Partial<AuthUser>): Observable<AuthUser> {
    const current = this.currentUser();
    if (!current) throw new Error('Not logged in');

    return this.http.put<AuthUser>('/api/profile', { ...data, email: current.email }).pipe(
      tap((user) => {
        this.currentUser.set(user);
        if (isPlatformBrowser(this.platformId)) {
          try {
            localStorage.setItem('currentUser', JSON.stringify(user));
          } catch (e) { }
        }
      })
    );
  }

  changePassword(oldPassword: string, newPassword: string): Observable<any> {
    const current = this.currentUser();
    if (!current) throw new Error('Not logged in');

    return this.http.post('/api/change-password', { email: current.email, oldPassword, newPassword });
  }

  updateMembership(planName: string, price: string, paymentMethod: string, planId?: string): Observable<any> {
    const current = this.currentUser();
    if (!current) throw new Error('Not logged in');

    return this.http.post<AuthUser>('/api/purchase', { planName, price, paymentMethod, planId, email: current.email }).pipe(
      tap((updatedUser) => {
        this.currentUser.set(updatedUser);
        if (isPlatformBrowser(this.platformId)) {
          try {
            localStorage.setItem('currentUser', JSON.stringify(updatedUser));

            // Mock Database Update for Admin Panel sync
            const MOCK_DB_KEY = 'mock_db_users';
            let users: AuthUser[] = JSON.parse(localStorage.getItem(MOCK_DB_KEY) || '[]');

            const index = users.findIndex(u => u.email === current.email);
            if (index !== -1) {
              users[index] = updatedUser;
            } else {
              users.push(updatedUser);
            }

            localStorage.setItem(MOCK_DB_KEY, JSON.stringify(users));
          } catch (e) {
            console.error('Failed to update storage', e);
          }
        }
      })
    );
  }

  verifyAndChangePassword(email: string, oldPassword: string, newPassword: string): Observable<any> {
    return this.http.post('/api/change-password', { email, oldPassword, newPassword });
  }
}
