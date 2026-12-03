import {
  Tenant,
  User,
  Customer,
  Site,
  Technician,
  WorkOrder,
  Assignment,
  AuditLog,
  RoleDefinition,
  ScreenKey,
  ScreenPermission
} from '../types/fsm';

export const SCREEN_CATALOG: { key: ScreenKey; name: string; description: string }[] = [
  {
    key: 'COMMAND_CENTER',
    name: 'Command Center',
    description: 'Executive KPIs, SLA urgency monitor, and live fleet telemetry'
  },
  {
    key: 'DISPATCH_BOARD',
    name: 'Dispatch & Scheduling',
    description: 'Zuper-style intelligent Gantt timeline, skill matching, and atomic booking'
  },
  {
    key: 'WORK_ORDERS',
    name: 'Work Orders Hub',
    description: 'Full lifecycle management, status transitions, assignments, and billing'
  },
  {
    key: 'TECHNICIAN_MOBILE',
    name: 'Partner Mobile App',
    description: 'Urban-style field execution, PIN check-in, checklists, photos, and signatures'
  },
  {
    key: 'WORKFORCE_TECHS',
    name: 'Admins & Technicians',
    description: 'Create and manage store admins, dispatchers, and field service technicians'
  },
  {
    key: 'CUSTOMERS_SITES',
    name: 'Customers & Sites',
    description: 'Client accounts, service facilities, GPS coordinates, and access notes'
  },
  {
    key: 'TENANT_COMPANIES',
    name: 'Tenants & Companies',
    description: 'Super Admin control plane for provisioning and managing subscriber companies'
  },
  {
    key: 'ROLES_PRIVILEGES',
    name: 'Roles & Privileges',
    description: 'Granular screen access matrix (View, Add, Edit, Update, Delete) & user role assignment'
  },
  {
    key: 'ARCHITECTURE_RLS',
    name: 'Architecture & Audit',
    description: 'SQL Server 2022 RLS policies, concurrency locks, and security audit trail'
  }
];

function buildPermissions(
  config: Partial<Record<ScreenKey, [boolean, boolean, boolean, boolean, boolean]>>
): Record<ScreenKey, ScreenPermission> {
  const result = {} as Record<ScreenKey, ScreenPermission>;
  for (const item of SCREEN_CATALOG) {
    const tuple = config[item.key] || [false, false, false, false, false];
    result[item.key] = {
      screenKey: item.key,
      screenName: item.name,
      description: item.description,
      view: tuple[0],
      add: tuple[1],
      edit: tuple[2],
      update: tuple[3],
      delete: tuple[4]
    };
  }
  return result;
}

