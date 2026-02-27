import { Injectable } from '@angular/core';


@Injectable({ providedIn: 'root' })
export class ConfirmService {
  confirm(message: string, okText = 'OK', cancelText = 'Cancel'): Promise<boolean> {
    return new Promise((resolve) => {
      // Use native confirm since Toastify is removed
      const result = window.confirm(message);
      resolve(result);
    });
  }
}
