import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

/**
 * Angular 18 Functional Route Guard
 * Enforces the 92-Feature Role Privilege Matrix across all 11 Primary Modules and 40 Admin Screens.
 * Admin / Super Admin roles always have 100% access to all routes.
 */
export const rolePrivilegeGuard: CanActivateFn = (route) => {
  const router = inject(Router);
  const requiredFeature = route.data?.['featureKey'] as string | undefined;
  const activeRoleJson = localStorage.getItem('FIELDPLUS_ACTIVE_ROLE');

  if (!requiredFeature || !activeRoleJson) {
    return true;
  }

  try {
    const role = JSON.parse(activeRoleJson);
    if (role.isSuperAdmin) {
      return true;
    }
    const perm = role.featurePermissions?.[requiredFeature];
    if (perm && perm.view === false) {
      return router.createUrlTree(['/home']);
    }
    return true;
  } catch {
    return true;
  }
};