export const INITIAL_ROLES: RoleDefinition[] = [
  {
    id: 'ROLE_SUPER_ADMIN',
    code: 'SUPER_ADMIN',
    name: 'Super Administrator',
    description: 'Platform-wide authority to provision tenants, configure roles & privileges, create store admins, and oversee all operations.',
    isSystem: true,
    isSuperAdmin: true,
    createdAt: '2026-01-01T00:00:00Z',
    permissions: buildPermissions({
      COMMAND_CENTER: [true, true, true, true, true],
      DISPATCH_BOARD: [true, true, true, true, true],
      WORK_ORDERS: [true, true, true, true, true],
      TECHNICIAN_MOBILE: [true, true, true, true, true],
      WORKFORCE_TECHS: [true, true, true, true, true],
      CUSTOMERS_SITES: [true, true, true, true, true],
      TENANT_COMPANIES: [true, true, true, true, true],
      ROLES_PRIVILEGES: [true, true, true, true, true],
      ARCHITECTURE_RLS: [true, true, true, true, true]
    })
  },
  {
    id: 'ROLE_STORE_ADMIN',
    code: 'STORE_ADMIN',
    name: 'Store / Company Admin',
    description: 'Tenant-level administrator managing work orders, dispatching, technicians, customers, and store operations.',
    isSystem: true,
    isSuperAdmin: false,
    createdAt: '2026-01-01T00:00:00Z',
    permissions: buildPermissions({
      COMMAND_CENTER: [true, true, true, true, false],
      DISPATCH_BOARD: [true, true, true, true, true],
      WORK_ORDERS: [true, true, true, true, true],
      TECHNICIAN_MOBILE: [true, true, true, true, false],
      WORKFORCE_TECHS: [true, true, true, true, true],
      CUSTOMERS_SITES: [true, true, true, true, true],
      TENANT_COMPANIES: [false, false, false, false, false],
      ROLES_PRIVILEGES: [true, false, false, false, false],
      ARCHITECTURE_RLS: [true, false, false, false, false]
    })
  },
  {
    id: 'ROLE_DISPATCHER',
    code: 'DISPATCHER',
    name: 'Operations Dispatcher',
    description: 'Schedules work orders, assigns field technicians, monitors SLA clocks, and coordinates customer visits.',
    isSystem: true,
    isSuperAdmin: false,
    createdAt: '2026-01-01T00:00:00Z',
    permissions: buildPermissions({
      COMMAND_CENTER: [true, false, false, true, false],
      DISPATCH_BOARD: [true, true, true, true, false],
      WORK_ORDERS: [true, true, true, true, false],
      TECHNICIAN_MOBILE: [true, false, false, false, false],
      WORKFORCE_TECHS: [true, false, false, true, false],
      CUSTOMERS_SITES: [true, true, true, true, false],
      TENANT_COMPANIES: [false, false, false, false, false],
      ROLES_PRIVILEGES: [false, false, false, false, false],
      ARCHITECTURE_RLS: [false, false, false, false, false]
    })
  },
  {
    id: 'ROLE_TECHNICIAN',
    code: 'TECHNICIAN',
    name: 'Field Service Technician',
    description: 'Field partner executing assigned jobs: accepts/cancels jobs, verifies arrival PIN, completes checklists, uploads photos, and collects signatures.',
    isSystem: true,
    isSuperAdmin: false,
    createdAt: '2026-01-01T00:00:00Z',
    permissions: buildPermissions({
      COMMAND_CENTER: [false, false, false, false, false],
      DISPATCH_BOARD: [false, false, false, false, false],
      WORK_ORDERS: [true, false, false, true, false],
      TECHNICIAN_MOBILE: [true, true, true, true, false],
      WORKFORCE_TECHS: [false, false, false, false, false],
      CUSTOMERS_SITES: [true, false, false, false, false],
      TENANT_COMPANIES: [false, false, false, false, false],
      ROLES_PRIVILEGES: [false, false, false, false, false],
      ARCHITECTURE_RLS: [false, false, false, false, false]
    })
  },
  {
    id: 'ROLE_AUDITOR',
    code: 'AUDITOR',
    name: 'Compliance & Quality Auditor',
    description: 'Read-only inspection access across operational queues, SLA logs, and SQL Server security audit trails.',
    isSystem: false,
    isSuperAdmin: false,
    createdAt: '2026-02-15T00:00:00Z',
    permissions: buildPermissions({
      COMMAND_CENTER: [true, false, false, false, false],
      DISPATCH_BOARD: [true, false, false, false, false],
      WORK_ORDERS: [true, false, false, false, false],
      TECHNICIAN_MOBILE: [false, false, false, false, false],
      WORKFORCE_TECHS: [true, false, false, false, false],
      CUSTOMERS_SITES: [true, false, false, false, false],
      TENANT_COMPANIES: [false, false, false, false, false],
      ROLES_PRIVILEGES: [false, false, false, false, false],
      ARCHITECTURE_RLS: [true, false, false, false, false]
    })
  }
];

