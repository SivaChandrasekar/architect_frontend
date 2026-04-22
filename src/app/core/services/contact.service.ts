import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ContactService {
  private _isOpen = signal(false);
  
  // Public read-only signal
  isOpen = this._isOpen.asReadonly();

  open() {
    this._isOpen.set(true);
    // Prevent scrolling when modal is open
    document.body.style.overflow = 'hidden';
  }

  close() {
    this._isOpen.set(false);
    document.body.style.overflow = 'auto';
  }
}
