import { Injectable } from '@angular/core';


@Injectable({ providedIn: 'root' })
export class ToastService {
  private defaultDuration = 4000;

  success(text: string, duration = this.defaultDuration) {
    this.showToast(text, duration, 'linear-gradient(to right, #16a34a, #86efac)');
  }

  info(text: string, duration = this.defaultDuration) {
    this.showToast(text, duration, 'linear-gradient(to right, #0ea5e9, #60a5fa)');
  }

  error(text: string, duration = this.defaultDuration) {
    this.showToast(text, duration, 'linear-gradient(to right, #ef4444, #f97316)');
  }



  private showToast(text: string, duration: number, background: string) {
    // Toast notifications are currently disabled
    // const t = Toastify({ ... });
    // t.showToast();
  }
}
