// src/app/guards/auth.guard.ts
import { CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
// import { MsalService } from '@azure/msal-angular';
import { Router } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  // const msalService = inject(MsalService);
  const router = inject(Router);

  // Wait for MSAL to finish redirect handling and initialize
  // return msalService.instance
  //   .initialize()
  //   .then(() => {
  //     const account = msalService.instance.getActiveAccount();
  //     if (!account) {
  //       // Redirect to login page if User is not authenticated
  //       router.navigate(['/auth/login']);
  //       return false;
  //     }

  //     const userRole = localStorage.getItem('role');

  //     if (!userRole) {
  //       // Redirect to login page if User is Authenticated but no role set
  //       router.navigate(['/auth/login']); // or any role-setup page
  //       return false;
  //     }

  //     const allAccounts = msalService.instance.getAllAccounts();
  //     if (allAccounts.length > 0) {
  //       msalService.instance.setActiveAccount(allAccounts[0]);
  //       return true;
  //     }

  //     // Redirect to login page if not authenticated
  //     return true;
  //   })
  //   .catch((err) => {
  //     console.error('Error during MSAL init in guard:', err);
  //     router.navigate(['/auth/login']);
  //     return false;
  //   });

  const username = localStorage.getItem('username') ?? ''
  const role = localStorage.getItem('role') ?? ''

  if (!username || !role) {
    // if username or role does not exist, sign out user
    router.navigate(['/auth/login']);
    return false
  }

  return true
};
