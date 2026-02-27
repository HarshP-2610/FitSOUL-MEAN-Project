import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payment.html',
  styleUrl: './payment.css',
})
export class PaymentComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);

  planName = '';
  planId = '';
  planPrice = '';
  numericPrice = 0;
  selectedMethod: 'UPI' | 'Cards' | 'NetBanking' | 'Wallet' = 'UPI';
  qrCodeUrl = ``;
  upiId = '';

  // Timer
  timeLeft = '15:00';
  private timerInterval: any;

  // User details for display
  userPhone = '+91 98765 43210'; // Fallback
  userEmail = 'user@example.com';

  // Card Details
  cardNumber = '';
  cardName = '';
  cardExpiry = '';
  cardCvv = '';

  // Wallet
  walletNumber = '';

  // Net Banking
  selectedBank = '';
  showSuccessPopup = false;

  isProcessing = false;

  ngOnInit() {
    const user = this.auth.currentUser();
    if (user) {
      if (user.mobileNo) this.userPhone = user.mobileNo;
      this.userEmail = user.email;
    }

    this.route.queryParams.subscribe(params => {
      this.planId = params['planId'] || '';
      this.planName = params['plan'] || 'Pro Monthly';
      this.planPrice = params['price'] || '₹2500';

      this.numericPrice = parseFloat(this.planPrice.replace(/[^0-9.]/g, '')) || 2500;
      this.qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=fitsoul@upi&pn=FitSoul&am=${this.numericPrice}&cu=INR`;

      if (!user) {
        this.toast.info('Please login to purchase a plan');
        this.router.navigate(['/login'], {
          queryParams: {
            returnUrl: '/payment',
            plan: this.planName,
            price: this.planPrice
          }
        });
      } else {
        // Only start timer if user is present and we stay on this page
        this.startTimer();
      }
    });
  }

  ngOnDestroy() {
    if (this.timerInterval) clearInterval(this.timerInterval);
  }

  startTimer() {
    const TIMER_KEY = 'payment_timer_expiry';
    const DURATION_MS = 15 * 60 * 1000; // 15 minutes

    let expiryStr = localStorage.getItem(TIMER_KEY);
    const now = Date.now();

    if (!expiryStr || parseInt(expiryStr, 10) < now) {
      expiryStr = (now + DURATION_MS).toString();
      localStorage.setItem(TIMER_KEY, expiryStr);
    }

    const expiryTime = parseInt(expiryStr, 10);

    // Update frequently for continuous feel
    this.timerInterval = setInterval(() => {
      const currentTime = Date.now();
      let diffMs = expiryTime - currentTime;

      if (diffMs < 0) {
        clearInterval(this.timerInterval);
        this.timeLeft = 'Expired';
        localStorage.removeItem(TIMER_KEY);
      } else {
        const minutes = Math.floor(diffMs / 60000);
        const seconds = Math.floor((diffMs % 60000) / 1000);
        const milliseconds = Math.floor((diffMs % 1000) / 10); // 2 digits

        this.timeLeft = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}:${milliseconds < 10 ? '0' : ''}${milliseconds}`;
      }
      this.cdr.markForCheck();
    }, 45); // ~20fps updates
  }

  selectMethod(method: 'UPI' | 'Cards' | 'NetBanking' | 'Wallet') {
    this.selectedMethod = method;
  }

  processPayment(e?: Event) {
    if (e) e.preventDefault();
    if (this.isProcessing) return;

    if (this.selectedMethod === 'Cards') {
      if (!this.cardNumber || !this.cardExpiry || !this.cardCvv || !this.cardName) {
        this.toast.error('Please complete all card details.');
        return;
      }
    } else if (this.selectedMethod === 'NetBanking' && !this.selectedBank) {
      this.toast.error('Please select a bank.');
      return;
    } else if (this.selectedMethod === 'Wallet' && !this.walletNumber) {
      this.toast.error('Please enter wallet number.');
      return;
    }

    this.isProcessing = true;

    // Simulate API call
    setTimeout(() => {
      // Call Service to update backend/storage
      this.auth.updateMembership(this.planName, this.planPrice, this.selectedMethod, this.planId).subscribe({
        next: () => {
          this.isProcessing = false;
          localStorage.removeItem('payment_timer_expiry'); // Clear timer on success
          this.showSuccessPopup = true;
        },
        error: (err) => {
          this.isProcessing = false;
          this.toast.error('Payment failed. Please try again.');
          console.error(err);
        }
      });
    }, 2500);
  }

  closePopup() {
    this.router.navigate(['/profile']);
  }
}
