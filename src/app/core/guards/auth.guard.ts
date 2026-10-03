import { inject } from '@angular/core';
import { Router } from '@angular/router';

/**
 * Prevents unauthenticated users from accessing protected routes
 */
export const authGuard = () => {
  const router = inject(Router);
  const token = sessionStorage.getItem('token');

  if (token) {
    return true;
  }

  router.navigate(['/login']);
  return false;
};

/**
 * Prevents authenticated users from accessing guest routes (like Login)
 */
export const guestGuard = () => {
  const router = inject(Router);
  const token = sessionStorage.getItem('token');

  if (!token) {
    return true;
  }

  router.navigate(['/dashboard']);
  return false;
};
