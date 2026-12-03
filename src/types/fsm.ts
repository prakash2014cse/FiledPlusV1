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

export type VideoSubRoute =
  | 'HOME_LAUNCHER'
  | 'WORK_ORDER_MASTER'
  | 'QUICK_WORK_ORDER'
  | 'CREATE_WORK_ORDER'
  | 'MANAGE_WORK_ORDERS'
  | 'WORK_ORDER_DETAILS'
  | 'AUTHORIZE_WORK_ORDERS'
  | 'BULK_UPLOAD_ATTACHMENTS'
  | 'IMPORT_WORK_ORDERS'
  | 'TECHNICIAN_JOBS'
  | 'DISPATCH_BOARD_VIEW'
  | 'BULK_COMPLETION_QUEUE'
  | 'CUSTOMERS_MANAGE'
  | 'LIVE_MAP'
  | 'TECH_AVAILABILITY'
  | 'ROLES_AND_PRIVILEGES'
  | 'TENANTS_COMPANIES'
  | 'PARTNER_MOBILE_SIM'
  | 'WIREFRAME_V1_COMPARISON'
  | 'ENTERPRISE_REPORTS';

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

export interface FeatureCatalogItem {
  featureKey: string;
  moduleKey:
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
    | 'REPORTS'
    | 'FSM_ASSIST'
    | 'ADMINISTRATION';
  moduleLabel: string;
  subGroup?: string;
  featureName: string;
  description: string;
  parentScreenKey: ScreenKey;
}

export interface FeaturePermission {
  featureKey: string;
  featureName: string;
  moduleKey: string;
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
  permissions: Record<ScreenKey, ScreenPermission>;
  featurePermissions?: Record<string, FeaturePermission>;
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

export interface WorkOrderMasterItem {
  id: number;
  tenantId: TenantId;
  category: string;
  workType: string;
  workRequest: string;
  workGroup: 'Field Technician' | 'In House Technician';
  priceToCustomer: number;
  technicianCost: number;
  pricingUnit: 'Each' | 'Hourly' | 'Flat';
  durationDays: number;
  durationHours: number;
  durationMins: number;
  durationLabel: string;
  scheduling: 'Automatic' | 'Manual';
  autoAccept: boolean;
  addDriveTime: boolean;
  isCrewJob: boolean;
  status: 'Active' | 'Inactive';
}

export interface WorkOrderJobTask {
  taskNumber: number;
  jobNumber: string;
  workType: string;
  workRequest: string;
  durationDays: number;
  durationHours: number;
  durationMins: number;
  durationLabel: string;
  qty: number;
  preferredDate: string;
  preferredSlot: string;
  customField?: string;
}

export interface WorkOrderPricingLine {
  id: string;
  description: string;
  chargeTo: 'Customer & Technician' | 'Customer Only' | 'Warranty';
  taskNumber?: number;
  warranty: 'Yes' | 'No';
  unit: 'Each' | 'Hour' | 'Lot';
  qty: number;
  unitPrice: number;
  discount: number;
  subTotal: number;
}

export interface WorkOrderVendorCostLine {
  id: string;
  description: string;
  unit: 'Each' | 'Hour' | 'Lot';
  qty: number;
  vendorCost: number;
  adjustment: number;
  remarks: string;
  vendorCostAfterAdjustment: number;
}

export interface WorkOrderAttachment {
  id: string;
  fileName: string;
  fileType: string;
  uploadedBy: string;
  uploadedAt: string;
  sizeKb: number;
}

export interface CustomerEquipment {
  id: string;
  name: string;
  brand: string;
  model: string;
  serialNumber: string;
  tagNumber: string;
  warrantyStatus: 'In Warranty' | 'Out of Warranty';
  installedDate: string;
}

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
  roleId: string;
  roleName: string;
  technicianId?: number;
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
  mobilePhone?: string;
  email: string;
  customerType?: 'Business' | 'Individual';
  region?: string;
  zone?: string;
  timeZone?: string;
  projectName?: string;
  slaName?: string;
  preferredContact?: 'SMS' | 'Email' | 'Phone';
  vendorName?: string;
  specialInstructions?: string;
  equipments?: CustomerEquipment[];
}

export interface Site {
  id: number;
  tenantId: TenantId;
  customerId: number;
  code: string;
  siteName: string;
  address: string;
  city: string;
  state?: string;
  country?: string;
  region?: string;
  zone?: string;
  isPrimary?: boolean;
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
  region?: string;
  zone?: string;
  vendorName?: string;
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
  startHour: number;
  durationHours: number;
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
  jobNumber?: string;
  referenceNumber?: string;
  projectName?: string;
  vendorName?: string;
  title: string;
  description: string;
  category: string;
  workType?: string;
  workRequest?: string;
  customerId: number;
  siteId: number;
  requiredSkill: string;
  status: WorkOrderStatus;
  authorizationStatus?: 'PENDING' | 'AUTHORIZED' | 'DECLINED';
  priority: PriorityLevel;
  region?: string;
  zone?: string;
  preferredDate?: string;
  preferredSlot?: string;
  autoSchedule?: boolean;
  skipEquipment?: boolean;
  selectedEquipmentIds?: string[];
  tasks?: WorkOrderJobTask[];
  pricingItems?: WorkOrderPricingLine[];
  vendorCostItems?: WorkOrderVendorCostLine[];
  specialInstructions?: string;
  serviceNotes?: string;
  attachments?: WorkOrderAttachment[];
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
  enRouteAt?: string;
  onSiteAt?: string;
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
