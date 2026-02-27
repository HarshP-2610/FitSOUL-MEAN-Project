import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
  styles: [`
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.8);
      backdrop-filter: blur(8px);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      animation: fadeIn 0.2s ease-out;
    }

    .modal-content {
      background: #1e293b;
      width: 100%;
      max-width: 400px;
      padding: 2rem;
      border-radius: 16px;
      position: relative;
      border: 1px solid rgba(255, 255, 255, 0.1);
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3);
      animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .modal-close {
      position: absolute;
      top: 1rem;
      right: 1rem;
      background: transparent;
      border: none;
      color: #94a3b8;
      font-size: 1.5rem;
      cursor: pointer;
      line-height: 1;
    }
    
    .modal-close:hover { color: #fff; }

    .modal-title {
      font-size: 1.5rem;
      font-weight: 700;
      color: #fff;
      margin-bottom: 0.5rem;
      text-align: center;
    }

    .modal-subtitle {
      color: #94a3b8;
      text-align: center;
      margin-bottom: 1.5rem;
      font-size: 0.9rem;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes slideUp {
      from { opacity: 0; transform: translateY(20px) scale(0.95); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  isSubmitting = signal(false);
  showPassword = signal(false);
  rememberMe = false;

  serverError = '';

  private readonly toast = inject(ToastService);

  constructor(private router: Router, private auth: AuthService) { }

  onSubmit() {
    if (this.isFormValid()) {
      this.isSubmitting.set(true);
      this.serverError = '';

      this.auth.login(this.email, this.password).subscribe({
        next: (user) => {
          if ((user as any).role === 'admin') {
            this.toast.success('Admin login successful! Redirecting to admin panel...');
            this.router.navigate(['/admin']);
          } else {
            this.toast.success('Login successful! Redirecting to home...');
            this.router.navigate(['/home']);
          }
          this.isSubmitting.set(false);
        },

        error: (err) => {
          console.error('Login failed', err);
          const msg = err?.error?.error || 'Login failed, please try again.';
          if (err?.status === 404) {
            this.serverError = 'User not found. Please register first.';
          } else if (err?.status === 401) {
            this.serverError = 'Incorrect password. Please try again.';
          } else {
            this.serverError = msg;
          }
          this.isSubmitting.set(false);
        }
      });
    }
  }

  isFormValid(): boolean {
    return !!(this.email && this.password && this.isValidEmail(this.email));
  }

  togglePasswordVisibility() {
    this.showPassword.update(value => !value);
  }

  onSocialLogin(provider: 'google' | 'microsoft') {
    console.log(`Login with ${provider}`);
    this.toast.info(`${provider.charAt(0).toUpperCase() + provider.slice(1)} login would be implemented here`);
  }

  navigateToRegister() {
    this.router.navigate(['/register']).then(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  navigateToForgotPassword() {
    this.showForgotModal = true;
    this.forgotEmail = this.email || '';
    this.forgotOldPass = '';
    this.forgotNewPass = '';
    this.forgotConfirmPass = '';
    this.forgotError = '';
  }

  // Forgot Password (Old Password Flow) State
  showForgotModal = false;
  forgotEmail = '';
  forgotOldPass = '';
  forgotNewPass = '';
  forgotConfirmPass = '';
  isForgotSubmitting = false;
  forgotError = '';

  closeForgotModal() {
    this.showForgotModal = false;
  }

  onForgotSubmit() {
    if (!this.forgotEmail || !this.forgotOldPass || !this.forgotNewPass || !this.forgotConfirmPass) {
      this.forgotError = 'Please fill in all fields';
      return;
    }

    if (this.forgotNewPass !== this.forgotConfirmPass) {
      this.forgotError = 'New passwords do not match';
      return;
    }

    if (this.forgotNewPass.length < 6) {
      this.forgotError = 'New password must be at least 6 characters';
      return;
    }

    this.isForgotSubmitting = true;
    this.forgotError = '';

    this.auth.verifyAndChangePassword(this.forgotEmail, this.forgotOldPass, this.forgotNewPass).subscribe({
      next: (res) => {
        this.isForgotSubmitting = false;
        if (res.success) {
          this.toast.success('Password updated successfully! You can now login.');
          this.closeForgotModal();
          this.email = this.forgotEmail;
          this.password = '';
        } else {
          this.forgotError = res.error || 'Failed to update password';
        }
      },
      error: (err) => {
        this.isForgotSubmitting = false;
        console.error('Password reset failed', err);
        if (err.status === 404) {
          this.forgotError = 'User not found';
        } else if (err.status === 401) {
          this.forgotError = 'Incorrect old password';
        } else {
          this.forgotError = err.error?.error || 'Failed to update password';
        }
      }
    });
  }

  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}