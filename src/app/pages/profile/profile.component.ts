import { Component, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService, AuthUser } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  activeTab: 'profile' | 'membership' | 'password' = 'profile';

  profileData: Partial<AuthUser> = {};
  passwordData = {
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  constructor(
    public auth: AuthService,
    private router: Router,
    private toast: ToastService
  ) {
    // React to user changes to update form data
    effect(() => {
      const user = this.auth.currentUser();
      if (user) {
        this.profileData = { ...user };
      }
    });
  }

  ngOnInit() {
    // If not logged in, redirect to login
    if (!this.auth.currentUser()) {
      this.router.navigate(['/login']);
    } else {
      this.profileData = { ...this.auth.currentUser()! };
    }
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/home']);
  }

  saveProfile() {
    this.auth.updateProfile(this.profileData).subscribe({
      next: () => {
        this.toast.success('Profile updated successfully');
      },
      error: (err) => {
        console.error(err);
        this.toast.error('Failed to update profile');
      }
    });
  }

  changePassword() {
    if (this.passwordData.newPassword !== this.passwordData.confirmPassword) {
      this.toast.error('New passwords do not match');
      return;
    }

    this.auth.changePassword(this.passwordData.oldPassword, this.passwordData.newPassword).subscribe({
      next: () => {
        this.toast.success('Password changed successfully');
        this.passwordData = { oldPassword: '', newPassword: '', confirmPassword: '' };
      },
      error: (err) => {
        console.error(err);
        this.toast.error(err.error?.error || 'Failed to change password');
      }
    });
  }

  async downloadReceipt() {
    const data = document.getElementById('receipt-template');
    if (!data) {
      this.toast.error('Receipt template not found');
      return;
    }

    try {
      const { default: html2canvas } = await import('html2canvas');
      const { jsPDF } = await import('jspdf');

      html2canvas(data, { scale: 3, useCORS: true }).then(canvas => {
        const imgWidth = 210;
        const pageHeight = 297;
        const imgHeight = canvas.height * imgWidth / canvas.width;

        const pdf = new jsPDF('p', 'mm', 'a4');
        const position = 0;

        pdf.addImage(canvas.toDataURL('image/png', 1.0), 'PNG', 0, position, imgWidth, imgHeight);
        pdf.save(`FitSoul_Receipt_${this.auth.currentUser()?.membership?.transactionId || 'Invoice'}.pdf`);
        this.toast.success('Receipt downloaded successfully');
      });
    } catch (error) {
      console.error('Error generating receipt:', error);
      this.toast.error('Failed to generate receipt');
    }
  }
}
