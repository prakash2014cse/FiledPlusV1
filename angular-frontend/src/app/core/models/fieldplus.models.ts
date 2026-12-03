export type PrimaryModuleKey =
  | 'HOME'
  | 'CUSTOMER'
  | 'QUOTE'
  | 'WORK_ORDER'
  | 'PM'
  | 'DISPATCH'
  | 'TECHNICIAN'
  | 'LIVE_MAP'
  | 'INVENTORY'
  | 'PROJECT'
  | 'FSM_ASSIST'
  | 'ADMINISTRATION';

export interface FeaturePermission {
  featureKey: string;
  featureName: string;
  moduleKey: PrimaryModuleKey;
  subGroup?: string;
  view: boolean;
  add: boolean;
  edit: boolean;
  update: boolean;
  delete: boolean;
  exportApprove: boolean;
}

export interface RoleDefinition {
  id: string;
  code: string;
  name: string;
  description: string;
  isSystem: boolean;
  isSuperAdmin: boolean;
  featurePermissions: Record<string, FeaturePermission>;
}

export interface WorkOrderTaskDto {
  taskNumber: number;
  jobNumber: string;
  workType: string;
  workRequest: string;
  durationDays: number;
  durationHours: number;
  durationMins: number;
  qty: number;
  preferredDate: string;
  preferredSlot: string;
}

export interface WorkOrderPricingDto {
  id: string;
  description: string;
  chargeTo: 'Customer & Technician' | 'Customer Only' | 'Warranty';
  taskNumber: number;
  warranty: 'Yes' | 'No';
  unit: 'Each' | 'Hour' | 'Lot';
  qty: number;
  unitPrice: number;
  discount: number;
  subTotal: number;
}

export interface WorkOrderVendorCostDto {
  id: string;
  description: string;
  unit: 'Each' | 'Hour' | 'Lot';
  qty: number;
  vendorCost: number;
  adjustment: number;
  remarks: string;
  vendorCostAfterAdjustment: number;
}

export interface WorkOrderDto {
  id: number;
  tenantId: number;
  orderNumber: string;
  jobNumber: string;
  customerName: string;
  customerId: number;
  siteId: number;
  category: string;
  workType: string;
  workRequest: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: string;
  authorizationStatus?: 'PENDING' | 'AUTHORIZED' | 'DECLINED';
  region: string;
  zone: string;
  preferredDate: string;
  preferredSlot: string;
  autoSchedule: boolean;
  tasks: WorkOrderJobTaskDto[];
  pricingItems: WorkOrderPricingDto[];
  vendorCostItems: WorkOrderVendorCostDto[];
}

export type WorkOrderJobTaskDto = WorkOrderTaskDto;
