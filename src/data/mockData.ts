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
  ScreenPermission,
  FeatureCatalogItem,
  FeaturePermission,
  WorkOrderMasterItem
} from '../types/fsm';

export const SCREEN_CATALOG: { key: ScreenKey; name: string; description: string }[] = [
  {
    key: 'COMMAND_CENTER',
    name: 'Home Launcher & Executive Dashboard',
    description: 'Home 6-tile launcher, executive KPIs, SLA urgency monitor, IoT Alerts, and fleet telemetry'
  },
  {
    key: 'CUSTOMERS_SITES',
    name: 'Customer, Quote & Project Modules',
    description: 'Create/Manage Customers (KEO, Al Nuaimi Group, Julphar, Almarai), 5 Customer Accordions, Transfer Equipments, Quotes & Projects'
  },
  {
    key: 'WORK_ORDERS',
    name: 'Work Order & PM Management',
    description: 'Quick Work Order, 4-Step Create Wizard, Manage WOs, Import WOs, Bulk Upload Attachments, Authorize WOs & PM Schedules'
  },
  {
    key: 'DISPATCH_BOARD',
    name: 'Dispatch Board & Operational Queues',
    description: 'Dispatch Board, Bulk Scheduling, Email & SMS Broadcast, Approval/Vendor/Punch List Queues, Invoice, Field Status, Incident, Contractor, Bulk Cancellation & Completion Queues'
  },
  {
    key: 'TECHNICIAN_MOBILE',
    name: 'Technician Hub, Live Map & Mobile App',
    description: 'Technician Jobs, In House Jobs Queue, Knowledge Centre, Availability, Shifts, Time Off Queue, Quick Update Availability, 4 Live Maps & Mobile App'
  },
  {
    key: 'WORKFORCE_TECHS',
    name: 'Inventory & Warehouse Management',
    description: 'Inventory Adjustment, Stock Request, Stock Transfer, Stock Receipt/Issue, Core Return, OEM Parts, Part Request Approval, BOQ Approval & Shipment Queue'
  },
  {
    key: 'ROLES_PRIVILEGES',
    name: 'Administration: Users, Technicians, Roles & Privileges',
    description: 'Contractors, Users, Technicians, Crews, Roles & Role Privileges granular screen access matrix (View, Add, Edit, Update, Delete)'
  },
  {
    key: 'TENANT_COMPANIES',
    name: 'Administration: Work Order, Scheduling, Email/SMS, Inventory & Setup',
    description: 'Work Order Master, SLA, Pricing Model, Regions, Zones, Skills, Scheduling Preferences, Auto Templates, Parts Master, Company Master & Client Portal Logins'
  },
  {
    key: 'ARCHITECTURE_RLS',
    name: 'Wireframe V1, Deployment Guide & Architecture',
    description: 'V1 Wireframe, Video Verification Matrix, Angular/Spring Boot IIS & Tomcat Deployment Guide, REST API Catalog & SQL Server 2022 RLS'
  }
];