export const TENANTS: Tenant[] = [
  {
    id: 1001,
    code: 'ALPHA-HVAC',
    name: 'Alpha HVAC & Thermal Corp',
    industry: 'Commercial HVAC & Cleanroom Cryogenics',
    plan: 'ENTERPRISE',
    maxTechnicians: 100,
    primaryColor: '#1e3a8a',
    contactEmail: 'ops@alphahvac.com',
    city: 'Santa Clara, CA',
    status: 'ACTIVE',
    createdAt: '2026-01-10T08:00:00Z'
  },
  {
    id: 1002,
    code: 'APEX-IND',
    name: 'Apex Industrial Robotics',
    industry: 'Factory Automation & CNC Mechatronics',
    plan: 'PRO',
    maxTechnicians: 50,
    primaryColor: '#0f766e',
    contactEmail: 'support@apexindustrial.com',
    city: 'Seattle, WA',
    status: 'ACTIVE',
    createdAt: '2026-02-14T09:30:00Z'
  },
  {
    id: 1003,
    code: 'URBAN-CARE',
    name: 'UrbanCare Smart Facilities',
    industry: 'On-Demand Facility Maintenance & Electrical',
    plan: 'ENTERPRISE',
    maxTechnicians: 75,
    primaryColor: '#4338ca',
    contactEmail: 'dispatch@urbancare.io',
    city: 'Austin, TX',
    status: 'ACTIVE',
    createdAt: '2026-03-05T11:15:00Z'
  }
];

export const USERS: User[] = [
  // Super Admin
  {
    id: 2001,
    tenantId: 1001,
    name: 'Prakash Vishwakarma',
    email: 'prakash.superadmin@fieldplus.io',
    phone: '+1-415-555-0100',
    roleId: 'ROLE_SUPER_ADMIN',
    roleName: 'Super Administrator',
    status: 'ACTIVE'
  },
  // Tenant 1001 Store Admin & Dispatcher
  {
    id: 2002,
    tenantId: 1001,
    name: 'Sarah Jenkins',
    email: 'sarah.admin@alphahvac.com',
    phone: '+1-415-555-0102',
    roleId: 'ROLE_STORE_ADMIN',
    roleName: 'Store / Company Admin',
    status: 'ACTIVE'
  },
  {
    id: 2007,
    tenantId: 1001,
    name: 'Ryan Miller',
    email: 'ryan.dispatch@alphahvac.com',
    phone: '+1-415-555-0109',
    roleId: 'ROLE_DISPATCHER',
    roleName: 'Operations Dispatcher',
    status: 'ACTIVE'
  },
  // Tenant 1001 Technicians
  {
    id: 2003,
    tenantId: 1001,
    name: 'Marcus Vance',
    email: 'marcus.v@alphahvac.com',
    phone: '+1-415-555-0103',
    roleId: 'ROLE_TECHNICIAN',
    roleName: 'Field Service Technician',
    technicianId: 1,
    status: 'ACTIVE'
  },
  {
    id: 2004,
    tenantId: 1001,
    name: 'Elena Rostova',
    email: 'elena.r@alphahvac.com',
    phone: '+1-415-555-0104',
    roleId: 'ROLE_TECHNICIAN',
    roleName: 'Field Service Technician',
    technicianId: 2,
    status: 'ACTIVE'
  },
  {
    id: 2008,
    tenantId: 1001,
    name: 'Carlos Mendez',
    email: 'carlos.m@alphahvac.com',
    phone: '+1-408-555-0192',
    roleId: 'ROLE_TECHNICIAN',
    roleName: 'Field Service Technician',
    technicianId: 3,
    status: 'ACTIVE'
  },
  // Tenant 1002 Store Admin & Technicians
  {
    id: 2005,
    tenantId: 1002,
    name: 'David Chen',
    email: 'david.chen@apexindustrial.com',
    phone: '+1-206-555-0201',
    roleId: 'ROLE_STORE_ADMIN',
    roleName: 'Store / Company Admin',
    status: 'ACTIVE'
  },
  {
    id: 2006,
    tenantId: 1002,
    name: 'Rachel Kim',
    email: 'rachel.k@apexindustrial.com',
    phone: '+1-206-555-0202',
    roleId: 'ROLE_TECHNICIAN',
    roleName: 'Field Service Technician',
    technicianId: 4,
    status: 'ACTIVE'
  },
  {
    id: 2009,
    tenantId: 1002,
    name: 'Liam O\'Connor',
    email: 'liam.o@apexindustrial.com',
    phone: '+1-206-555-0244',
    roleId: 'ROLE_TECHNICIAN',
    roleName: 'Field Service Technician',
    technicianId: 5,
    status: 'ACTIVE'
  },
  // Tenant 1003 Store Admin & Technicians
  {
    id: 2010,
    tenantId: 1003,
    name: 'Ananya Patel',
    email: 'ananya.admin@urbancare.io',
    phone: '+1-512-555-0301',
    roleId: 'ROLE_STORE_ADMIN',
    roleName: 'Store / Company Admin',
    status: 'ACTIVE'
  },
  {
    id: 2011,
    tenantId: 1003,
    name: 'Vikram Rathore',
    email: 'vikram.tech@urbancare.io',
    phone: '+1-512-555-0311',
    roleId: 'ROLE_TECHNICIAN',
    roleName: 'Field Service Technician',
    technicianId: 6,
    status: 'ACTIVE'
  }
];

