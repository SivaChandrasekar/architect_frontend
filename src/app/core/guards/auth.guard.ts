import { inject } from '@angular/core';
import { Router } from '@angular/router';

export const authGuard = () => {
  const router = inject(Router);
  const token = localStorage.getItem('token');

  if (token) {
    // Optional: Add logic here to decode JWT and check expiration
    // For now, we trust the backend to reject expired tokens via Interceptor
    return true;
  }

  // Redirect to login if no token
  router.navigate(['/login']);
  return false;
};
