import { Injectable } from '@angular/core';


@Injectable({ providedIn: 'root' })
export class PromptService {
  prompt(message: string, defaultValue = ''): Promise<string | null> {
    return new Promise((resolve) => {
      // Use native prompt since Toastify is removed
      const result = window.prompt(message, defaultValue);
      resolve(result);
    });
  }
}