export const CUSTOMERS: Customer[] = [
  // Tenant 1001
  {
    id: 1,
    tenantId: 1001,
    code: 'CUST-METRO-DATA',
    companyName: 'Metropolis Data Centers Inc',
    contactName: 'Arthur Pendelton',
    phone: '+1-415-555-9000',
    email: 'facilities@metropolisdc.com'
  },
  {
    id: 2,
    tenantId: 1001,
    code: 'CUST-BIO-PHARMA',
    companyName: 'Bay BioPharma Labs',
    contactName: 'Dr. Claire Sterling',
    phone: '+1-650-555-4300',
    email: 'maintenance@baybiopharma.org'
  },
  {
    id: 3,
    tenantId: 1001,
    code: 'CUST-PACIFIC-MED',
    companyName: 'Pacific Heights Medical Pavilion',
    contactName: 'Dr. Robert Hayes',
    phone: '+1-415-555-8210',
    email: 'ops@pacificmed.org'
  },
  // Tenant 1002
  {
    id: 4,
    tenantId: 1002,
    code: 'CUST-OLYMPIC-MFG',
    companyName: 'Olympic Precision Manufacturing',
    contactName: 'Gregory Vance',
    phone: '+1-206-555-7700',
    email: 'gvance@olympicmfg.com'
  },
  {
    id: 5,
    tenantId: 1002,
    code: 'CUST-AERO-DYNAMICS',
    companyName: 'Cascade AeroDynamics Corp',
    contactName: 'Hannah Abbott',
    phone: '+1-425-555-6100',
    email: 'habbott@cascadeaero.com'
  },
  // Tenant 1003
  {
    id: 6,
    tenantId: 1003,
    code: 'CUST-AUSTIN-TECH',
    companyName: 'Silicon Hills Co-Working & Residences',
    contactName: 'Jason Reynolds',
    phone: '+1-512-555-9100',
    email: 'jason@siliconhills.io'
  }
];

export const SITES: Site[] = [
  // Tenant 1001
  {
    id: 1,
    tenantId: 1001,
    customerId: 1,
    code: 'SITE-MDC-HQ',
    siteName: 'Metropolis Data Center - Campus North',
    address: '102 Silicon Blvd, Suite 400',
    city: 'Santa Clara, CA',
    latitude: 37.386052,
    longitude: -121.964172,
    accessNotes: 'Badge required at security gate. Enter through Service Bay 2.'
  },
  {
    id: 2,
    tenantId: 1001,
    customerId: 2,
    code: 'SITE-BBL-BLDG3',
    siteName: 'Bay BioPharma Research Building 3',
    address: '452 Genetics Way',
    city: 'South San Francisco, CA',
    latitude: 37.654656,
    longitude: -122.407745,
    accessNotes: 'Cleanroom suit mandatory in Sector B. Check in with reception desk.'
  },
  {
    id: 3,
    tenantId: 1001,
    customerId: 3,
    code: 'SITE-PHM-MRI',
    siteName: 'Pacific Medical - MRI Cryo Wing',
    address: '2100 Webster St',
    city: 'San Francisco, CA',
    latitude: 37.79012,
    longitude: -122.4328,
    accessNotes: 'Non-magnetic tools strictly required inside Zone 3.'
  },
  // Tenant 1002
  {
    id: 4,
    tenantId: 1002,
    customerId: 4,
    code: 'SITE-OPM-MAIN',
    siteName: 'Olympic Factory Floor - Cell 7',
    address: '882 Industrial Way',
    city: 'Seattle, WA',
    latitude: 47.54802,
    longitude: -122.32145,
    accessNotes: 'Steel-toed boots and eye protection mandatory on all cell floors.'
  },
  {
    id: 5,
    tenantId: 1002,
    customerId: 5,
    code: 'SITE-CAD-HANGAR2',
    siteName: 'Cascade Assembly Hangar 2',
    address: '3200 Paine Field Blvd',
    city: 'Everett, WA',
    latitude: 47.9073,
    longitude: -122.2816,
    accessNotes: 'Escort required from West Gate.'
  },
  // Tenant 1003
  {
    id: 6,
    tenantId: 1003,
    customerId: 6,
    code: 'SITE-SH-TOWER1',
    siteName: 'Silicon Hills Tower 1 - Congress Ave',
    address: '500 Congress Ave',
    city: 'Austin, TX',
    latitude: 30.2672,
    longitude: -97.7431,
    accessNotes: 'Freight elevator key at concierge desk.'
  }
];

