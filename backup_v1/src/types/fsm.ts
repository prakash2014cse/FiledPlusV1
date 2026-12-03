export type TenantId = number;

export type ScreenKey =
  | 'COMMAND_CENTER'
  | 'DISPATCH_BOARD'
  | 'WORK_ORDERS'
  | 'TECHNICIAN_MOBILE'
  | 'WORKFORCE_TECHS'
  | 'CUSTOMERS_SITES'
  | 'TENANT_COMPANIES'
  | 'ROLES_PRIVILEGES'
  | 'ARCHITECTURE_RLS';

export interface ScreenPermission {
  screenKey: ScreenKey;
  screenName: string;
  description: string;
  view: boolean;
  add: boolean;
  edit: boolean;
  update: boolean;
  delete: boolean;
}

export interface RoleDefinition {
  id: string;
  code: string;
  name: string;
  description: string;
  isSystem: boolean;
  isSuperAdmin: boolean;
  permissions: Record<ScreenKey, ScreenPermission>;
  createdAt: string;
}

export type WorkOrderStatus =
  | 'NEW'
  | 'SCHEDULED'
  | 'DISPATCHED'
  | 'ACCEPTED'
  | 'EN_ROUTE'
  | 'ON_SITE'
  | 'IN_PROGRESS'
  | 'ON_HOLD'
  | 'RESOLVED'
  | 'VERIFIED'
  | 'CLOSED'
  | 'CANCELLED';

export type PriorityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface Tenant {
  id: TenantId;
  code: string;
  name: string;
  industry: string;
  plan: 'ENTERPRISE' | 'PRO' | 'STARTER';
  maxTechnicians: number;
  primaryColor: string;
  contactEmail: string;
  city: string;
  status: 'ACTIVE' | 'SUSPENDED';
  createdAt: string;
}

export interface User {
  id: number;
  tenantId: TenantId;
  name: string;
  email: string;
  phone: string;
  roleId: string; // Links to RoleDefinition.id ('ROLE_SUPER_ADMIN', 'ROLE_STORE_ADMIN', 'ROLE_TECHNICIAN', etc.)
  roleName: string;
  technicianId?: number; // If user is a field technician, links to Technician.id
  status: 'ACTIVE' | 'INACTIVE';
  avatarColor?: string;
}

export interface Customer {
  id: number;
  tenantId: TenantId;
  code: string;
  companyName: string;
  contactName: string;
  phone: string;
  email: string;
}

export interface Site {
  id: number;
  tenantId: TenantId;
  customerId: number;
  code: string;
  siteName: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  accessNotes: string;
}

export interface Technician {
  id: number;
  tenantId: TenantId;
  userId?: number;
  code: string;
  displayName: string;
  email: string;
  phone: string;
  territory: string;
  status: 'AVAILABLE' | 'EN_ROUTE' | 'ON_SITE' | 'OFF_DUTY';
  skills: string[];
  lastKnownLat: number;
  lastKnownLng: number;
  lastLocationTime: string;
  ratingAverage: number;
  completedJobsCount: number;
  currentWorkloadHours: number;
  maxDailyHours: number;
  hourlyRate: number;
  vehicleInfo: string;
}

export interface Assignment {
  id: number;
  tenantId: TenantId;
  workOrderId: number;
  technicianId: number;
  startHour: number; // e.g. 9 for 9:00 AM
  durationHours: number; // e.g. 2
  status: 'SCHEDULED' | 'DISPATCHED' | 'ACCEPTED' | 'COMPLETED' | 'CANCELLED';
  travelDurationMins: number;
  travelDistanceMiles: number;
}

export interface ChecklistItem {
  id: string;
  category: 'SAFETY' | 'DIAGNOSTICS' | 'PROCEDURE' | 'VERIFICATION';
  label: string;
  required: boolean;
  checked: boolean;
}

export interface ServicePartUsed {
  partCode: string;
  partName: string;
  quantity: number;
  unitPrice: number;
}

export interface FormSubmission {
  id: number;
  tenantId: TenantId;
  workOrderId: number;
  technicianId: number;
  clientOperationId: string;
  submittedAtUtc: string;
  checklist: ChecklistItem[];
  beforePhotos: string[];
  afterPhotos: string[];
  partsUsed: ServicePartUsed[];
  customerSignatoryName: string;
  signatureDataUrl: string;
  customerRating: number;
  customerFeedbackTags: string[];
  serviceFee: number;
  notes: string;
  verifiedSecurityPin: string;
}

export interface WorkOrder {
  id: number;
  tenantId: TenantId;
  orderNumber: string;
  title: string;
  description: string;
  category: string;
  customerId: number;
  siteId: number;
  requiredSkill: string;
  status: WorkOrderStatus;
  priority: PriorityLevel;
  slaResponseHours: number;
  slaResolutionHours: number;
  estimatedDurationMinutes: number;
  baseLaborPrice: number;
  arrivalSecurityPin: string;
  travelEstimateMins: number;
  travelDistanceMiles: number;
  skillMatchScore: number;
  createdAt: string;
  updatedAt?: string;
  resolvedAt?: string;
  cancelledReason?: string;
  holdReason?: string;
  assignedTechnicianId?: number;
  submission?: FormSubmission;
}

export interface AuditLog {
  id: number;
  tenantId: TenantId;
  timestamp: string;
  actor: string;
  action: string;
  entityType: string;
  entityId: number;
  detail: string;
}

export type DeviceMode = 'DESKTOP' | 'MOBILE_IOS' | 'MOBILE_ANDROID';