// ============================================================================
// COMPLETE 92-FEATURE CATALOG (All 11 Side-Menu Modules + Assist/Mobile + 39 Admin Screens)
// ============================================================================
export const VIDEO_FEATURE_CATALOG: FeatureCatalogItem[] = [
  // 1. HOME (2 features)
  {
    featureKey: 'HOME__Home',
    moduleKey: 'HOME',
    moduleLabel: '1. Home',
    featureName: 'Home',
    description: '6-Tile Home Launcher (Manage Technician Jobs, Manage Work Orders, Manage Customers, Live Map, Technician Availability, Dispatch Board)',
    parentScreenKey: 'COMMAND_CENTER'
  },
  {
    featureKey: 'HOME__Executive_Command_Center',
    moduleKey: 'HOME',
    moduleLabel: '1. Home',
    featureName: 'Executive Command Center',
    description: 'Real-time KPI summary cards, SLA breach countdown monitor, and active fleet telemetry',
    parentScreenKey: 'COMMAND_CENTER'
  },

  // 2. CUSTOMER (3 features)
  {
    featureKey: 'CUSTOMER__Create_Customer',
    moduleKey: 'CUSTOMER',
    moduleLabel: '2. Customer',
    featureName: 'Create Customer',
    description: 'Create new Customer account (Business/Individual), primary contact, SLA, region/zone, and site',
    parentScreenKey: 'CUSTOMERS_SITES'
  },
  {
    featureKey: 'CUSTOMER__Manage_Customers',
    moduleKey: 'CUSTOMER',
    moduleLabel: '2. Customer',
    featureName: 'Manage Customers',
    description: 'Customer Master table & Customer Details with 5 expandable accordions (Locations, Contacts, Equipments, Work Orders, Quotes)',
    parentScreenKey: 'CUSTOMERS_SITES'
  },
  {
    featureKey: 'CUSTOMER__Transfer_Equipments',
    moduleKey: 'CUSTOMER',
    moduleLabel: '2. Customer',
    featureName: 'Transfer Equipments',
    description: 'Transfer customer assets/equipments (Serial #, Tag #, Warranty) between customer sites and locations',
    parentScreenKey: 'CUSTOMERS_SITES'
  },

  // 3. QUOTE (2 features)
  {
    featureKey: 'QUOTE__Create_Quote',
    moduleKey: 'QUOTE',
    moduleLabel: '3. Quote',
    featureName: 'Create Quote',
    description: 'Create commercial estimation quote for customer locations with labor & parts line items',
    parentScreenKey: 'CUSTOMERS_SITES'
  },
  {
    featureKey: 'QUOTE__Manage_Quotes',
    moduleKey: 'QUOTE',
    moduleLabel: '3. Quote',
    featureName: 'Manage Quotes',
    description: 'Search, approve, revise, and convert customer quotes directly into Work Orders in 1 click',
    parentScreenKey: 'CUSTOMERS_SITES'
  },

  // 4. WORK ORDER (8 features)
  {
    featureKey: 'WORK_ORDER__Quick_Work_Order',
    moduleKey: 'WORK_ORDER',
    moduleLabel: '4. Work Order',
    featureName: 'Quick Work Order',
    description: 'Single-screen rapid Work Order creation with Customer, Location, Work Type, Request, Preferred Date/Slot, and Auto Schedule toggle',
    parentScreenKey: 'WORK_ORDERS'
  },
  {
    featureKey: 'WORK_ORDER__Create_Work_Order',
    moduleKey: 'WORK_ORDER',
    moduleLabel: '4. Work Order',
    featureName: 'Create Work Order',
    description: '4-Step Work Order Creation Wizard: 1. Customer & Location -> 2. Equipment -> 3. Work Order -> 4. Pricing',
    parentScreenKey: 'WORK_ORDERS'
  },
  {
    featureKey: 'WORK_ORDER__Manage_Work_Orders',
    moduleKey: 'WORK_ORDER',
    moduleLabel: '4. Work Order',
    featureName: 'Manage Work Orders',
    description: 'Master Work Orders grid with multi-filter bar, status badges, and actions (View, Edit, Hold, Cancel, Complete)',
    parentScreenKey: 'WORK_ORDERS'
  },
  {
    featureKey: 'WORK_ORDER__Work_Order_Details',
    moduleKey: 'WORK_ORDER',
    moduleLabel: '4. Work Order',
    featureName: 'Work Order Details',
    description: 'Full Work Order inspection view with 5 expandable bottom accordions (Customer Price, Vendor Cost, Logs, Notes, Attachments)',
    parentScreenKey: 'WORK_ORDERS'
  },
  {
    featureKey: 'WORK_ORDER__Import_Work_Orders',
    moduleKey: 'WORK_ORDER',
    moduleLabel: '4. Work Order',
    featureName: 'Import Work Orders',
    description: 'Batch CSV/Excel Work Order import utility with template validation and row preview',
    parentScreenKey: 'WORK_ORDERS'
  },
  {
    featureKey: 'WORK_ORDER__Bulk_Upload_Attachments',
    moduleKey: 'WORK_ORDER',
    moduleLabel: '4. Work Order',
    featureName: 'Bulk Upload Attachments',
    description: 'Attach site drawings, compliance PDFs, and photos across multiple Work Orders simultaneously',
    parentScreenKey: 'WORK_ORDERS'
  },
  {
    featureKey: 'WORK_ORDER__Authorize_Customer_Work_Orders',
    moduleKey: 'WORK_ORDER',
    moduleLabel: '4. Work Order',
    featureName: 'Authorize Customer Work Orders',
    description: 'Review and authorize or decline customer-submitted portal Work Orders before dispatch',
    parentScreenKey: 'WORK_ORDERS'
  },
  {
    featureKey: 'WORK_ORDER__Technician_Job_Details_SLA',
    moduleKey: 'WORK_ORDER',
    moduleLabel: '4. Work Order',
    featureName: 'Technician Job Details (SLA Clocks)',
    description: 'Job execution screen with live Response/Resolution SLA countdowns and 8 bottom tabs (Check List, Forms, Parts, Serial #, Tag #, Logs)',
    parentScreenKey: 'WORK_ORDERS'
  },

  // 5. PREVENTIVE MAINTENANCE - PM (5 features)
  {
    featureKey: 'PM__Create_PM_Schedule',
    moduleKey: 'PM',
    moduleLabel: '5. PM (Preventive Maintenance)',
    featureName: 'Create PM Schedule',
    description: 'Configure recurring Preventive Maintenance schedules (Monthly/Quarterly/Annual) with auto-generated Work Orders',
    parentScreenKey: 'WORK_ORDERS'
  },
  {
    featureKey: 'PM__Manage_PM_Schedules',
    moduleKey: 'PM',
    moduleLabel: '5. PM (Preventive Maintenance)',
    featureName: 'Manage PM Schedules',
    description: 'View, pause, resume, and trigger immediate Work Order generation from active PM schedules',
    parentScreenKey: 'WORK_ORDERS'
  },
  {
    featureKey: 'PM__Create_Equipment_PM_Schedule',
    moduleKey: 'PM',
    moduleLabel: '5. PM (Preventive Maintenance)',
    featureName: 'Create Equipment PM Schedule',
    description: 'Bind asset/equipment-specific PM routines with meter/runtime or calendar intervals',
    parentScreenKey: 'WORK_ORDERS'
  },
  {
    featureKey: 'PM__Manage_Equipment_PM_Schedules',
    moduleKey: 'PM',
    moduleLabel: '5. PM (Preventive Maintenance)',
    featureName: 'Manage Equipment PM Schedules',
    description: 'Track asset-level PM compliance across chillers, HVAC units, elevators, and generators',
    parentScreenKey: 'WORK_ORDERS'
  },
  {
    featureKey: 'PM__Manage_PM_Schedule_Templates',
    moduleKey: 'PM',
    moduleLabel: '5. PM (Preventive Maintenance)',
    featureName: 'Manage PM Schedule Templates',
    description: 'Maintain reusable PM task lists, safety checklists, and required spare part kits',
    parentScreenKey: 'WORK_ORDERS'
  },

  // 6. DISPATCH (10 features)
  {
    featureKey: 'DISPATCH__Dispatch_Board',
    moduleKey: 'DISPATCH',
    moduleLabel: '6. Dispatch',
    featureName: 'Dispatch Board',
    description: 'Interactive multi-technician Gantt timeline scheduler with skill-match scoring and conflict detection',
    parentScreenKey: 'DISPATCH_BOARD'
  },
  {
    featureKey: 'DISPATCH__Bulk_Scheduling_Queue',
    moduleKey: 'DISPATCH',
    moduleLabel: '6. Dispatch',
    featureName: 'Bulk Scheduling Queue',
    description: 'Batch assign and auto-schedule multiple unscheduled Work Orders to regional technicians',
    parentScreenKey: 'DISPATCH_BOARD'
  },
  {
    featureKey: 'DISPATCH__Email_SMS_Broadcast',
    moduleKey: 'DISPATCH',
    moduleLabel: '6. Dispatch',
    featureName: 'Email & SMS Broadcast',
    description: 'Send bulk operational SMS/Email alerts to customers, contractors, or field technicians by region/zone',
    parentScreenKey: 'DISPATCH_BOARD'
  },
  {
    featureKey: 'DISPATCH__Approval_Queue',
    moduleKey: 'DISPATCH',
    moduleLabel: '6. Dispatch',
    featureName: 'Approval Queue',
    description: '3-Tab Approval Queue: Work Order Approval Queue, Vendor Approval Queue, and Punch List Approval Queue',
    parentScreenKey: 'DISPATCH_BOARD'
  },
  {
    featureKey: 'DISPATCH__Invoice_Queue',
    moduleKey: 'DISPATCH',
    moduleLabel: '6. Dispatch',
    featureName: 'Invoice Queue',
    description: 'Review completed Work Orders, verify billable labor/parts, and approve customer invoices',
    parentScreenKey: 'DISPATCH_BOARD'
  },
  {
    featureKey: 'DISPATCH__Field_Status',
    moduleKey: 'DISPATCH',
    moduleLabel: '6. Dispatch',
    featureName: 'Field Status',
    description: 'Real-time live board of technician check-ins, En Route, On Site, and delayed jobs',
    parentScreenKey: 'DISPATCH_BOARD'
  },
  {
    featureKey: 'DISPATCH__Incident_Approval_Queue',
    moduleKey: 'DISPATCH',
    moduleLabel: '6. Dispatch',
    featureName: 'Incident Approval Queue',
    description: 'Review field safety incidents, site hazards, and emergency escalation reports',
    parentScreenKey: 'DISPATCH_BOARD'
  },
  {
    featureKey: 'DISPATCH__Contractor_Approval_Queue',
    moduleKey: 'DISPATCH',
    moduleLabel: '6. Dispatch',
    featureName: 'Contractor Approval Queue',
    description: 'Approve third-party contractor cost claims, variation orders, and sub-contracted jobs',
    parentScreenKey: 'DISPATCH_BOARD'
  },
  {
    featureKey: 'DISPATCH__Bulk_Cancellation_Queue',
    moduleKey: 'DISPATCH',
    moduleLabel: '6. Dispatch',
    featureName: 'Bulk Cancellation Queue',
    description: 'Batch cancel Work Orders with mandatory cancellation reason code and audit logging',
    parentScreenKey: 'DISPATCH_BOARD'
  },
  {
    featureKey: 'DISPATCH__Bulk_Completion_Queue',
    moduleKey: 'DISPATCH',
    moduleLabel: '6. Dispatch',
    featureName: 'Bulk Completion Queue',
    description: 'Batch mark verified technician jobs as Completed/Closed with multi-row selection',
    parentScreenKey: 'DISPATCH_BOARD'
  },

  // 7. TECHNICIAN (7 features)
  {
    featureKey: 'TECHNICIAN__Technician_Jobs',
    moduleKey: 'TECHNICIAN',
    moduleLabel: '7. Technician',
    featureName: 'Technician Jobs',
    description: 'Manage Technician Jobs queue with Job #, WO #, Status transitions, and SLA clocks',
    parentScreenKey: 'TECHNICIAN_MOBILE'
  },
  {
    featureKey: 'TECHNICIAN__In_House_Jobs_Queue',
    moduleKey: 'TECHNICIAN',
    moduleLabel: '7. Technician',
    featureName: 'In House Jobs Queue',
    description: 'Workshop and depot repair jobs queue for in-house bench technicians',
    parentScreenKey: 'TECHNICIAN_MOBILE'
  },
  {
    featureKey: 'TECHNICIAN__Knowledge_Centre',
    moduleKey: 'TECHNICIAN',
    moduleLabel: '7. Technician',
    featureName: 'Knowledge Centre',
    description: 'Technical SOPs, wiring schematics, troubleshooting manuals, and training videos',
    parentScreenKey: 'TECHNICIAN_MOBILE'
  },
  {
    featureKey: 'TECHNICIAN__Technician_Availability',
    moduleKey: 'TECHNICIAN',
    moduleLabel: '7. Technician',
    featureName: 'Technician Availability',
    description: 'View and manage daily/weekly technician shift availability, skill matrix, and workload capacity',
    parentScreenKey: 'TECHNICIAN_MOBILE'
  },
  {
    featureKey: 'TECHNICIAN__Shifts',
    moduleKey: 'TECHNICIAN',
    moduleLabel: '7. Technician',
    featureName: 'Shifts',
    description: 'Configure Morning, Evening, Night, and On-Call roster shifts across regions',
    parentScreenKey: 'TECHNICIAN_MOBILE'
  },
  {
    featureKey: 'TECHNICIAN__Time_Off_Approval_Queue',
    moduleKey: 'TECHNICIAN',
    moduleLabel: '7. Technician',
    featureName: 'Time Off Approval Queue',
    description: 'Approve or reject technician leave, sick time, and vacation requests with dispatch conflict check',
    parentScreenKey: 'TECHNICIAN_MOBILE'
  },
  {
    featureKey: 'TECHNICIAN__Quick_Update_Availability',
    moduleKey: 'TECHNICIAN',
    moduleLabel: '7. Technician',
    featureName: 'Quick Update Availability',
    description: 'Instant status override for technicians (Available, En Route, On Site, Off Duty)',
    parentScreenKey: 'TECHNICIAN_MOBILE'
  },

  // 8. LIVE MAP (4 features)
  {
    featureKey: 'LIVE_MAP__Status_Based_Live_Map',
    moduleKey: 'LIVE_MAP',
    moduleLabel: '8. Live Map',
    featureName: 'Status Based Live Map',
    description: 'Color-coded interactive map pins by Work Order status (Dispatched, En Route, On Site, Emergency)',
    parentScreenKey: 'TECHNICIAN_MOBILE'
  },
  {
    featureKey: 'LIVE_MAP__GPS_Based_Live_Map',
    moduleKey: 'LIVE_MAP',
    moduleLabel: '8. Live Map',
    featureName: 'GPS Based Live Map',
    description: 'Real-time technician vehicle GPS coordinates, speed telemetry, and last ping timestamp',
    parentScreenKey: 'TECHNICIAN_MOBILE'
  },
  {
    featureKey: 'LIVE_MAP__Technician_GPS_History',
    moduleKey: 'LIVE_MAP',
    moduleLabel: '8. Live Map',
    featureName: 'Technician GPS History',
    description: 'Breadcrumb playback of technician travel routes, stop durations, and geofence arrivals',
    parentScreenKey: 'TECHNICIAN_MOBILE'
  },
  {
    featureKey: 'LIVE_MAP__Job_Route_Map',
    moduleKey: 'LIVE_MAP',
    moduleLabel: '8. Live Map',
    featureName: 'Job Route Map',
    description: 'Optimized multi-stop driving route calculation with drive-time and distance estimates',
    parentScreenKey: 'TECHNICIAN_MOBILE'
  },

  // 9. INVENTORY (9 features)
  {
    featureKey: 'INVENTORY__Inventory_Adjustment',
    moduleKey: 'INVENTORY',
    moduleLabel: '9. Inventory',
    featureName: 'Inventory Adjustment',
    description: 'Reconcile physical stock counts, damaged items, and cycle count adjustments per warehouse/van',
    parentScreenKey: 'WORKFORCE_TECHS'
  },
  {
    featureKey: 'INVENTORY__Stock_Request',
    moduleKey: 'INVENTORY',
    moduleLabel: '9. Inventory',
    featureName: 'Stock Request',
    description: 'Create spare part requisitions for upcoming Work Orders or technician van replenishment',
    parentScreenKey: 'WORKFORCE_TECHS'
  },
  {
    featureKey: 'INVENTORY__Stock_Transfer',
    moduleKey: 'INVENTORY',
    moduleLabel: '9. Inventory',
    featureName: 'Stock Transfer',
    description: 'Inter-warehouse and warehouse-to-van stock transfer orders with transit tracking',
    parentScreenKey: 'WORKFORCE_TECHS'
  },
  {
    featureKey: 'INVENTORY__Stock_Receipt_Issue',
    moduleKey: 'INVENTORY',
    moduleLabel: '9. Inventory',
    featureName: 'Stock Receipt/Issue',
    description: 'Record GRN stock receipts from suppliers and issue parts against active Job #s',
    parentScreenKey: 'WORKFORCE_TECHS'
  },
  {
    featureKey: 'INVENTORY__Core_Return_Queue',
    moduleKey: 'INVENTORY',
    moduleLabel: '9. Inventory',
    featureName: 'Core Return Queue',
    description: 'Track defective/replaced core components (compressors, PCBs, motors) returned by technicians',
    parentScreenKey: 'WORKFORCE_TECHS'
  },
  {
    featureKey: 'INVENTORY__OEM_Parts_Queue',
    moduleKey: 'INVENTORY',
    moduleLabel: '9. Inventory',
    featureName: 'OEM Parts Queue',
    description: 'Manage warranty OEM spare part orders and manufacturer RMA replacements',
    parentScreenKey: 'WORKFORCE_TECHS'
  },
  {
    featureKey: 'INVENTORY__Part_Request_Approval_Queue',
    moduleKey: 'INVENTORY',
    moduleLabel: '9. Inventory',
    featureName: 'Part Request Approval Queue',
    description: 'Approve or reject technician spare part requisitions and high-value item requests',
    parentScreenKey: 'WORKFORCE_TECHS'
  },
  {
    featureKey: 'INVENTORY__BOQ_Approval_Queue',
    moduleKey: 'INVENTORY',
    moduleLabel: '9. Inventory',
    featureName: 'BOQ Approval Queue',
    description: 'Review and approve Bill of Quantities (BOQ) material lists for projects and installations',
    parentScreenKey: 'WORKFORCE_TECHS'
  },
  {
    featureKey: 'INVENTORY__Shipment_Queue',
    moduleKey: 'INVENTORY',
    moduleLabel: '9. Inventory',
    featureName: 'Shipment Queue',
    description: 'Track outbound part shipments, courier airway bills, and delivery confirmations',
    parentScreenKey: 'WORKFORCE_TECHS'
  },

  // 10. PROJECT (2 features)
  {
    featureKey: 'PROJECT__Create_Project',
    moduleKey: 'PROJECT',
    moduleLabel: '10. Project',
    featureName: 'Create Project',
    description: 'Create multi-site capital or MEP rollout project with budget, milestones, and linked customer',
    parentScreenKey: 'CUSTOMERS_SITES'
  },
  {
    featureKey: 'PROJECT__Manage_Projects',
    moduleKey: 'PROJECT',
    moduleLabel: '10. Project',
    featureName: 'Manage Projects',
    description: 'Track project progress, linked Work Orders, SLA adherence, and budget utilization',
    parentScreenKey: 'CUSTOMERS_SITES'
  },

  // 11. FIELDPLUS ASSIST, IOT & MOBILE APP (4 features)
  {
    featureKey: 'FSM_ASSIST__FSM_Assist_Queue',
    moduleKey: 'FSM_ASSIST',
    moduleLabel: '11. Assist, IoT & Mobile',
    featureName: 'FSM Assist Queue',
    description: 'Smart dispatch & exception assistance queue for unassigned, delayed, or SLA-at-risk jobs',
    parentScreenKey: 'COMMAND_CENTER'
  },
  {
    featureKey: 'FSM_ASSIST__IoT_Alerts',
    moduleKey: 'FSM_ASSIST',
    moduleLabel: '11. Assist, IoT & Mobile',
    featureName: 'IoT Alerts',
    description: 'Connected equipment telemetry alerts (vibration, temperature, pressure) with 1-click Auto-WO creation',
    parentScreenKey: 'COMMAND_CENTER'
  },
  {
    featureKey: 'FSM_ASSIST__Client_Portal',
    moduleKey: 'FSM_ASSIST',
    moduleLabel: '11. Assist, IoT & Mobile',
    featureName: 'Client Portal',
    description: 'Self-service customer portal for submitting service requests, tracking technician ETA, and approving quotes',
    parentScreenKey: 'CUSTOMERS_SITES'
  },
  {
    featureKey: 'FSM_ASSIST__Partner_Mobile_App',
    moduleKey: 'FSM_ASSIST',
    moduleLabel: '11. Assist, IoT & Mobile',
    featureName: 'Partner Mobile App (iOS & Android)',
    description: 'Field technician mobile app (Home, My Jobs, Open Pool, Alerts, Checklists, Parts, Digital Signature & PDF Report)',
    parentScreenKey: 'TECHNICIAN_MOBILE'
  },

  // 12. ADMINISTRATION (39 child features across 6 sub-groups)
  // 12A. Administration -> Users & Technicians (6 features)
  {
    featureKey: 'ADMIN__Contractors',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Users & Technicians',
    featureName: 'Contractors',
    description: 'Manage external 3rd-party subcontractor companies, rate cards, and compliance certificates',
    parentScreenKey: 'ROLES_PRIVILEGES'
  },
  {
    featureKey: 'ADMIN__Users',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Users & Technicians',
    featureName: 'Users',
    description: 'Create and manage enterprise web portal users, login credentials, and role assignments',
    parentScreenKey: 'ROLES_PRIVILEGES'
  },
  {
    featureKey: 'ADMIN__Technicians',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Users & Technicians',
    featureName: 'Technicians',
    description: 'Onboard field technicians, assign regions/zones, skills, hourly rates, and fleet vehicles',
    parentScreenKey: 'ROLES_PRIVILEGES'
  },
  {
    featureKey: 'ADMIN__Crews',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Users & Technicians',
    featureName: 'Crews',
    description: 'Group multiple technicians into specialized multi-person installation & maintenance crews',
    parentScreenKey: 'ROLES_PRIVILEGES'
  },
  {
    featureKey: 'ADMIN__Roles',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Users & Technicians',
    featureName: 'Roles',
    description: 'Create, clone, edit, and manage enterprise Role definitions (Super Admin, Administrator, Dispatcher, Technician, Auditor)',
    parentScreenKey: 'ROLES_PRIVILEGES'
  },
  {
    featureKey: 'ADMIN__Role_Privileges',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Users & Technicians',
    featureName: 'Role Privileges',
    description: 'Configure granular View, Add, Edit, Update, Delete & Approve permissions across all 92 application features',
    parentScreenKey: 'ROLES_PRIVILEGES'
  },

  // 12B. Administration -> Work Order (6 features)
  {
    featureKey: 'ADMIN__Work_Order_Master',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Work Order',
    featureName: 'Work Order Master',
    description: 'Configure Work Request catalog, Category, Work Type, Customer Price, Tech Cost, Duration, Auto-Schedule & Drive Time',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__SLA',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Work Order',
    featureName: 'SLA',
    description: 'Define Response & Resolution SLA timers by priority (Critical 2h/4h, High 4h/8h, Medium, Low)',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Status_Reasons',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Work Order',
    featureName: 'Status Reasons',
    description: 'Configure standardized reason codes for On Hold, Cancelled, Rescheduled, and Incomplete jobs',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Customer_Types',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Work Order',
    featureName: 'Customer Types',
    description: 'Manage customer segmentation tiers (Enterprise, Commercial, Government, Residential, VIP)',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Dynamic_Forms',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Work Order',
    featureName: 'Dynamic Forms',
    description: 'Build custom digital inspection checklists, safety forms, and mandatory photo capture fields',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Pricing_Model',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Work Order',
    featureName: 'Pricing Model',
    description: 'Configure Flat Rate, Hourly Tiered, Time & Materials, and Contract SLA pricing formulas',
    parentScreenKey: 'TENANT_COMPANIES'
  },

  // 12C. Administration -> Scheduling (7 features)
  {
    featureKey: 'ADMIN__Regions',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Scheduling',
    featureName: 'Regions',
    description: 'Define geographical operating regions (Dubai, Abu Dhabi, Ras Al Khaimah, Sharjah, Riyadh)',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Zones',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Scheduling',
    featureName: 'Zones',
    description: 'Sub-divide regions into dispatch service zones with dedicated technician coverage',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Skills',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Scheduling',
    featureName: 'Skills',
    description: 'Maintain technical competency catalog (HVAC Chiller, Low Voltage, Elevator, Plumbing, Fire Safety)',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Certifications',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Scheduling',
    featureName: 'Certifications',
    description: 'Track mandatory safety & regulatory licenses with expiry alerts',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Holidays',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Scheduling',
    featureName: 'Holidays',
    description: 'Configure public holidays and non-working calendar dates per region',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Scheduling_Preferences',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Scheduling',
    featureName: 'Scheduling Preferences',
    description: 'Configure auto-scheduler weighting (Skill Match %, Travel Distance, Workload Balance, SLA Urgency)',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Technician_Preference',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Scheduling',
    featureName: 'Technician Preference',
    description: 'Set customer-preferred or restricted technicians for specific key accounts',
    parentScreenKey: 'TENANT_COMPANIES'
  },

  // 12D. Administration -> Email & SMS (3 features)
  {
    featureKey: 'ADMIN__Auto_SMS_Templates',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Email & SMS',
    featureName: 'Auto SMS Templates',
    description: 'Configure automated SMS templates for Job Scheduled, Technician En Route, Security PIN, and Job Completed',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Auto_Email_Templates',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Email & SMS',
    featureName: 'Auto Email Templates',
    description: 'Design HTML email templates with dynamic merge tags ({{WO_NUMBER}}, {{CUSTOMER_NAME}}, {{ETA}})',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Auto_Messaging_Template',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Email & SMS',
    featureName: 'Auto Messaging Template',
    description: 'Configure WhatsApp & push notification templates for customer and technician updates',
    parentScreenKey: 'TENANT_COMPANIES'
  },

  // 12E. Administration -> Inventory (7 features)
  {
    featureKey: 'ADMIN__Brand',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Inventory',
    featureName: 'Brand',
    description: 'Maintain equipment and spare part manufacturer brands (Carrier, Daikin, Trane, Honeywell, Siemens)',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Model',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Inventory',
    featureName: 'Model',
    description: 'Maintain equipment model numbers, technical specs, and compatible spare parts',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Warehouse',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Inventory',
    featureName: 'Warehouse',
    description: 'Configure central regional warehouses, branch depots, and mobile technician service vans',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Location',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Inventory',
    featureName: 'Location',
    description: 'Define storage aisles, zones, and racking locations inside each warehouse',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Bin',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Inventory',
    featureName: 'Bin',
    description: 'Manage shelf bin codes, min/max reorder points, and barcode labels',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Parts',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Inventory',
    featureName: 'Parts',
    description: 'Master Spare Parts catalog with SKU, unit cost, customer selling price, warranty status, and stock levels',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Part_Category',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Inventory',
    featureName: 'Part Category',
    description: 'Classify parts into Compressors, Filters, Sensors, Refrigerants, Electrical, and Consumables',
    parentScreenKey: 'TENANT_COMPANIES'
  },

  // 12F. Administration -> Setup (11 features)
  {
    featureKey: 'ADMIN__Company_Master',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Setup',
    featureName: 'Company Master',
    description: 'Multi-tenant Company Master configuration, branding, tax registration, and subscription plan limits',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__System_Settings',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Setup',
    featureName: 'System Settings',
    description: 'Global currency, timezone, date format, numbering sequences (WO#, Job#, Quote#), and map provider keys',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Event_Trigger',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Setup',
    featureName: 'Event Trigger',
    description: 'Configure webhook and event-driven automation rules on Work Order status changes',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Custom_Fields',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Setup',
    featureName: 'Custom Fields',
    description: 'Add user-defined custom fields to Customers, Equipments, Work Orders, and Invoices',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Custom_View',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Setup',
    featureName: 'Custom View',
    description: 'Configure saved grid column layouts and default filters per role',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Client_Portal_Logins',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Setup',
    featureName: 'Client Portal Logins',
    description: 'Provision and manage external customer login accounts for the Client Self-Service Portal',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Tax_Master',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Setup',
    featureName: 'Tax Master',
    description: 'Configure VAT / GST / Sales Tax rates (e.g., UAE 5% VAT) for quotes, work orders, and invoices',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Zip_Codes',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Setup',
    featureName: 'Zip Codes',
    description: 'Map postal / zip codes and Makani numbers to dispatch regions and zones',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Import_Master_Data',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Setup',
    featureName: 'Import Master Data',
    description: 'Bulk CSV/Excel import wizard for Customers, Locations, Equipments, Parts, and Work Order Master',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Work_Flow',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Setup',
    featureName: 'Work Flow',
    description: 'Configure state-machine transition rules, mandatory approvals, and SLA escalation workflows',
    parentScreenKey: 'TENANT_COMPANIES'
  },
  {
    featureKey: 'ADMIN__Security_Policy',
    moduleKey: 'ADMINISTRATION',
    moduleLabel: '12. Administration',
    subGroup: 'Setup',
    featureName: 'Security Policy',
    description: 'Password complexity, session timeout, MFA enforcement, IP allowlisting, and SQL RLS tenant isolation',
    parentScreenKey: 'ARCHITECTURE_RLS'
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

export function buildFeaturePermissionsForRole(
  roleType: 'SUPER_ADMIN' | 'STORE_ADMIN' | 'DISPATCHER' | 'TECHNICIAN' | 'AUDITOR' | 'CUSTOM',
  screenPerms?: Record<ScreenKey, ScreenPermission>
): Record<string, FeaturePermission> {
  const map: Record<string, FeaturePermission> = {};

  for (const feat of VIDEO_FEATURE_CATALOG) {
    if (roleType === 'SUPER_ADMIN' || roleType === 'STORE_ADMIN') {
      map[feat.featureKey] = {
        featureKey: feat.featureKey,
        featureName: feat.featureName,
        moduleKey: feat.moduleKey,
        subGroup: feat.subGroup,
        view: true,
        add: true,
        edit: true,
        update: true,
        delete: true,
        exportApprove: true
      };
    } else if (roleType === 'DISPATCHER') {
      const isOperational = [
        'HOME',
        'CUSTOMER',
        'QUOTE',
        'WORK_ORDER',
        'PM',
        'DISPATCH',
        'TECHNICIAN',
        'LIVE_MAP',
        'INVENTORY',
        'PROJECT',
        'FSM_ASSIST'
      ].includes(feat.moduleKey);
      const isAdminSchedOrWo =
        feat.moduleKey === 'ADMINISTRATION' &&
        (feat.subGroup === 'Scheduling' || feat.subGroup === 'Work Order');

      map[feat.featureKey] = {
        featureKey: feat.featureKey,
        featureName: feat.featureName,
        moduleKey: feat.moduleKey,
        subGroup: feat.subGroup,
        view: isOperational || isAdminSchedOrWo,
        add: isOperational,
        edit: isOperational,
        update: isOperational || isAdminSchedOrWo,
        delete: feat.moduleKey === 'DISPATCH' || feat.moduleKey === 'WORK_ORDER',
        exportApprove: isOperational
      };
    } else if (roleType === 'TECHNICIAN') {
      const isTechModule = ['HOME', 'TECHNICIAN', 'LIVE_MAP', 'FSM_ASSIST'].includes(feat.moduleKey);
      const isWoView =
        feat.moduleKey === 'WORK_ORDER' &&
        ['Manage Work Orders', 'Work Order Details', 'Technician Job Details (SLA Clocks)'].includes(
          feat.featureName
        );
      const isTechInv =
        feat.moduleKey === 'INVENTORY' &&
        ['Stock Request', 'Stock Receipt/Issue', 'Core Return Queue', 'OEM Parts Queue'].includes(
          feat.featureName
        );
      const allowed = isTechModule || isWoView || isTechInv;

      map[feat.featureKey] = {
        featureKey: feat.featureKey,
        featureName: feat.featureName,
        moduleKey: feat.moduleKey,
        subGroup: feat.subGroup,
        view: allowed,
        add: isTechInv || feat.featureName === 'Partner Mobile App (iOS & Android)',
        edit: allowed && feat.moduleKey !== 'HOME',
        update: allowed,
        delete: false,
        exportApprove: false
      };
    } else if (roleType === 'AUDITOR') {
      const isInventory = feat.moduleKey === 'INVENTORY';
      const isViewable = feat.moduleKey !== 'ADMINISTRATION' || feat.featureName === 'Security Policy';
      map[feat.featureKey] = {
        featureKey: feat.featureKey,
        featureName: feat.featureName,
        moduleKey: feat.moduleKey,
        subGroup: feat.subGroup,
        view: isViewable,
        add: isInventory,
        edit: isInventory,
        update: isInventory,
        delete: false,
        exportApprove: true
      };
    } else {
      const parentPerm = screenPerms?.[feat.parentScreenKey];
      map[feat.featureKey] = {
        featureKey: feat.featureKey,
        featureName: feat.featureName,
        moduleKey: feat.moduleKey,
        subGroup: feat.subGroup,
        view: parentPerm ? parentPerm.view : true,
        add: parentPerm ? parentPerm.add : false,
        edit: parentPerm ? parentPerm.edit : false,
        update: parentPerm ? parentPerm.update : false,
        delete: parentPerm ? parentPerm.delete : false,
        exportApprove: parentPerm ? parentPerm.view : false
      };
    }
  }

  return map;
}

export const INITIAL_ROLES: RoleDefinition[] = [
  {
    id: 'ROLE_SUPER_ADMIN',
    code: 'SUPER_ADMIN',
    name: 'Admin FieldPlus (Super Admin)',
    description:
      'Full platform-wide administrator with unrestricted access to all 11 primary modules, all 92 video submenus & features, Administration trees, Role Privileges, and Tenant Companies.',
    isSystem: true,
    isSuperAdmin: true,
    createdAt: '2026-01-01T00:00:00Z',
    permissions: buildPermissions({
      COMMAND_CENTER: [true, true, true, true, true],
      CUSTOMERS_SITES: [true, true, true, true, true],
      WORK_ORDERS: [true, true, true, true, true],
      DISPATCH_BOARD: [true, true, true, true, true],
      TECHNICIAN_MOBILE: [true, true, true, true, true],
      WORKFORCE_TECHS: [true, true, true, true, true],
      ROLES_PRIVILEGES: [true, true, true, true, true],
      TENANT_COMPANIES: [true, true, true, true, true],
      ARCHITECTURE_RLS: [true, true, true, true, true]
    }),
    featurePermissions: buildFeaturePermissionsForRole('SUPER_ADMIN')
  },
  {
    id: 'ROLE_STORE_ADMIN',
    code: 'STORE_ADMIN',
    name: 'Administrator (All Menus Enabled)',
    description:
      'Enterprise Administrator with full access across all 11 side-menu modules and all 92 features: Home, Customer, Quote, Work Order, PM, Dispatch, Technician, Live Map, Inventory, Project, Assist/IoT, and Administration.',
    isSystem: true,
    isSuperAdmin: true,
    createdAt: '2026-01-01T00:00:00Z',
    permissions: buildPermissions({
      COMMAND_CENTER: [true, true, true, true, true],
      CUSTOMERS_SITES: [true, true, true, true, true],
      WORK_ORDERS: [true, true, true, true, true],
      DISPATCH_BOARD: [true, true, true, true, true],
      TECHNICIAN_MOBILE: [true, true, true, true, true],
      WORKFORCE_TECHS: [true, true, true, true, true],
      ROLES_PRIVILEGES: [true, true, true, true, true],
      TENANT_COMPANIES: [true, true, true, true, true],
      ARCHITECTURE_RLS: [true, true, true, true, true]
    }),
    featurePermissions: buildFeaturePermissionsForRole('STORE_ADMIN')
  },
  {
    id: 'ROLE_DISPATCHER',
    code: 'DISPATCHER',
    name: 'Operations Dispatcher',
    description:
      'Manages Dispatch Board, Bulk Scheduling/Completion/Cancellation Queues, Approval Queues, Work Orders, PM Schedules, Technician Availability, Live Maps, and Scheduling Setup.',
    isSystem: true,
    isSuperAdmin: false,
    createdAt: '2026-01-01T00:00:00Z',
    permissions: buildPermissions({
      COMMAND_CENTER: [true, false, false, true, false],
      CUSTOMERS_SITES: [true, true, true, true, false],
      WORK_ORDERS: [true, true, true, true, false],
      DISPATCH_BOARD: [true, true, true, true, true],
      TECHNICIAN_MOBILE: [true, false, true, true, false],
      WORKFORCE_TECHS: [true, true, false, true, false],
      ROLES_PRIVILEGES: [false, false, false, false, false],
      TENANT_COMPANIES: [true, false, true, true, false],
      ARCHITECTURE_RLS: [true, false, false, false, false]
    }),
    featurePermissions: buildFeaturePermissionsForRole('DISPATCHER')
  },
  {
    id: 'ROLE_TECHNICIAN',
    code: 'TECHNICIAN',
    name: 'Field Service Technician',
    description:
      'Field partner executing assigned jobs via Technician Jobs & Mobile App: updates En Route / On Site / Completed status, Knowledge Centre, Parts, Checklists, and Service Reports.',
    isSystem: true,
    isSuperAdmin: false,
    createdAt: '2026-01-01T00:00:00Z',
    permissions: buildPermissions({
      COMMAND_CENTER: [true, false, false, false, false],
      CUSTOMERS_SITES: [true, false, false, false, false],
      WORK_ORDERS: [true, false, false, true, false],
      DISPATCH_BOARD: [false, false, false, false, false],
      TECHNICIAN_MOBILE: [true, true, true, true, false],
      WORKFORCE_TECHS: [true, true, false, false, false],
      ROLES_PRIVILEGES: [false, false, false, false, false],
      TENANT_COMPANIES: [false, false, false, false, false],
      ARCHITECTURE_RLS: [false, false, false, false, false]
    }),
    featurePermissions: buildFeaturePermissionsForRole('TECHNICIAN')
  },
  {
    id: 'ROLE_AUDITOR',
    code: 'AUDITOR',
    name: 'Inventory & Compliance Auditor',
    description:
      'Read-and-audit access across operational queues, Inventory/BOQ/Shipment queues, SLA logs, V1 wireframes, and SQL Server security audit trails.',
    isSystem: false,
    isSuperAdmin: false,
    createdAt: '2026-02-15T00:00:00Z',
    permissions: buildPermissions({
      COMMAND_CENTER: [true, false, false, false, false],
      CUSTOMERS_SITES: [true, false, false, false, false],
      WORK_ORDERS: [true, false, false, false, false],
      DISPATCH_BOARD: [true, false, false, false, false],
      TECHNICIAN_MOBILE: [true, false, false, false, false],
      WORKFORCE_TECHS: [true, true, true, true, false],
      ROLES_PRIVILEGES: [false, false, false, false, false],
      TENANT_COMPANIES: [false, false, false, false, false],
      ARCHITECTURE_RLS: [true, false, false, false, false]
    }),
    featurePermissions: buildFeaturePermissionsForRole('AUDITOR')
  }
];

export const INITIAL_WORK_ORDER_MASTER: WorkOrderMasterItem[] = [
  {
    id: 1,
    tenantId: 1001,
    category: 'Installation',
    workType: 'AC System Installation',
    workRequest: 'Vent hood',
    workGroup: 'Field Technician',
    priceToCustomer: 10.0,
    technicianCost: 5.0,
    pricingUnit: 'Each',
    durationDays: 0,
    durationHours: 1,
    durationMins: 30,
    durationLabel: '1Hour 30Mins',
    scheduling: 'Automatic',
    autoAccept: true,
    addDriveTime: true,
    isCrewJob: false,
    status: 'Active'
  },
  {
    id: 2,
    tenantId: 1001,
    category: 'Installation',
    workType: 'AC System Installation',
    workRequest: 'AC System Installation',
    workGroup: 'Field Technician',
    priceToCustomer: 250.0,
    technicianCost: 75.0,
    pricingUnit: 'Each',
    durationDays: 0,
    durationHours: 1,
    durationMins: 30,
    durationLabel: '1Hour 30Mins',
    scheduling: 'Automatic',
    autoAccept: true,
    addDriveTime: true,
    isCrewJob: false,
    status: 'Active'
  },
  {
    id: 3,
    tenantId: 1001,
    category: 'Installation',
    workType: 'Ventilator Unit Installation',
    workRequest: 'Ventilator Unit Installation',
    workGroup: 'Field Technician',
    priceToCustomer: 250.0,
    technicianCost: 50.0,
    pricingUnit: 'Each',
    durationDays: 0,
    durationHours: 1,
    durationMins: 30,
    durationLabel: '1Hour 30Mins',
    scheduling: 'Automatic',
    autoAccept: true,
    addDriveTime: true,
    isCrewJob: false,
    status: 'Active'
  },
  {
    id: 4,
    tenantId: 1001,
    category: 'Audit',
    workType: 'Network Audit',
    workRequest: 'Network Security Audit',
    workGroup: 'Field Technician',
    priceToCustomer: 155.0,
    technicianCost: 45.0,
    pricingUnit: 'Each',
    durationDays: 0,
    durationHours: 1,
    durationMins: 15,
    durationLabel: '1Hour 15Mins',
    scheduling: 'Automatic',
    autoAccept: true,
    addDriveTime: true,
    isCrewJob: false,
    status: 'Active'
  },
  {
    id: 5,
    tenantId: 1001,
    category: 'Configuration',
    workType: 'Device Configuration',
    workRequest: 'Configuration of Network Switch',
    workGroup: 'Field Technician',
    priceToCustomer: 300.0,
    technicianCost: 90.0,
    pricingUnit: 'Each',
    durationDays: 0,
    durationHours: 1,
    durationMins: 30,
    durationLabel: '1Hour 30Mins',
    scheduling: 'Automatic',
    autoAccept: true,
    addDriveTime: true,
    isCrewJob: false,
    status: 'Active'
  },
  {
    id: 6,
    tenantId: 1001,
    category: 'Configuration',
    workType: 'Network Configuration',
    workRequest: 'SD-WAN Router Configuration',
    workGroup: 'Field Technician',
    priceToCustomer: 450.0,
    technicianCost: 130.0,
    pricingUnit: 'Each',
    durationDays: 0,
    durationHours: 1,
    durationMins: 45,
    durationLabel: '1Hour 45Mins',
    scheduling: 'Automatic',
    autoAccept: true,
    addDriveTime: true,
    isCrewJob: false,
    status: 'Active'
  },
  {
    id: 7,
    tenantId: 1001,
    category: 'Connectivity Services',
    workType: 'New Connectivity',
    workRequest: 'Wireless Local Area Network (WLAN)',
    workGroup: 'Field Technician',
    priceToCustomer: 255.0,
    technicianCost: 80.0,
    pricingUnit: 'Each',
    durationDays: 0,
    durationHours: 1,
    durationMins: 0,
    durationLabel: '1Hour 0Mins',
    scheduling: 'Automatic',
    autoAccept: true,
    addDriveTime: true,
    isCrewJob: false,
    status: 'Active'
  },
  {
    id: 8,
    tenantId: 1001,
    category: 'Customer Service',
    workType: 'Maintenance',
    workRequest: 'Equipment Maintenance',
    workGroup: 'Field Technician',
    priceToCustomer: 185.0,
    technicianCost: 60.0,
    pricingUnit: 'Each',
    durationDays: 0,
    durationHours: 1,
    durationMins: 30,
    durationLabel: '1Hour 30Mins',
    scheduling: 'Automatic',
    autoAccept: false,
    addDriveTime: true,
    isCrewJob: false,
    status: 'Active'
  },
  {
    id: 9,
    tenantId: 1001,
    category: 'Customer Service',
    workType: 'Repair',
    workRequest: 'Gateway Installation',
    workGroup: 'In House Technician',
    priceToCustomer: 100.0,
    technicianCost: 35.0,
    pricingUnit: 'Each',
    durationDays: 0,
    durationHours: 1,
    durationMins: 15,
    durationLabel: '1Hour 15Mins',
    scheduling: 'Automatic',
    autoAccept: true,
    addDriveTime: false,
    isCrewJob: false,
    status: 'Active'
  },
  {
    id: 10,
    tenantId: 1001,
    category: 'Inspection',
    workType: 'Field Inspection',
    workRequest: 'Router Installation',
    workGroup: 'Field Technician',
    priceToCustomer: 220.0,
    technicianCost: 70.0,
    pricingUnit: 'Each',
    durationDays: 0,
    durationHours: 1,
    durationMins: 15,
    durationLabel: '1Hour 15Mins',
    scheduling: 'Manual',
    autoAccept: false,
    addDriveTime: true,
    isCrewJob: false,
    status: 'Active'
  }
];

export const TENANTS: Tenant[] = [
  {
    id: 1001,
    code: 'FIELDPLUS-GRID',
    name: 'FieldPlus Grid Operations (UAE & Global)',
    industry: 'Enterprise Field Service, HVAC & Telecom Infrastructure',
    plan: 'ENTERPRISE',
    maxTechnicians: 150,
    primaryColor: '#283891',
    contactEmail: 'admin@fieldplusgrid.com',
    city: 'Ras Al Khaimah, AE',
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
  {
    id: 2001,
    tenantId: 1001,
    name: 'Admin FieldPlus',
    email: 'prakash.superadmin@fieldplus.io',
    phone: '+971-50-555-0100',
    roleId: 'ROLE_SUPER_ADMIN',
    roleName: 'Super Administrator',
    status: 'ACTIVE'
  },
  {
    id: 2002,
    tenantId: 1001,
    name: 'Sarah Jenkins',
    email: 'sarah.admin@fieldplus.io',
    phone: '+971-50-555-0102',
    roleId: 'ROLE_STORE_ADMIN',
    roleName: 'Store / Company Admin',
    status: 'ACTIVE'
  },
  {
    id: 2007,
    tenantId: 1001,
    name: 'Ryan Miller',
    email: 'ryan.dispatch@fieldplus.io',
    phone: '+971-50-555-0109',
    roleId: 'ROLE_DISPATCHER',
    roleName: 'Operations Dispatcher',
    status: 'ACTIVE'
  },
  {
    id: 2003,
    tenantId: 1001,
    name: 'Jack Smith',
    email: 'jack.smith@fieldplustech.com',
    phone: '+971-55-890-1001',
    roleId: 'ROLE_TECHNICIAN',
    roleName: 'Field Service Technician',
    technicianId: 1,
    status: 'ACTIVE'
  },
  {
    id: 2004,
    tenantId: 1001,
    name: 'Mark',
    email: 'mark@fieldplustech.com',
    phone: '+971-55-890-1002',
    roleId: 'ROLE_TECHNICIAN',
    roleName: 'Field Service Technician',
    technicianId: 2,
    status: 'ACTIVE'
  },
  {
    id: 2008,
    tenantId: 1001,
    name: 'Thomas',
    email: 'thomas@fieldplustech.com',
    phone: '+971-55-890-1003',
    roleId: 'ROLE_TECHNICIAN',
    roleName: 'Field Service Technician',
    technicianId: 3,
    status: 'ACTIVE'
  },
  {
    id: 2012,
    tenantId: 1001,
    name: 'Tahir',
    email: 'tahir@fieldplustech.com',
    phone: '+971-55-890-1004',
    roleId: 'ROLE_TECHNICIAN',
    roleName: 'Field Service Technician',
    technicianId: 7,
    status: 'ACTIVE'
  },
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
    name: "Liam O'Connor",
    email: 'liam.o@apexindustrial.com',
    phone: '+1-206-555-0244',
    roleId: 'ROLE_TECHNICIAN',
    roleName: 'Field Service Technician',
    technicianId: 5,
    status: 'ACTIVE'
  },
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
  {
    id: 1,
    tenantId: 1001,
    code: '91770',
    companyName: 'KEO',
    contactName: 'KEO Operations Manager',
    phone: '9665896321',
    mobilePhone: '+971-50-896-3210',
    email: 'keo@gmail.com',
    customerType: 'Business',
    region: 'RAK',
    zone: 'Z01',
    timeZone: 'Gulf Standard Time',
    projectName: 'RAK Infrastructure & HVAC Modernization',
    slaName: 'Enterprise Priority SLA (2h Response / 8h Resolution)',
    preferredContact: 'Email',
    vendorName: 'FieldPlus Tech',
    specialInstructions: 'Report to Main Engineering Gate in Ras Al Khaimah with ID badge.',
    equipments: [
      {
        id: 'EQ-KEO-01',
        name: 'Industrial Rooftop AC System #1',
        brand: 'Daikin',
        model: 'VRV-IV-X200',
        serialNumber: 'SN-DK-998120',
        tagNumber: 'TAG-KEO-AC01',
        warrantyStatus: 'In Warranty',
        installedDate: '2024-01-15'
      },
      {
        id: 'EQ-KEO-02',
        name: 'Commercial Exhaust Vent Hood Unit',
        brand: 'Carrier',
        model: 'VH-PRO-900',
        serialNumber: 'SN-CR-441209',
        tagNumber: 'TAG-KEO-VH02',
        warrantyStatus: 'In Warranty',
        installedDate: '2024-02-10'
      },
      {
        id: 'EQ-KEO-03',
        name: 'Core SD-WAN Security Gateway',
        brand: 'Cisco',
        model: 'Meraki-MX250',
        serialNumber: 'SN-CS-882104',
        tagNumber: 'TAG-KEO-NW03',
        warrantyStatus: 'In Warranty',
        installedDate: '2024-03-01'
      }
    ]
  },
  {
    id: 2,
    tenantId: 1001,
    code: '91806',
    companyName: 'Al Nuaimi Group',
    contactName: 'Tariq Al Nuaimi',
    phone: '0589764312',
    mobilePhone: '+971-58-976-4312',
    email: 'algroup@gmail.com',
    customerType: 'Business',
    region: 'RAK',
    zone: 'Z01',
    timeZone: 'Gulf Standard Time',
    projectName: 'Al Nuaimi Commercial Towers',
    slaName: 'Gold Commercial SLA',
    preferredContact: 'Phone',
    vendorName: 'FieldPlus Tech',
    specialInstructions: 'Call site supervisor 15 mins prior to arrival.',
    equipments: [
      {
        id: 'EQ-ANG-01',
        name: 'High-Capacity Ventilator Unit',
        brand: 'Trane',
        model: 'TR-VENT-500',
        serialNumber: 'SN-TR-551920',
        tagNumber: 'TAG-ANG-VT01',
        warrantyStatus: 'In Warranty',
        installedDate: '2024-01-22'
      }
    ]
  },
  {
    id: 3,
    tenantId: 1001,
    code: '91660',
    companyName: 'Julphar Gulf Pharma',
    contactName: 'Dr. Hassan Al Zaabi',
    phone: '0565884562',
    mobilePhone: '+971-56-588-4562',
    email: 'jgp@gmail.com',
    customerType: 'Business',
    region: 'RAK',
    zone: 'Z01',
    timeZone: 'Gulf Standard Time',
    projectName: 'Pharma Cleanroom HVAC & Telemetry',
    slaName: 'Critical Pharma 24x7 SLA',
    preferredContact: 'Email',
    vendorName: 'FieldPlus Tech',
    specialInstructions: 'Cleanroom gowning required in Sterile Wing B.',
    equipments: [
      {
        id: 'EQ-JGP-01',
        name: 'Cleanroom HEPA Air Handler',
        brand: 'York',
        model: 'YK-CLN-800',
        serialNumber: 'SN-YK-773190',
        tagNumber: 'TAG-JGP-AH01',
        warrantyStatus: 'In Warranty',
        installedDate: '2023-11-10'
      }
    ]
  },
  {
    id: 7,
    tenantId: 1001,
    code: '91592',
    companyName: 'Almarai',
    contactName: 'Faisal Al Saud',
    phone: '971565898945',
    mobilePhone: '+971-56-589-8945',
    email: 'almarai@gmail.com',
    customerType: 'Business',
    region: 'RAK',
    zone: 'Z01',
    timeZone: 'Gulf Standard Time',
    projectName: 'Cold Chain Distribution Hub',
    slaName: 'Cold-Chain Priority SLA',
    preferredContact: 'SMS',
    vendorName: 'FieldPlus Tech',
    equipments: []
  },
  {
    id: 8,
    tenantId: 1001,
    code: '91589',
    companyName: 'Arkan',
    contactName: 'Omar Mansoor',
    phone: '0568923564',
    mobilePhone: '+971-56-892-3564',
    email: 'arkan@gmail.com',
    customerType: 'Individual',
    region: 'RAK',
    zone: 'Z01',
    timeZone: 'Gulf Standard Time',
    projectName: 'Residential Villa Smart Cooling',
    slaName: 'Standard Residential SLA',
    preferredContact: 'Phone',
    vendorName: 'FieldPlus Tech',
    equipments: []
  },
  {
    id: 9,
    tenantId: 1001,
    code: '91544',
    companyName: 'Italfood',
    contactName: 'Marco Bellini',
    phone: '0568989562',
    mobilePhone: '+971-56-898-9562',
    email: 'italfood@gmail.com',
    customerType: 'Business',
    region: 'RAK',
    zone: 'Z01',
    timeZone: 'Gulf Standard Time',
    projectName: 'Food Processing Plant Chiller Line',
    slaName: 'Gold Commercial SLA',
    preferredContact: 'Email',
    vendorName: 'FieldPlus Tech',
    equipments: [
      {
        id: 'EQ-ITF-01',
        name: 'Blast Freezer Ammonia Compressor',
        brand: 'Bitzer',
        model: 'BZ-NH3-600',
        serialNumber: 'SN-BZ-319402',
        tagNumber: 'TAG-ITF-CF01',
        warrantyStatus: 'In Warranty',
        installedDate: '2024-04-12'
      }
    ]
  },
  {
    id: 10,
    tenantId: 1001,
    code: '91815',
    companyName: 'RAK Ceramics HQ',
    contactName: 'Eng. Rashid Al Qasimi',
    phone: '072440000',
    mobilePhone: '+971-50-440-1122',
    email: 'facilities@rakceramics.com',
    customerType: 'Business',
    region: 'RAK',
    zone: 'Z01',
    timeZone: 'Gulf Standard Time',
    projectName: 'Kiln Exhaust & Plant Chiller Upgrade',
    slaName: 'Enterprise Priority SLA (2h Response / 8h Resolution)',
    preferredContact: 'Email',
    vendorName: 'FieldPlus Tech',
    specialInstructions: 'High-temperature kiln zone — hard hat and heat-resistant PPE mandatory.',
    equipments: [
      {
        id: 'EQ-RAKC-01',
        name: 'High-Temp Kiln Exhaust Scrubbing Hood',
        brand: 'Carrier',
        model: 'VH-KILN-1200',
        serialNumber: 'SN-CR-881029',
        tagNumber: 'TAG-RAK-KH01',
        warrantyStatus: 'In Warranty',
        installedDate: '2024-02-18'
      },
      {
        id: 'EQ-RAKC-02',
        name: 'Centrifugal Water-Cooled Chiller 120TR',
        brand: 'Trane',
        model: 'CVHF-1200',
        serialNumber: 'SN-TR-662019',
        tagNumber: 'TAG-RAK-CH02',
        warrantyStatus: 'In Warranty',
        installedDate: '2023-09-05'
      }
    ]
  },
  {
    id: 11,
    tenantId: 1001,
    code: '91822',
    companyName: 'Emaar Facilities Management',
    contactName: 'Nadia Al Maktoum',
    phone: '043673333',
    mobilePhone: '+971-52-367-8899',
    email: 'fm.ops@emaar.ae',
    customerType: 'Business',
    region: 'RAK',
    zone: 'Z01',
    timeZone: 'Gulf Standard Time',
    projectName: 'Marjan Island Resort HVAC & BMS',
    slaName: 'Enterprise Priority SLA (2h Response / 8h Resolution)',
    preferredContact: 'Email',
    vendorName: 'FieldPlus Tech',
    specialInstructions: 'Coordinate with Resort Chief Engineer at Service Gate B.',
    equipments: [
      {
        id: 'EQ-EMR-01',
        name: 'District Cooling Energy Transfer Station (ETS)',
        brand: 'Siemens',
        model: 'DESIGO-PX-900',
        serialNumber: 'SN-SM-994012',
        tagNumber: 'TAG-EMR-ETS1',
        warrantyStatus: 'In Warranty',
        installedDate: '2024-05-01'
      }
    ]
  },
  {
    id: 12,
    tenantId: 1001,
    code: '91834',
    companyName: 'DP World Logistics Hub',
    contactName: 'Capt. Khalid Bin Zayed',
    phone: '048815555',
    mobilePhone: '+971-55-881-7744',
    email: 'terminal.ops@dpworld.com',
    customerType: 'Business',
    region: 'RAK',
    zone: 'Z01',
    timeZone: 'Gulf Standard Time',
    projectName: 'Saqr Port Automated Crane & Fiber Telemetry',
    slaName: 'Critical Port 24x7 SLA',
    preferredContact: 'Phone',
    vendorName: 'FieldPlus Tech',
    specialInstructions: 'Port Security Clearance Pass required 24h before arrival.',
    equipments: [
      {
        id: 'EQ-DPW-01',
        name: 'Ruggedized Industrial SD-WAN Fiber Switch',
        brand: 'Cisco',
        model: 'Catalyst-IE9300',
        serialNumber: 'SN-CS-550192',
        tagNumber: 'TAG-DPW-SW01',
        warrantyStatus: 'In Warranty',
        installedDate: '2024-03-20'
      }
    ]
  },
  {
    id: 13,
    tenantId: 1001,
    code: '91849',
    companyName: 'ADNOC Distribution',
    contactName: 'Eng. Sultan Al Dhaheri',
    phone: '026771111',
    mobilePhone: '+971-50-677-3311',
    email: 'retail.maint@adnocdistribution.ae',
    customerType: 'Business',
    region: 'RAK',
    zone: 'Z01',
    timeZone: 'Gulf Standard Time',
    projectName: 'Smart Service Station HVAC & EV Supercharger Grid',
    slaName: 'Gold Commercial SLA',
    preferredContact: 'SMS',
    vendorName: 'FieldPlus Tech',
    specialInstructions: 'Follow ADNOC HSE Lockout-Tagout (LOTO) protocol strictly.',
    equipments: [
      {
        id: 'EQ-ADN-01',
        name: 'Oasis Retail Rooftop Package AC 25TR',
        brand: 'Daikin',
        model: 'UATYQ-250',
        serialNumber: 'SN-DK-330194',
        tagNumber: 'TAG-ADN-AC01',
        warrantyStatus: 'In Warranty',
        installedDate: '2024-01-30'
      }
    ]
  },
  // Tenant 1002
  {
    id: 4,
    tenantId: 1002,
    code: 'CUST-OLYMPIC-MFG',
    companyName: 'Olympic Precision Manufacturing',
    contactName: 'Gregory Vance',
    phone: '+1-206-555-7700',
    email: 'gvance@olympicmfg.com',
    customerType: 'Business',
    region: 'NW',
    zone: 'Z02'
  },
  {
    id: 5,
    tenantId: 1002,
    code: 'CUST-AERO-DYNAMICS',
    companyName: 'Cascade AeroDynamics Corp',
    contactName: 'Hannah Abbott',
    phone: '+1-425-555-6100',
    email: 'habbott@cascadeaero.com',
    customerType: 'Business',
    region: 'NW',
    zone: 'Z02'
  },
  // Tenant 1003
  {
    id: 6,
    tenantId: 1003,
    code: 'CUST-AUSTIN-TECH',
    companyName: 'Silicon Hills Co-Working & Residences',
    contactName: 'Jason Reynolds',
    phone: '+1-512-555-9100',
    email: 'jason@siliconhills.io',
    customerType: 'Business',
    region: 'TX',
    zone: 'Z01'
  }
];

export const SITES: Site[] = [
  {
    id: 1,
    tenantId: 1001,
    customerId: 1,
    code: 'SITE-KEO-RAK1',
    siteName: 'KEO Ras Al Khaimah Main Campus',
    address: 'al street, Ras Al Khaimah',
    city: 'Ras Al Khaimah',
    state: 'Ras Al Khaimah',
    country: 'AE',
    region: 'RAK',
    zone: 'Z01',
    isPrimary: true,
    latitude: 25.7895,
    longitude: 55.9432,
    accessNotes: 'Primary Service Address (1/2) — Gate Pass via Security Desk.'
  },
  {
    id: 2,
    tenantId: 1001,
    customerId: 2,
    code: 'SITE-ANG-RAK',
    siteName: 'Al Nuaimi Group HQ Tower',
    address: 'Al Nakheel Boulevard, Ras Al Khaimah',
    city: 'Ras Al Khaimah',
    state: 'Ras Al Khaimah',
    country: 'AE',
    region: 'RAK',
    zone: 'Z01',
    isPrimary: true,
    latitude: 25.7912,
    longitude: 55.9511,
    accessNotes: 'Basement Service Bay B2.'
  },
  {
    id: 3,
    tenantId: 1001,
    customerId: 3,
    code: 'SITE-JGP-DIGDAGA',
    siteName: 'Julphar Pharmaceutical Complex',
    address: 'Airport Road, Digdaga, Ras Al Khaimah',
    city: 'Ras Al Khaimah',
    state: 'Ras Al Khaimah',
    country: 'AE',
    region: 'RAK',
    zone: 'Z01',
    isPrimary: true,
    latitude: 25.7311,
    longitude: 55.9688,
    accessNotes: 'Sterile Wing B — mandatory badge check.'
  },
  {
    id: 7,
    tenantId: 1001,
    customerId: 7,
    code: 'SITE-ALMARAI-RAK',
    siteName: 'Almarai Cold Storage Logistics Depot',
    address: 'Industrial Area 2, Ras Al Khaimah',
    city: 'Ras Al Khaimah',
    state: 'Ras Al Khaimah',
    country: 'AE',
    region: 'RAK',
    zone: 'Z01',
    isPrimary: true,
    latitude: 25.764,
    longitude: 55.972,
    accessNotes: 'Loading Dock #4.'
  },
  {
    id: 8,
    tenantId: 1001,
    customerId: 8,
    code: 'SITE-ARKAN-VILLA',
    siteName: 'Arkan Corniche Residence',
    address: 'Corniche Road, Villa 18, Ras Al Khaimah',
    city: 'Ras Al Khaimah',
    state: 'Ras Al Khaimah',
    country: 'AE',
    region: 'RAK',
    zone: 'Z01',
    isPrimary: true,
    latitude: 25.782,
    longitude: 55.938,
    accessNotes: 'Call homeowner at gate.'
  },
  {
    id: 9,
    tenantId: 1001,
    customerId: 9,
    code: 'SITE-ITALFOOD-HAMRA',
    siteName: 'Italfood Processing Facility',
    address: 'Al Hamra Industrial Zone, Ras Al Khaimah',
    city: 'Ras Al Khaimah',
    state: 'Ras Al Khaimah',
    country: 'AE',
    region: 'RAK',
    zone: 'Z01',
    isPrimary: true,
    latitude: 25.689,
    longitude: 55.785,
    accessNotes: 'Plant Engineering Entrance.'
  },
  {
    id: 10,
    tenantId: 1001,
    customerId: 10,
    code: 'SITE-RAKCER-JAZEERA',
    siteName: 'RAK Ceramics Plant 4 — Al Jazeera Al Hamra',
    address: 'Al Jazeera Al Hamra Industrial Road, Ras Al Khaimah',
    city: 'Ras Al Khaimah',
    state: 'Ras Al Khaimah',
    country: 'AE',
    region: 'RAK',
    zone: 'Z01',
    isPrimary: true,
    latitude: 25.7025,
    longitude: 55.8112,
    accessNotes: 'Report to Plant 4 Engineering Control Room.'
  },
  {
    id: 11,
    tenantId: 1001,
    customerId: 11,
    code: 'SITE-EMAAR-MARJAN',
    siteName: 'Emaar Address Marjan Island Resort',
    address: 'Al Marjan Island Boulevard, Ras Al Khaimah',
    city: 'Ras Al Khaimah',
    state: 'Ras Al Khaimah',
    country: 'AE',
    region: 'RAK',
    zone: 'Z01',
    isPrimary: true,
    latitude: 25.6761,
    longitude: 55.7438,
    accessNotes: 'FM Loading Bay — North Service Tunnel.'
  },
  {
    id: 12,
    tenantId: 1001,
    customerId: 12,
    code: 'SITE-DPW-SAQR',
    siteName: 'DP World Saqr Port Container Terminal',
    address: 'Khor Khwair Industrial Zone, Ras Al Khaimah',
    city: 'Ras Al Khaimah',
    state: 'Ras Al Khaimah',
    country: 'AE',
    region: 'RAK',
    zone: 'Z01',
    isPrimary: true,
    latitude: 25.9614,
    longitude: 56.0521,
    accessNotes: 'Gate 3 Customs & Port Operations Escort Required.'
  },
  {
    id: 13,
    tenantId: 1001,
    customerId: 13,
    code: 'SITE-ADNOC-RAK942',
    siteName: 'ADNOC Service Station #942 — Sheikh Mohammed Bin Salem Rd',
    address: 'Sheikh Mohammed Bin Salem Road, Ras Al Khaimah',
    city: 'Ras Al Khaimah',
    state: 'Ras Al Khaimah',
    country: 'AE',
    region: 'RAK',
    zone: 'Z01',
    isPrimary: true,
    latitude: 25.7542,
    longitude: 55.9184,
    accessNotes: 'Station Supervisor Permit to Work (PTW) required.'
  },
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
  {
    id: 1,
    tenantId: 1001,
    userId: 2003,
    code: 'TECH-101',
    displayName: 'Jack Smith',
    email: 'jack.smith@fieldplustech.com',
    phone: '+971-55-890-1001',
    territory: 'Ras Al Khaimah - Zone Z01',
    region: 'RAK',
    zone: 'Z01',
    vendorName: 'FieldPlus Tech',
    status: 'ON_SITE',
    skills: ['AC System Installation', 'Ventilator Unit Installation', 'Network Audit', 'Commercial Chiller'],
    lastKnownLat: 25.7895,
    lastKnownLng: 55.9432,
    lastLocationTime: '1 min ago',
    ratingAverage: 4.5,
    completedJobsCount: 148,
    currentWorkloadHours: 3.0,
    maxDailyHours: 8.0,
    hourlyRate: 140,
    vehicleInfo: 'FieldPlus Service Van #14 (RAK-89214)'
  },
  {
    id: 2,
    tenantId: 1001,
    userId: 2004,
    code: 'TECH-102',
    displayName: 'Mark',
    email: 'mark@fieldplustech.com',
    phone: '+971-55-890-1002',
    territory: 'Ras Al Khaimah - Zone Z01',
    region: 'RAK',
    zone: 'Z01',
    vendorName: 'FieldPlus Tech',
    status: 'AVAILABLE',
    skills: ['AC System Installation', 'Ventilator Unit Installation', 'Device Configuration', 'Cleanroom HVAC'],
    lastKnownLat: 25.7912,
    lastKnownLng: 55.9511,
    lastLocationTime: '4 mins ago',
    ratingAverage: 4.9,
    completedJobsCount: 112,
    currentWorkloadHours: 1.5,
    maxDailyHours: 8.0,
    hourlyRate: 135,
    vehicleInfo: 'FieldPlus Sprinter #08 (RAK-44109)'
  },
  {
    id: 3,
    tenantId: 1001,
    userId: 2008,
    code: 'TECH-103',
    displayName: 'Thomas',
    email: 'thomas@fieldplustech.com',
    phone: '+971-55-890-1003',
    territory: 'Ras Al Khaimah - Zone Z01',
    region: 'RAK',
    zone: 'Z01',
    vendorName: 'FieldPlus Tech',
    status: 'EN_ROUTE',
    skills: ['Network Configuration', 'New Connectivity', 'Cryogenic Cooling', 'AC System Installation'],
    lastKnownLat: 25.775,
    lastKnownLng: 55.948,
    lastLocationTime: 'Just now',
    ratingAverage: 4.8,
    completedJobsCount: 89,
    currentWorkloadHours: 1.5,
    maxDailyHours: 8.0,
    hourlyRate: 125,
    vehicleInfo: 'FieldPlus Transit #22 (RAK-91042)'
  },
  {
    id: 7,
    tenantId: 1001,
    userId: 2012,
    code: 'TECH-104',
    displayName: 'Tahir',
    email: 'tahir@fieldplustech.com',
    phone: '+971-55-890-1004',
    territory: 'Ras Al Khaimah - Zone Z01',
    region: 'RAK',
    zone: 'Z01',
    vendorName: 'FieldPlus Tech',
    status: 'AVAILABLE',
    skills: ['Maintenance', 'Field Inspection', 'AC System Installation', 'VRF Systems'],
    lastKnownLat: 25.764,
    lastKnownLng: 55.972,
    lastLocationTime: '6 mins ago',
    ratingAverage: 4.7,
    completedJobsCount: 64,
    currentWorkloadHours: 1.5,
    maxDailyHours: 8.0,
    hourlyRate: 120,
    vehicleInfo: 'FieldPlus Service Fleet #05 (RAK-33108)'
  },
  {
    id: 8,
    tenantId: 1001,
    userId: 2013,
    code: 'TECH-105',
    displayName: 'Khalid Al-Mansoor',
    email: 'khalid.m@fieldplustech.com',
    phone: '+971-50-712-4490',
    territory: 'Ras Al Khaimah - Zone Z01',
    region: 'RAK',
    zone: 'Z01',
    vendorName: 'FieldPlus Tech',
    status: 'ON_SITE',
    skills: ['Commercial Chiller', 'AC System Installation', 'Ventilator Unit Installation', 'BMS Telemetry'],
    lastKnownLat: 25.7025,
    lastKnownLng: 55.8112,
    lastLocationTime: '2 mins ago',
    ratingAverage: 4.92,
    completedJobsCount: 134,
    currentWorkloadHours: 4.0,
    maxDailyHours: 8.0,
    hourlyRate: 145,
    vehicleInfo: 'FieldPlus Hilux Heavy #11 (RAK-50291)'
  },
  {
    id: 9,
    tenantId: 1001,
    userId: 2014,
    code: 'TECH-106',
    displayName: 'Saeed Al-Qasimi',
    email: 'saeed.q@fieldplustech.com',
    phone: '+971-52-841-9920',
    territory: 'Ras Al Khaimah - Zone Z01',
    region: 'RAK',
    zone: 'Z01',
    vendorName: 'FieldPlus Tech',
    status: 'AVAILABLE',
    skills: ['Network Audit', 'Network Configuration', 'New Connectivity', 'Fiber Splicing'],
    lastKnownLat: 25.9614,
    lastKnownLng: 56.0521,
    lastLocationTime: '5 mins ago',
    ratingAverage: 4.85,
    completedJobsCount: 97,
    currentWorkloadHours: 2.0,
    maxDailyHours: 8.0,
    hourlyRate: 130,
    vehicleInfo: 'FieldPlus Telecom Van #19 (RAK-61904)'
  },
  {
    id: 10,
    tenantId: 1001,
    userId: 2015,
    code: 'TECH-107',
    displayName: 'Rajesh Nair',
    email: 'rajesh.n@fieldplustech.com',
    phone: '+971-56-390-7712',
    territory: 'Ras Al Khaimah - Zone Z01',
    region: 'RAK',
    zone: 'Z01',
    vendorName: 'FieldPlus Tech',
    status: 'ON_SITE',
    skills: ['Cleanroom HVAC', 'Cryogenic Cooling', 'AC System Installation', 'Maintenance'],
    lastKnownLat: 25.6761,
    lastKnownLng: 55.7438,
    lastLocationTime: '3 mins ago',
    ratingAverage: 4.94,
    completedJobsCount: 162,
    currentWorkloadHours: 5.5,
    maxDailyHours: 8.0,
    hourlyRate: 138,
    vehicleInfo: 'FieldPlus Chiller Unit #03 (RAK-77812)'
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
    displayName: "Liam O'Connor",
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
  {
    id: 1,
    tenantId: 1001,
    orderNumber: 'WO10071',
    jobNumber: '4051714',
    referenceNumber: 'REF-KEO-714',
    projectName: 'RAK Infrastructure & HVAC Modernization',
    vendorName: 'FieldPlus Tech',
    title: 'Vent Hood & AC System Installation for KEO',
    description:
      'Complete installation and air-balance commissioning of commercial Vent Hood and AC System at KEO Ras Al Khaimah Campus.',
    category: 'Installation',
    workType: 'AC System Installation',
    workRequest: 'Vent hood',
    customerId: 1,
    siteId: 1,
    requiredSkill: 'AC System Installation',
    status: 'SCHEDULED',
    authorizationStatus: 'AUTHORIZED',
    priority: 'HIGH',
    region: 'RAK',
    zone: 'Z01',
    preferredDate: '2026-10-25',
    preferredSlot: '12:30 PM - 02:00 PM',
    autoSchedule: false,
    skipEquipment: false,
    selectedEquipmentIds: ['EQ-KEO-01', 'EQ-KEO-02'],
    tasks: [
      {
        taskNumber: 1,
        jobNumber: '4051714',
        workType: 'AC System Installation',
        workRequest: 'Vent hood',
        durationDays: 0,
        durationHours: 1,
        durationMins: 30,
        durationLabel: '0d 1h 30m',
        qty: 1,
        preferredDate: '2026-10-25',
        preferredSlot: '12:30 PM - 02:00 PM',
        customField: 'Roof Bay 2'
      }
    ],
    pricingItems: [
      {
        id: 'PR-101',
        description: 'Vent hood',
        chargeTo: 'Customer & Technician',
        taskNumber: 1,
        warranty: 'No',
        unit: 'Each',
        qty: 1,
        unitPrice: 10.0,
        discount: 0,
        subTotal: 10.0
      },
      {
        id: 'PR-102',
        description: 'AC System Installation',
        chargeTo: 'Customer & Technician',
        taskNumber: 1,
        warranty: 'No',
        unit: 'Each',
        qty: 1,
        unitPrice: 250.0,
        discount: 0,
        subTotal: 250.0
      }
    ],
    vendorCostItems: [
      {
        id: 'VC-101',
        description: 'Vent hood',
        unit: 'Each',
        qty: 1,
        vendorCost: 5.0,
        adjustment: 0,
        remarks: 'Standard vendor tier',
        vendorCostAfterAdjustment: 5.0
      },
      {
        id: 'VC-102',
        description: 'AC System Installation',
        unit: 'Each',
        qty: 1,
        vendorCost: 75.0,
        adjustment: 0,
        remarks: 'Standard vendor tier',
        vendorCostAfterAdjustment: 75.0
      }
    ],
    specialInstructions: 'Ensure technician carries digital manometer and refrigerant manifold.',
    serviceNotes: 'Customer requested afternoon slot between 12:30 PM and 02:00 PM.',
    attachments: [
      {
        id: 'ATT-01',
        fileName: 'KEO_Floorplan_RAK_Sector1.pdf',
        fileType: 'application/pdf',
        uploadedBy: 'Admin FieldPlus',
        uploadedAt: '2026-10-24T10:15:00Z',
        sizeKb: 420
      }
    ],
    slaResponseHours: 6,
    slaResolutionHours: 10,
    estimatedDurationMinutes: 90,
    baseLaborPrice: 260.0,
    arrivalSecurityPin: '4829',
    travelEstimateMins: 15,
    travelDistanceMiles: 1.56,
    skillMatchScore: 100,
    createdAt: '2026-10-24T08:15:00Z',
    assignedTechnicianId: 1
  },
  {
    id: 2,
    tenantId: 1001,
    orderNumber: 'WO10076',
    jobNumber: '4051718',
    referenceNumber: 'REF-KEO-776',
    projectName: 'RAK Infrastructure & HVAC Modernization',
    vendorName: 'FieldPlus Tech',
    title: 'AC System & Ventilator Unit Installation for KEO',
    description:
      'Multi-task installation of AC System, Vent Hood, and Ventilator Unit created via 4-Step Work Order Wizard with Auto-Schedule.',
    category: 'Installation',
    workType: 'AC System Installation',
    workRequest: 'AC System Installation',
    customerId: 1,
    siteId: 1,
    requiredSkill: 'AC System Installation',
    status: 'SCHEDULED',
    authorizationStatus: 'AUTHORIZED',
    priority: 'HIGH',
    region: 'RAK',
    zone: 'Z01',
    preferredDate: '2026-10-25',
    preferredSlot: '12:30 PM - 02:00 PM',
    autoSchedule: true,
    skipEquipment: true,
    tasks: [
      {
        taskNumber: 1,
        jobNumber: '4051718',
        workType: 'AC System Installation',
        workRequest: 'Vent hood',
        durationDays: 0,
        durationHours: 1,
        durationMins: 30,
        durationLabel: '0d 1h 30m',
        qty: 1,
        preferredDate: '2026-10-25',
        preferredSlot: '12:30 PM - 02:00 PM'
      },
      {
        taskNumber: 2,
        jobNumber: '4051719',
        workType: 'AC System Installation',
        workRequest: 'AC System Installation',
        durationDays: 0,
        durationHours: 1,
        durationMins: 30,
        durationLabel: '0d 1h 30m',
        qty: 1,
        preferredDate: '2026-10-25',
        preferredSlot: '12:30 PM - 02:00 PM'
      },
      {
        taskNumber: 3,
        jobNumber: '4051720',
        workType: 'Ventilator Unit Installation',
        workRequest: 'Ventilator Unit Installation',
        durationDays: 0,
        durationHours: 1,
        durationMins: 30,
        durationLabel: '0d 1h 30m',
        qty: 1,
        preferredDate: '2026-10-25',
        preferredSlot: '12:30 PM - 02:00 PM'
      }
    ],
    pricingItems: [
      {
        id: 'PR-201',
        description: 'Vent hood',
        chargeTo: 'Customer & Technician',
        taskNumber: 1,
        warranty: 'No',
        unit: 'Each',
        qty: 1,
        unitPrice: 10.0,
        discount: 0,
        subTotal: 10.0
      },
      {
        id: 'PR-202',
        description: 'AC System Installation',
        chargeTo: 'Customer & Technician',
        taskNumber: 2,
        warranty: 'No',
        unit: 'Each',
        qty: 1,
        unitPrice: 250.0,
        discount: 0,
        subTotal: 250.0
      },
      {
        id: 'PR-203',
        description: 'Ventilator Unit Installation',
        chargeTo: 'Customer & Technician',
        taskNumber: 3,
        warranty: 'No',
        unit: 'Each',
        qty: 1,
        unitPrice: 250.0,
        discount: 0,
        subTotal: 250.0
      }
    ],
    vendorCostItems: [
      {
        id: 'VC-201',
        description: 'Ventilator Unit Installation',
        unit: 'Each',
        qty: 1,
        vendorCost: 50.0,
        adjustment: 10.0,
        remarks: 'High roof rigging adjustment',
        vendorCostAfterAdjustment: 60.0
      }
    ],
    slaResponseHours: 4,
    slaResolutionHours: 12,
    estimatedDurationMinutes: 90,
    baseLaborPrice: 510.0,
    arrivalSecurityPin: '7154',
    travelEstimateMins: 15,
    travelDistanceMiles: 0.0,
    skillMatchScore: 98,
    createdAt: '2026-10-24T09:00:00Z',
    assignedTechnicianId: 2
  },
  {
    id: 3,
    tenantId: 1001,
    orderNumber: 'WO10052',
    jobNumber: '4051694',
    referenceNumber: 'REF-KEO-052',
    projectName: 'RAK Infrastructure & HVAC Modernization',
    vendorName: 'FieldPlus Tech',
    title: 'Active Field Execution & Additional Charges for KEO',
    description:
      'Active technician job with SLA Response & Resolution countdown timers, OTP verification, and Additional Charges pricing line.',
    category: 'Installation',
    workType: 'Ventilator Unit Installation',
    workRequest: 'Ventilator Unit Installation',
    customerId: 1,
    siteId: 1,
    requiredSkill: 'Ventilator Unit Installation',
    status: 'IN_PROGRESS',
    authorizationStatus: 'AUTHORIZED',
    priority: 'CRITICAL',
    region: 'RAK',
    zone: 'Z01',
    preferredDate: '2026-10-25',
    preferredSlot: '09:00 AM - 11:00 AM',
    autoSchedule: true,
    enRouteAt: '14/06/2024 02:35 PM',
    onSiteAt: '14/06/2024 02:35 PM',
    tasks: [
      {
        taskNumber: 1,
        jobNumber: '4051694',
        workType: 'Ventilator Unit Installation',
        workRequest: 'Ventilator Unit Installation',
        durationDays: 0,
        durationHours: 1,
        durationMins: 30,
        durationLabel: '0d 1h 30m',
        qty: 1,
        preferredDate: '2026-10-25',
        preferredSlot: '09:00 AM - 11:00 AM'
      }
    ],
    pricingItems: [
      {
        id: 'PR-301',
        description: 'Vent hood',
        chargeTo: 'Customer & Technician',
        taskNumber: 1,
        warranty: 'No',
        unit: 'Each',
        qty: 1,
        unitPrice: 10.0,
        discount: 0,
        subTotal: 10.0
      },
      {
        id: 'PR-302',
        description: 'AC System Installation',
        chargeTo: 'Customer & Technician',
        taskNumber: 1,
        warranty: 'No',
        unit: 'Each',
        qty: 1,
        unitPrice: 250.0,
        discount: 0,
        subTotal: 250.0
      },
      {
        id: 'PR-303',
        description: 'Ventilator Unit Installation',
        chargeTo: 'Customer & Technician',
        taskNumber: 1,
        warranty: 'No',
        unit: 'Each',
        qty: 1,
        unitPrice: 250.0,
        discount: 0,
        subTotal: 250.0
      }
    ],
    slaResponseHours: 6,
    slaResolutionHours: 10,
    estimatedDurationMinutes: 90,
    baseLaborPrice: 510.0,
    arrivalSecurityPin: '9312',
    travelEstimateMins: 15,
    travelDistanceMiles: 1.56,
    skillMatchScore: 100,
    createdAt: '2026-10-24T09:10:00Z',
    assignedTechnicianId: 1
  },
  {
    id: 4,
    tenantId: 1001,
    orderNumber: 'WO10045',
    jobNumber: '4051687',
    referenceNumber: 'REF-JGP-045',
    projectName: 'Pharma Cleanroom HVAC & Telemetry',
    vendorName: 'FieldPlus Tech',
    title: 'SD-WAN Router & Cleanroom Network Configuration',
    description:
      'Configure redundant SD-WAN Router and Network Switch for Julphar Gulf Pharma Sterile Wing telemetry.',
    category: 'Configuration',
    workType: 'Network Configuration',
    workRequest: 'SD-WAN Router Configuration',
    customerId: 3,
    siteId: 3,
    requiredSkill: 'Network Configuration',
    status: 'EN_ROUTE',
    authorizationStatus: 'AUTHORIZED',
    priority: 'CRITICAL',
    region: 'RAK',
    zone: 'Z01',
    preferredDate: '2026-10-25',
    preferredSlot: '10:00 AM - 12:00 PM',
    enRouteAt: '14/06/2024 02:40 PM',
    tasks: [
      {
        taskNumber: 1,
        jobNumber: '4051687',
        workType: 'Network Configuration',
        workRequest: 'SD-WAN Router Configuration',
        durationDays: 0,
        durationHours: 1,
        durationMins: 45,
        durationLabel: '0d 1h 45m',
        qty: 1,
        preferredDate: '2026-10-25',
        preferredSlot: '10:00 AM - 12:00 PM'
      }
    ],
    pricingItems: [
      {
        id: 'PR-401',
        description: 'SD-WAN Router Configuration',
        chargeTo: 'Customer & Technician',
        taskNumber: 1,
        warranty: 'No',
        unit: 'Each',
        qty: 1,
        unitPrice: 450.0,
        discount: 0,
        subTotal: 450.0
      }
    ],
    slaResponseHours: 2,
    slaResolutionHours: 6,
    estimatedDurationMinutes: 105,
    baseLaborPrice: 450.0,
    arrivalSecurityPin: '3318',
    travelEstimateMins: 11,
    travelDistanceMiles: 3.6,
    skillMatchScore: 96,
    createdAt: '2026-10-24T09:30:00Z',
    assignedTechnicianId: 3
  },
  {
    id: 5,
    tenantId: 1001,
    orderNumber: 'WO10004',
    jobNumber: '4051610',
    referenceNumber: 'REF-KEO-004',
    projectName: 'RAK Infrastructure & HVAC Modernization',
    vendorName: 'FieldPlus Tech',
    title: 'Customer Portal Work Order Request — Network Security Audit',
    description:
      'Submitted by customer KEO via Customer Self-Service Portal. Awaiting dispatcher authorization in Authorize Customer Work Orders queue.',
    category: 'Audit',
    workType: 'Network Audit',
    workRequest: 'Network Security Audit',
    customerId: 1,
    siteId: 1,
    requiredSkill: 'Network Audit',
    status: 'NEW',
    authorizationStatus: 'PENDING',
    priority: 'HIGH',
    region: 'RAK',
    zone: 'Z01',
    preferredDate: '2026-10-26',
    preferredSlot: '09:00 AM - 11:00 AM',
    tasks: [
      {
        taskNumber: 1,
        jobNumber: '4051610',
        workType: 'Network Audit',
        workRequest: 'Network Security Audit',
        durationDays: 0,
        durationHours: 1,
        durationMins: 15,
        durationLabel: '0d 1h 15m',
        qty: 1,
        preferredDate: '2026-10-26',
        preferredSlot: '09:00 AM - 11:00 AM'
      }
    ],
    pricingItems: [
      {
        id: 'PR-501',
        description: 'Network Security Audit',
        chargeTo: 'Customer & Technician',
        taskNumber: 1,
        warranty: 'No',
        unit: 'Each',
        qty: 1,
        unitPrice: 155.0,
        discount: 0,
        subTotal: 155.0
      }
    ],
    slaResponseHours: 4,
    slaResolutionHours: 18,
    estimatedDurationMinutes: 75,
    baseLaborPrice: 155.0,
    arrivalSecurityPin: '6405',
    travelEstimateMins: 15,
    travelDistanceMiles: 1.56,
    skillMatchScore: 94,
    createdAt: '2026-10-24T10:00:00Z'
  },
  {
    id: 9,
    tenantId: 1001,
    orderNumber: 'WO10075',
    jobNumber: '4051715',
    referenceNumber: 'REF-ANG-075',
    projectName: 'Al Nuaimi Commercial Towers',
    vendorName: 'FieldPlus Tech',
    title: 'Wireless Local Area Network (WLAN) & Switch Setup',
    description:
      'Customer work order from Al Nuaimi Group awaiting authorization & technician scheduling.',
    category: 'Connectivity Services',
    workType: 'New Connectivity',
    workRequest: 'Wireless Local Area Network (WLAN)',
    customerId: 2,
    siteId: 2,
    requiredSkill: 'New Connectivity',
    status: 'NEW',
    authorizationStatus: 'PENDING',
    priority: 'MEDIUM',
    region: 'RAK',
    zone: 'Z01',
    preferredDate: '2026-10-26',
    preferredSlot: '02:00 PM - 04:00 PM',
    tasks: [
      {
        taskNumber: 1,
        jobNumber: '4051715',
        workType: 'New Connectivity',
        workRequest: 'Wireless Local Area Network (WLAN)',
        durationDays: 0,
        durationHours: 1,
        durationMins: 0,
        durationLabel: '0d 1h 0m',
        qty: 1,
        preferredDate: '2026-10-26',
        preferredSlot: '02:00 PM - 04:00 PM'
      }
    ],
    pricingItems: [
      {
        id: 'PR-901',
        description: 'Wireless Local Area Network (WLAN)',
        chargeTo: 'Customer & Technician',
        taskNumber: 1,
        warranty: 'No',
        unit: 'Each',
        qty: 1,
        unitPrice: 255.0,
        discount: 0,
        subTotal: 255.0
      }
    ],
    slaResponseHours: 8,
    slaResolutionHours: 24,
    estimatedDurationMinutes: 60,
    baseLaborPrice: 255.0,
    arrivalSecurityPin: '5190',
    travelEstimateMins: 15,
    travelDistanceMiles: 2.1,
    skillMatchScore: 95,
    createdAt: '2026-10-24T10:30:00Z'
  },
  {
    id: 10,
    tenantId: 1001,
    orderNumber: 'WO10078',
    jobNumber: '4051722',
    referenceNumber: 'REF-RAKC-078',
    projectName: 'Kiln Exhaust & Plant Chiller Upgrade',
    vendorName: 'FieldPlus Tech',
    title: 'Kiln Exhaust Hood & 120TR Centrifugal Chiller Overhaul',
    description:
      'Complete inspection, impeller balancing, and exhaust hood airflow calibration at RAK Ceramics Plant 4.',
    category: 'Installation',
    workType: 'AC System Installation',
    workRequest: 'AC System Installation',
    customerId: 10,
    siteId: 10,
    requiredSkill: 'AC System Installation',
    status: 'ON_SITE',
    authorizationStatus: 'AUTHORIZED',
    priority: 'HIGH',
    region: 'RAK',
    zone: 'Z01',
    preferredDate: '2026-10-25',
    preferredSlot: '08:00 AM - 11:00 AM',
    enRouteAt: '14/06/2024 08:10 AM',
    onSiteAt: '14/06/2024 08:30 AM',
    selectedEquipmentIds: ['EQ-RAKC-01', 'EQ-RAKC-02'],
    tasks: [
      {
        taskNumber: 1,
        jobNumber: '4051722',
        workType: 'AC System Installation',
        workRequest: 'AC System Installation',
        durationDays: 0,
        durationHours: 2,
        durationMins: 0,
        durationLabel: '0d 2h 0m',
        qty: 1,
        preferredDate: '2026-10-25',
        preferredSlot: '08:00 AM - 11:00 AM'
      }
    ],
    pricingItems: [
      {
        id: 'PR-1001',
        description: 'AC System Installation',
        chargeTo: 'Customer & Technician',
        taskNumber: 1,
        warranty: 'Yes',
        unit: 'Each',
        qty: 1,
        unitPrice: 650.0,
        discount: 0,
        subTotal: 650.0
      }
    ],
    slaResponseHours: 2,
    slaResolutionHours: 8,
    estimatedDurationMinutes: 120,
    baseLaborPrice: 650.0,
    arrivalSecurityPin: '8412',
    travelEstimateMins: 18,
    travelDistanceMiles: 4.8,
    skillMatchScore: 99,
    createdAt: '2026-10-24T07:30:00Z',
    assignedTechnicianId: 8
  },
  {
    id: 11,
    tenantId: 1001,
    orderNumber: 'WO10080',
    jobNumber: '4051725',
    referenceNumber: 'REF-EMR-080',
    projectName: 'Marjan Island Resort HVAC & BMS',
    vendorName: 'FieldPlus Tech',
    title: 'District Cooling ETS Valve & Cleanroom HVAC Calibration',
    description:
      'Completed and customer-verified preventive and corrective calibration of Emaar Marjan Island Resort ETS station.',
    category: 'Installation',
    workType: 'Ventilator Unit Installation',
    workRequest: 'Ventilator Unit Installation',
    customerId: 11,
    siteId: 11,
    requiredSkill: 'Cleanroom HVAC',
    status: 'RESOLVED',
    authorizationStatus: 'AUTHORIZED',
    priority: 'MEDIUM',
    region: 'RAK',
    zone: 'Z01',
    preferredDate: '2026-10-24',
    preferredSlot: '02:00 PM - 04:00 PM',
    enRouteAt: '13/06/2024 01:40 PM',
    onSiteAt: '13/06/2024 02:05 PM',
    tasks: [
      {
        taskNumber: 1,
        jobNumber: '4051725',
        workType: 'Ventilator Unit Installation',
        workRequest: 'Ventilator Unit Installation',
        durationDays: 0,
        durationHours: 1,
        durationMins: 30,
        durationLabel: '0d 1h 30m',
        qty: 1,
        preferredDate: '2026-10-24',
        preferredSlot: '02:00 PM - 04:00 PM'
      }
    ],
    pricingItems: [
      {
        id: 'PR-1101',
        description: 'Ventilator Unit Installation',
        chargeTo: 'Customer & Technician',
        taskNumber: 1,
        warranty: 'No',
        unit: 'Each',
        qty: 1,
        unitPrice: 480.0,
        discount: 0,
        subTotal: 480.0
      }
    ],
    slaResponseHours: 4,
    slaResolutionHours: 12,
    estimatedDurationMinutes: 90,
    baseLaborPrice: 480.0,
    arrivalSecurityPin: '2910',
    travelEstimateMins: 20,
    travelDistanceMiles: 6.2,
    skillMatchScore: 100,
    createdAt: '2026-10-23T11:00:00Z',
    assignedTechnicianId: 10
  },
  {
    id: 12,
    tenantId: 1001,
    orderNumber: 'WO10082',
    jobNumber: '4051728',
    referenceNumber: 'REF-DPW-082',
    projectName: 'Saqr Port Automated Crane & Fiber Telemetry',
    vendorName: 'FieldPlus Tech',
    title: 'Quay Crane Optical Fiber & SD-WAN Telemetry Redundancy',
    description:
      'Scheduled high-priority fiber splicing and Cisco Catalyst IE9300 switch redundancy verification at DP World Saqr Port.',
    category: 'Configuration',
    workType: 'Network Configuration',
    workRequest: 'Network Switch Configuration',
    customerId: 12,
    siteId: 12,
    requiredSkill: 'Network Configuration',
    status: 'DISPATCHED',
    authorizationStatus: 'AUTHORIZED',
    priority: 'CRITICAL',
    region: 'RAK',
    zone: 'Z01',
    preferredDate: '2026-10-25',
    preferredSlot: '01:00 PM - 03:00 PM',
    tasks: [
      {
        taskNumber: 1,
        jobNumber: '4051728',
        workType: 'Network Configuration',
        workRequest: 'Network Switch Configuration',
        durationDays: 0,
        durationHours: 2,
        durationMins: 0,
        durationLabel: '0d 2h 0m',
        qty: 1,
        preferredDate: '2026-10-25',
        preferredSlot: '01:00 PM - 03:00 PM'
      }
    ],
    pricingItems: [
      {
        id: 'PR-1201',
        description: 'Network Switch Configuration',
        chargeTo: 'Customer & Technician',
        taskNumber: 1,
        warranty: 'No',
        unit: 'Each',
        qty: 1,
        unitPrice: 520.0,
        discount: 0,
        subTotal: 520.0
      }
    ],
    slaResponseHours: 2,
    slaResolutionHours: 6,
    estimatedDurationMinutes: 120,
    baseLaborPrice: 520.0,
    arrivalSecurityPin: '7741',
    travelEstimateMins: 24,
    travelDistanceMiles: 8.5,
    skillMatchScore: 98,
    createdAt: '2026-10-24T11:15:00Z',
    assignedTechnicianId: 9
  },
  {
    id: 13,
    tenantId: 1001,
    orderNumber: 'WO10085',
    jobNumber: '4051731',
    referenceNumber: 'REF-ADN-085',
    projectName: 'Smart Service Station HVAC & EV Supercharger Grid',
    vendorName: 'FieldPlus Tech',
    title: 'ADNOC Oasis 25TR Package AC Compressor & VRF Inspection',
    description:
      'Routine inspection and refrigerant sub-cooling check for ADNOC Service Station #942.',
    category: 'Installation',
    workType: 'AC System Installation',
    workRequest: 'AC System Installation',
    customerId: 13,
    siteId: 13,
    requiredSkill: 'AC System Installation',
    status: 'ACCEPTED',
    authorizationStatus: 'AUTHORIZED',
    priority: 'HIGH',
    region: 'RAK',
    zone: 'Z01',
    preferredDate: '2026-10-25',
    preferredSlot: '03:00 PM - 05:00 PM',
    tasks: [
      {
        taskNumber: 1,
        jobNumber: '4051731',
        workType: 'AC System Installation',
        workRequest: 'AC System Installation',
        durationDays: 0,
        durationHours: 1,
        durationMins: 30,
        durationLabel: '0d 1h 30m',
        qty: 1,
        preferredDate: '2026-10-25',
        preferredSlot: '03:00 PM - 05:00 PM'
      }
    ],
    pricingItems: [
      {
        id: 'PR-1301',
        description: 'AC System Installation',
        chargeTo: 'Customer & Technician',
        taskNumber: 1,
        warranty: 'Yes',
        unit: 'Each',
        qty: 1,
        unitPrice: 310.0,
        discount: 0,
        subTotal: 310.0
      }
    ],
    slaResponseHours: 4,
    slaResolutionHours: 10,
    estimatedDurationMinutes: 90,
    baseLaborPrice: 310.0,
    arrivalSecurityPin: '6639',
    travelEstimateMins: 14,
    travelDistanceMiles: 3.2,
    skillMatchScore: 97,
    createdAt: '2026-10-24T11:45:00Z',
    assignedTechnicianId: 7
  },
  // Tenant 1002 Orders
  {
    id: 6,
    tenantId: 1002,
    orderNumber: 'WO-2026-101',
    jobNumber: '4051801',
    title: 'Robotic Pick-and-Place Axis 3 Backlash Recalibration',
    description:
      'Cell 7 Fanuc arm shows 0.12mm drift on Z-axis orientation during high-speed cycle. Replace timing belt and run laser interferometry zeroing.',
    category: 'Precision Calibration',
    customerId: 4,
    siteId: 4,
    requiredSkill: 'Robotics Arm Calibration',
    status: 'SCHEDULED',
    authorizationStatus: 'AUTHORIZED',
    priority: 'HIGH',
    slaResponseHours: 2,
    slaResolutionHours: 12,
    estimatedDurationMinutes: 150,
    baseLaborPrice: 350.0,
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
    jobNumber: '4051802',
    title: '5-Axis CNC Gantry Laser Interferometry Alignment',
    description:
      'Wing spar milling gantry requires annual geometric compensation and ballbar diagnostic certification.',
    category: 'Compliance Audit',
    customerId: 5,
    siteId: 5,
    requiredSkill: 'Laser Interferometry',
    status: 'ACCEPTED',
    authorizationStatus: 'AUTHORIZED',
    priority: 'MEDIUM',
    slaResponseHours: 6,
    slaResolutionHours: 24,
    estimatedDurationMinutes: 120,
    baseLaborPrice: 480.0,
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
    jobNumber: '4051901',
    title: 'Commercial EV Fast-Charger Breaker & Load Balancing Setup',
    description:
      'Install and commission 4 dual-port Level 3 DC fast chargers in Garage Level P2 with dynamic load balancing.',
    category: 'Installation',
    customerId: 6,
    siteId: 6,
    requiredSkill: 'EV Charger Commissioning',
    status: 'SCHEDULED',
    authorizationStatus: 'AUTHORIZED',
    priority: 'HIGH',
    slaResponseHours: 2,
    slaResolutionHours: 12,
    estimatedDurationMinutes: 180,
    baseLaborPrice: 390.0,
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
    startHour: 12,
    durationHours: 2,
    status: 'SCHEDULED',
    travelDurationMins: 15,
    travelDistanceMiles: 1.56
  },
  {
    id: 2,
    tenantId: 1001,
    workOrderId: 2,
    technicianId: 2,
    startHour: 12,
    durationHours: 2,
    status: 'SCHEDULED',
    travelDurationMins: 15,
    travelDistanceMiles: 0.0
  },
  {
    id: 3,
    tenantId: 1001,
    workOrderId: 3,
    technicianId: 1,
    startHour: 9,
    durationHours: 2,
    status: 'ACCEPTED',
    travelDurationMins: 15,
    travelDistanceMiles: 1.56
  },
  {
    id: 4,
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
    id: 8,
    tenantId: 1001,
    workOrderId: 10,
    technicianId: 8,
    startHour: 8,
    durationHours: 2.5,
    status: 'ACCEPTED',
    travelDurationMins: 18,
    travelDistanceMiles: 4.8
  },
  {
    id: 9,
    tenantId: 1001,
    workOrderId: 12,
    technicianId: 9,
    startHour: 13,
    durationHours: 2,
    status: 'SCHEDULED',
    travelDurationMins: 24,
    travelDistanceMiles: 8.5
  },
  {
    id: 10,
    tenantId: 1001,
    workOrderId: 13,
    technicianId: 7,
    startHour: 15,
    durationHours: 1.5,
    status: 'ACCEPTED',
    travelDurationMins: 14,
    travelDistanceMiles: 3.2
  },
  {
    id: 5,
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
    id: 6,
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
    id: 7,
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
    timestamp: '2026-10-24T09:00:00Z',
    actor: 'Admin FieldPlus (Super Administrator)',
    action: 'CREATE_WORK_ORDER',
    entityType: 'WorkOrder',
    entityId: 2,
    detail: "Work Order Created Successfully | Work Order #: WO10076 | KEO, al street, Ras Al Khaimah | Job 'Scheduled' to Mark on 12:30 PM to 2:00 PM"
  },
  {
    id: 2,
    tenantId: 1001,
    timestamp: '2026-10-24T08:30:12Z',
    actor: 'Ryan Miller (Dispatcher)',
    action: 'DISPATCH_BOOKING',
    entityType: 'Assignment',
    entityId: 1,
    detail: 'Scheduled WO10071 (Job # 4051714) to Jack Smith (TECH-101). sys.sp_getapplock acquired.'
  },
  {
    id: 3,
    tenantId: 1001,
    timestamp: '2026-10-24T09:15:00Z',
    actor: 'Jack Smith (Field Service Technician)',
    action: 'STATUS_TRANSITION',
    entityType: 'WorkOrder',
    entityId: 3,
    detail: 'Updated Job # 4051694 (WO10052) status: En Route (02:35 PM) -> On Site (02:35 PM).'
  },
  {
    id: 5,
    tenantId: 1001,
    timestamp: '2026-10-24T10:20:00Z',
    actor: 'Khalid Al-Mansoor (Field Service Technician)',
    action: 'ARRIVAL_PIN_VERIFIED',
    entityType: 'WorkOrder',
    entityId: 10,
    detail: 'Verified 4-digit security PIN (8412) at RAK Ceramics Plant 4 for WO10078 (Job # 4051722).'
  },
  {
    id: 6,
    tenantId: 1001,
    timestamp: '2026-10-24T11:05:00Z',
    actor: 'Rajesh Nair (Field Service Technician)',
    action: 'COMPLETE_JOB_SIGNOFF',
    entityType: 'WorkOrder',
    entityId: 11,
    detail: 'Completed WO10080 (Job # 4051725) at Emaar Address Marjan Island Resort with 5-star customer rating.'
  },
  {
    id: 4,
    tenantId: 1002,
    timestamp: '2026-10-20T07:45:00Z',
    actor: 'David Chen (Store Admin)',
    action: 'CREATE_WORK_ORDER',
    entityType: 'WorkOrder',
    entityId: 6,
    detail: 'Created work order WO-2026-101 for Olympic Precision Manufacturing'
  }
];