export const TECHNICIANS: Technician[] = [
  // Tenant 1001
  {
    id: 1,
    tenantId: 1001,
    userId: 2003,
    code: 'TECH-101',
    displayName: 'Marcus Vance',
    email: 'marcus.v@alphahvac.com',
    phone: '+1-415-555-0103',
    territory: 'Silicon Valley / South Bay',
    status: 'ON_SITE',
    skills: ['Commercial Chiller', 'VRF Systems', 'High-Voltage Electrical'],
    lastKnownLat: 37.38712,
    lastKnownLng: -121.9635,
    lastLocationTime: '1 min ago',
    ratingAverage: 4.95,
    completedJobsCount: 148,
    currentWorkloadHours: 4.5,
    maxDailyHours: 8.0,
    hourlyRate: 140,
    vehicleInfo: 'Ford Transit Van #14 (CA-89214)'
  },
  {
    id: 2,
    tenantId: 1001,
    userId: 2004,
    code: 'TECH-102',
    displayName: 'Elena Rostova',
    email: 'elena.r@alphahvac.com',
    phone: '+1-415-555-0104',
    territory: 'Peninsula / San Francisco',
    status: 'AVAILABLE',
    skills: ['Cleanroom HVAC', 'Magnehelic Gauges', 'Refrigerant Recovery'],
    lastKnownLat: 37.6532,
    lastKnownLng: -122.4068,
    lastLocationTime: '6 mins ago',
    ratingAverage: 4.91,
    completedJobsCount: 112,
    currentWorkloadHours: 3.0,
    maxDailyHours: 8.0,
    hourlyRate: 135,
    vehicleInfo: 'Mercedes Sprinter #08 (CA-44109)'
  },
  {
    id: 3,
    tenantId: 1001,
    userId: 2008,
    code: 'TECH-103',
    displayName: 'Carlos Mendez',
    email: 'carlos.m@alphahvac.com',
    phone: '+1-408-555-0192',
    territory: 'San Jose / East Bay',
    status: 'EN_ROUTE',
    skills: ['Commercial Chiller', 'Cryogenic Cooling', 'High-Voltage Electrical'],
    lastKnownLat: 37.3382,
    lastKnownLng: -121.8863,
    lastLocationTime: 'Just now',
    ratingAverage: 4.87,
    completedJobsCount: 89,
    currentWorkloadHours: 2.0,
    maxDailyHours: 8.0,
    hourlyRate: 125,
    vehicleInfo: 'Ford Transit Van #22 (CA-91042)'
  },
  // Tenant 1002
  {
    id: 4,
    tenantId: 1002,
    userId: 2006,
    code: 'TECH-201',
    displayName: 'Rachel Kim',
    email: 'rachel.k@apexindustrial.com',
    phone: '+1-206-555-0202',
    territory: 'Greater Seattle',
    status: 'AVAILABLE',
    skills: ['Robotics Arm Calibration', 'Pneumatic Actuators', 'PLC Automation'],
    lastKnownLat: 47.5491,
    lastKnownLng: -122.3209,
    lastLocationTime: '4 mins ago',
    ratingAverage: 4.97,
    completedJobsCount: 94,
    currentWorkloadHours: 2.5,
    maxDailyHours: 8.0,
    hourlyRate: 155,
    vehicleInfo: 'RAM ProMaster #03 (WA-7721B)'
  },
  {
    id: 5,
    tenantId: 1002,
    userId: 2009,
    code: 'TECH-202',
    displayName: 'Liam O\'Connor',
    email: 'liam.o@apexindustrial.com',
    phone: '+1-206-555-0244',
    territory: 'Everett / North Sound',
    status: 'AVAILABLE',
    skills: ['CNC Spindle Alignment', 'Hydraulic Systems', 'Laser Interferometry'],
    lastKnownLat: 47.9073,
    lastKnownLng: -122.2816,
    lastLocationTime: '9 mins ago',
    ratingAverage: 4.89,
    completedJobsCount: 76,
    currentWorkloadHours: 2.0,
    maxDailyHours: 8.0,
    hourlyRate: 145,
    vehicleInfo: 'Ford E-Transit #09 (WA-5519C)'
  },
  // Tenant 1003
  {
    id: 6,
    tenantId: 1003,
    userId: 2011,
    code: 'TECH-301',
    displayName: 'Vikram Rathore',
    email: 'vikram.tech@urbancare.io',
    phone: '+1-512-555-0311',
    territory: 'Downtown Austin',
    status: 'AVAILABLE',
    skills: ['Smart Panel Diagnostics', 'HVAC Split Systems', 'EV Charger Commissioning'],
    lastKnownLat: 30.2672,
    lastKnownLng: -97.7431,
    lastLocationTime: '3 mins ago',
    ratingAverage: 4.96,
    completedJobsCount: 210,
    currentWorkloadHours: 3.0,
    maxDailyHours: 8.0,
    hourlyRate: 115,
    vehicleInfo: 'Rivian Commercial Van #01 (TX-1190A)'
  }
];

