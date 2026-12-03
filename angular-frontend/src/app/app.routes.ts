import { Routes } from '@angular/router';
import { rolePrivilegeGuard } from './core/guards/role-privilege.guard';
import { WorkOrderSuiteComponent } from './features/work-orders/work-order-suite.component';
import { RolesPrivilegesMatrixComponent } from './features/roles-privileges/roles-privileges-matrix.component';

/**
 * Angular 18 Enterprise Routes covering all 11 Primary Side-Menu Modules & 92 Video Features
 */
export const APP_ROUTES: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  {
    path: 'home',
    component: WorkOrderSuiteComponent,
    canActivate: [rolePrivilegeGuard],
    data: { moduleKey: 'HOME', featureKey: 'HOME__Home' }
  },
  {
    path: 'customer/:subMenu',
    component: WorkOrderSuiteComponent,
    canActivate: [rolePrivilegeGuard],
    data: { moduleKey: 'CUSTOMER' }
  },
  {
    path: 'quote/:subMenu',
    component: WorkOrderSuiteComponent,
    canActivate: [rolePrivilegeGuard],
    data: { moduleKey: 'QUOTE' }
  },
  {
    path: 'work-order/:subMenu',
    component: WorkOrderSuiteComponent,
    canActivate: [rolePrivilegeGuard],
    data: { moduleKey: 'WORK_ORDER' }
  },
  {
    path: 'pm/:subMenu',
    component: WorkOrderSuiteComponent,
    canActivate: [rolePrivilegeGuard],
    data: { moduleKey: 'PM' }
  },
  {
    path: 'dispatch/:subMenu',
    component: WorkOrderSuiteComponent,
    canActivate: [rolePrivilegeGuard],
    data: { moduleKey: 'DISPATCH' }
  },
  {
    path: 'technician/:subMenu',
    component: WorkOrderSuiteComponent,
    canActivate: [rolePrivilegeGuard],
    data: { moduleKey: 'TECHNICIAN' }
  },
  {
    path: 'live-map/:subMenu',
    component: WorkOrderSuiteComponent,
    canActivate: [rolePrivilegeGuard],
    data: { moduleKey: 'LIVE_MAP' }
  },
  {
    path: 'inventory/:subMenu',
    component: WorkOrderSuiteComponent,
    canActivate: [rolePrivilegeGuard],
    data: { moduleKey: 'INVENTORY' }
  },
  {
    path: 'project/:subMenu',
    component: WorkOrderSuiteComponent,
    canActivate: [rolePrivilegeGuard],
    data: { moduleKey: 'PROJECT' }
  },
  {
    path: 'administration/users-technicians/role-privileges',
    component: RolesPrivilegesMatrixComponent,
    canActivate: [rolePrivilegeGuard],
    data: { moduleKey: 'ADMINISTRATION', featureKey: 'ADMIN__Role_Privileges' }
  },
  {
    path: 'administration/:subGroup/:screenName',
    component: WorkOrderSuiteComponent,
    canActivate: [rolePrivilegeGuard],
    data: { moduleKey: 'ADMINISTRATION' }
  }
];
