import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { Router } from '@angular/router';

export const pageGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const allowedRoles = route.data['roles'] as string[];
  const userRole = localStorage.getItem('role');

  if(userRole != null && !allowedRoles.includes(userRole)){
    router.navigate(['/no-access']); // or any role-setup page
    return false;
  }
  return true;
};