export const INITIAL_WORK_ORDERS: WorkOrder[] = [
  // Tenant 1001 Orders
  {
    id: 1,
    tenantId: 1001,
    orderNumber: 'WO-2026-001',
    title: 'CRAC Unit 4 High Temperature Compressor Lockout',
    description: 'Metropolis Server Room B thermal spike (+84°F). Computer Room Air Handler CRAH-04 compressor #2 locked out on high discharge pressure.',
    category: 'Emergency Breakdown',
    customerId: 1,
    siteId: 1,
    requiredSkill: 'Commercial Chiller',
    status: 'IN_PROGRESS',
    priority: 'CRITICAL',
    slaResponseHours: 1,
    slaResolutionHours: 4,
    estimatedDurationMinutes: 120,
    baseLaborPrice: 280.00,
    arrivalSecurityPin: '4829',
    travelEstimateMins: 14,
    travelDistanceMiles: 4.8,
    skillMatchScore: 100,
    createdAt: '2026-10-20T08:15:00Z',
    assignedTechnicianId: 1
  },
  {
    id: 2,
    tenantId: 1001,
    orderNumber: 'WO-2026-002',
    title: 'Quarterly Cleanroom HEPA Filter & Pressure Certification',
    description: 'Mandatory quarterly calibration of pressure differentials in cleanroom suites 101-104. Verify Magnehelic gauges and replace pre-filters.',
    category: 'Preventive Maintenance',
    customerId: 2,
    siteId: 2,
    requiredSkill: 'Cleanroom HVAC',
    status: 'SCHEDULED',
    priority: 'HIGH',
    slaResponseHours: 4,
    slaResolutionHours: 24,
    estimatedDurationMinutes: 180,
    baseLaborPrice: 420.00,
    arrivalSecurityPin: '7154',
    travelEstimateMins: 22,
    travelDistanceMiles: 11.4,
    skillMatchScore: 98,
    createdAt: '2026-10-20T08:45:00Z',
    assignedTechnicianId: 2
  },
  {
    id: 3,
    tenantId: 1001,
    orderNumber: 'WO-2026-003',
    title: 'Glycol Loop Pump 1 Vibration Anomaly Inspection',
    description: 'Telemetry reports 4.2mm/s vibration on primary glycol circulation pump motor bearing. Perform acoustic analysis and shaft alignment check.',
    category: 'Predictive Inspection',
    customerId: 1,
    siteId: 1,
    requiredSkill: 'Commercial Chiller',
    status: 'NEW',
    priority: 'MEDIUM',
    slaResponseHours: 8,
    slaResolutionHours: 48,
    estimatedDurationMinutes: 120,
    baseLaborPrice: 195.00,
    arrivalSecurityPin: '9312',
    travelEstimateMins: 16,
    travelDistanceMiles: 5.1,
    skillMatchScore: 100,
    createdAt: '2026-10-20T09:10:00Z'
  },
  {
    id: 4,
    tenantId: 1001,
    orderNumber: 'WO-2026-004',
    title: 'MRI Chiller Secondary Heat Exchanger Flush & Refill',
    description: 'Medical imaging chiller showing flow restriction warning. Flush plate heat exchanger, test glycol concentration, and verify flow switch.',
    category: 'Scheduled Service',
    customerId: 3,
    siteId: 3,
    requiredSkill: 'Cryogenic Cooling',
    status: 'EN_ROUTE',
    priority: 'CRITICAL',
    slaResponseHours: 1,
    slaResolutionHours: 6,
    estimatedDurationMinutes: 120,
    baseLaborPrice: 360.00,
    arrivalSecurityPin: '3318',
    travelEstimateMins: 11,
    travelDistanceMiles: 3.6,
    skillMatchScore: 96,
    createdAt: '2026-10-20T09:30:00Z',
    assignedTechnicianId: 3
  },
  {
    id: 5,
    tenantId: 1001,
    orderNumber: 'WO-2026-005',
    title: 'VRF Rooftop Condenser Inverter Board Replacement',
    description: 'Daikin VRV-IV inverter compressor fault code U4. Replace outdoor PCB module and re-run automated refrigerant charge test.',
    category: 'Corrective Repair',
    customerId: 2,
    siteId: 2,
    requiredSkill: 'VRF Systems',
    status: 'NEW',
    priority: 'HIGH',
    slaResponseHours: 4,
    slaResolutionHours: 18,
    estimatedDurationMinutes: 150,
    baseLaborPrice: 310.00,
    arrivalSecurityPin: '6405',
    travelEstimateMins: 19,
    travelDistanceMiles: 8.2,
    skillMatchScore: 94,
    createdAt: '2026-10-20T10:00:00Z'
  },
  // Tenant 1002 Orders
  {
    id: 6,
    tenantId: 1002,
    orderNumber: 'WO-2026-101',
    title: 'Robotic Pick-and-Place Axis 3 Backlash Recalibration',
    description: 'Cell 7 Fanuc arm shows 0.12mm drift on Z-axis orientation during high-speed cycle. Replace timing belt and run laser interferometry zeroing.',
    category: 'Precision Calibration',
    customerId: 4,
    siteId: 4,
    requiredSkill: 'Robotics Arm Calibration',
    status: 'SCHEDULED',
    priority: 'HIGH',
    slaResponseHours: 2,
    slaResolutionHours: 12,
    estimatedDurationMinutes: 150,
    baseLaborPrice: 350.00,
    arrivalSecurityPin: '5840',
    travelEstimateMins: 22,
    travelDistanceMiles: 9.4,
    skillMatchScore: 100,
    createdAt: '2026-10-20T07:45:00Z',
    assignedTechnicianId: 4
  },
  {
    id: 7,
    tenantId: 1002,
    orderNumber: 'WO-2026-102',
    title: '5-Axis CNC Gantry Laser Interferometry Alignment',
    description: 'Wing spar milling gantry requires annual geometric compensation and ballbar diagnostic certification.',
    category: 'Compliance Audit',
    customerId: 5,
    siteId: 5,
    requiredSkill: 'Laser Interferometry',
    status: 'ACCEPTED',
    priority: 'MEDIUM',
    slaResponseHours: 6,
    slaResolutionHours: 24,
    estimatedDurationMinutes: 120,
    baseLaborPrice: 480.00,
    arrivalSecurityPin: '2094',
    travelEstimateMins: 18,
    travelDistanceMiles: 7.5,
    skillMatchScore: 100,
    createdAt: '2026-10-20T08:20:00Z',
    assignedTechnicianId: 5
  },
  // Tenant 1003 Orders
  {
    id: 8,
    tenantId: 1003,
    orderNumber: 'WO-2026-301',
    title: 'Commercial EV Fast-Charger Breaker & Load Balancing Setup',
    description: 'Install and commission 4 dual-port Level 3 DC fast chargers in Garage Level P2 with dynamic load balancing.',
    category: 'Installation',
    customerId: 6,
    siteId: 6,
    requiredSkill: 'EV Charger Commissioning',
    status: 'SCHEDULED',
    priority: 'HIGH',
    slaResponseHours: 2,
    slaResolutionHours: 12,
    estimatedDurationMinutes: 180,
    baseLaborPrice: 390.00,
    arrivalSecurityPin: '8123',
    travelEstimateMins: 12,
    travelDistanceMiles: 3.1,
    skillMatchScore: 100,
    createdAt: '2026-10-20T08:00:00Z',
    assignedTechnicianId: 6
  }
];

