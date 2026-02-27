import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  private readonly toast = inject(ToastService);
  name = '';
  mobileNo = '';
  gender = '';
  dob = '';
  address = '';
  email = '';
  password = '';
  confirmPassword = '';
  isSubmitting = signal(false);
  showPassword = signal(false);
  showConfirmPassword = signal(false);
  acceptTerms = false;

  serverError = '';

  constructor(private router: Router, private http: HttpClient) { }

  onSubmit() {
    if (this.isFormValid()) {
      // Client-side block for admin email to provide immediate feedback
      const ADMIN_EMAIL = 'gym@gmail.com';
      if (this.email && this.email.toLowerCase() === ADMIN_EMAIL) {
        this.serverError = 'Registration with admin email is not allowed.';
        return;
      }

      this.isSubmitting.set(true);
      this.serverError = '';

      const payload = {
        name: this.name,
        mobileNo: this.mobileNo.replace(/\D/g, ''),
        gender: this.gender,
        dob: this.dob,
        address: this.address,
        email: this.email,
        password: this.password
      };

      this.http.post('/api/register', payload).subscribe({
        next: () => {
          this.toast.success('Registration successful! Redirecting to login...');
          this.router.navigate(['/login']);
          this.isSubmitting.set(false);
        },

        error: (err) => {
          console.error('Registration failed', err);
          this.serverError = err?.error?.error || 'Registration failed, please try again.';
          this.isSubmitting.set(false);
        }
      });
    }
  }

  isFormValid(): boolean {
    return !!(
      this.name &&
      this.mobileNo &&
      this.mobileNo.length >= 10 &&
      this.gender &&
      this.dob &&
      this.address &&
      this.email &&
      this.isValidEmail(this.email) &&
      this.password &&
      this.password.length >= 6 &&
      this.password === this.confirmPassword &&
      this.acceptTerms
    );
  }

  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  isValidMobile(mobile: string): boolean {
    const mobileRegex = /^[0-9]{10,15}$/;
    return mobileRegex.test(mobile.replace(/\D/g, ''));
  }

  togglePasswordVisibility() {
    this.showPassword.update(value => !value);
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword.update(value => !value);
  }

  onSocialRegister(provider: 'google' | 'microsoft') {
    console.log(`Register with ${provider}`);
    // In a real app, you would implement OAuth flow here
    this.toast.info(`${provider.charAt(0).toUpperCase() + provider.slice(1)} registration would be implemented here`);
  }

  navigateToLogin() {
    this.router.navigate(['/login']).then(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  getMaxDate(): string {
    const today = new Date();
    const maxDate = new Date(today.getFullYear() - 13, today.getMonth(), today.getDate());
    return maxDate.toISOString().split('T')[0];
  }

  getMinDate(): string {
    const today = new Date();
    const minDate = new Date(today.getFullYear() - 100, today.getMonth(), today.getDate());
    return minDate.toISOString().split('T')[0];
  }
}