export const INITIAL_ASSIGNMENTS: Assignment[] = [
  {
    id: 1,
    tenantId: 1001,
    workOrderId: 1,
    technicianId: 1,
    startHour: 9,
    durationHours: 2,
    status: 'ACCEPTED',
    travelDurationMins: 14,
    travelDistanceMiles: 4.8
  },
  {
    id: 2,
    tenantId: 1001,
    workOrderId: 2,
    technicianId: 2,
    startHour: 11,
    durationHours: 3,
    status: 'SCHEDULED',
    travelDurationMins: 22,
    travelDistanceMiles: 11.4
  },
  {
    id: 3,
    tenantId: 1001,
    workOrderId: 4,
    technicianId: 3,
    startHour: 10,
    durationHours: 2,
    status: 'ACCEPTED',
    travelDurationMins: 11,
    travelDistanceMiles: 3.6
  },
  {
    id: 4,
    tenantId: 1002,
    workOrderId: 6,
    technicianId: 4,
    startHour: 10,
    durationHours: 2.5,
    status: 'SCHEDULED',
    travelDurationMins: 22,
    travelDistanceMiles: 9.4
  },
  {
    id: 5,
    tenantId: 1002,
    workOrderId: 7,
    technicianId: 5,
    startHour: 13,
    durationHours: 2,
    status: 'ACCEPTED',
    travelDurationMins: 18,
    travelDistanceMiles: 7.5
  },
  {
    id: 6,
    tenantId: 1003,
    workOrderId: 8,
    technicianId: 6,
    startHour: 9,
    durationHours: 3,
    status: 'SCHEDULED',
    travelDurationMins: 12,
    travelDistanceMiles: 3.1
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 1,
    tenantId: 1001,
    timestamp: '2026-10-20T08:15:00Z',
    actor: 'sarah.admin@alphahvac.com (Store Admin)',
    action: 'CREATE_WORK_ORDER',
    entityType: 'WorkOrder',
    entityId: 1,
    detail: 'Created critical work order WO-2026-001 for Metropolis Data Center'
  },
  {
    id: 2,
    tenantId: 1001,
    timestamp: '2026-10-20T08:30:12Z',
    actor: 'ryan.dispatch@alphahvac.com (Dispatcher)',
    action: 'DISPATCH_BOOKING',
    entityType: 'Assignment',
    entityId: 1,
    detail: 'Assigned Marcus Vance (TECH-101) for 09:00 - 11:00. sys.sp_getapplock acquired.'
  },
  {
    id: 3,
    tenantId: 1001,
    timestamp: '2026-10-20T09:05:00Z',
    actor: 'Marcus Vance (Field Service Technician)',
    action: 'PIN_VERIFIED',
    entityType: 'WorkOrder',
    entityId: 1,
    detail: 'Customer arrival Security PIN 4829 verified on-site. Transitioned to IN_PROGRESS.'
  },
  {
    id: 4,
    tenantId: 1002,
    timestamp: '2026-10-20T07:45:00Z',
    actor: 'david.chen@apexindustrial.com (Store Admin)',
    action: 'CREATE_WORK_ORDER',
    entityType: 'WorkOrder',
    entityId: 6,
    detail: 'Created work order WO-2026-101 for Olympic Precision Manufacturing'
  }
];
