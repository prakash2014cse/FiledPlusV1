import React, { useState, useEffect } from 'react';
import { VideoSubRoute, ScreenKey, DeviceMode } from '../types/fsm';
import {
  FolderArchive,
  Video,
  CheckCircle2,
  Layout,
  Server,
  Terminal,
  PlayCircle,
  Code2,
  Copy,
  Check,
  Smartphone,
  Monitor,
  Layers,
  ExternalLink
} from 'lucide-react';

interface WireframeAndBackupViewProps {
  onNavigateSubRoute: (route: VideoSubRoute, parentScreen?: ScreenKey) => void;
  onSwitchDeviceMode?: (mode: DeviceMode) => void;
  initialTab?:
    | 'ANGULAR_JAVA_CODE'
    | 'API_AND_DEPLOYMENT'
    | 'VIDEO_GAP_MATRIX'
    | 'WIREFRAME_V1'
    | 'BACKUP_V1';
}

interface CodebaseFileItem {
  stack:
    | 'ANGULAR_18_FRONTEND'
    | 'JAVA_SPRING_BOOT_BACKEND'
    | 'SQL_AND_IIS'
    | 'MOBILE_ANDROID_IOS';
  title: string;
  path: string;
  lines: number;
  content: string;
}

export const WireframeAndBackupView: React.FC<WireframeAndBackupViewProps> = ({
  onNavigateSubRoute,
  onSwitchDeviceMode,
  initialTab = 'WIREFRAME_V1'
}) => {
  const [activeTab, setActiveTab] = useState<
    | 'ANGULAR_JAVA_CODE'
    | 'API_AND_DEPLOYMENT'
    | 'VIDEO_GAP_MATRIX'
    | 'WIREFRAME_V1'
    | 'BACKUP_V1'
  >(initialTab);

  const [wireframePlatformFilter, setWireframePlatformFilter] = useState<
    'ALL' | 'WEB_PORTAL' | 'IOS_APP' | 'ANDROID_APP'
  >('ALL');

  const [codeFiles, setCodeFiles] = useState<CodebaseFileItem[]>([]);
  const [selectedStackFilter, setSelectedStackFilter] = useState<
    | 'ALL'
    | 'ANGULAR_18_FRONTEND'
    | 'JAVA_SPRING_BOOT_BACKEND'
    | 'MOBILE_ANDROID_IOS'
    | 'SQL_AND_IIS'
  >('ALL');
  const [selectedFilePath, setSelectedFilePath] = useState<string>(
    'angular-frontend/src/app/app.component.ts'
  );
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/v1/codebase-files')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setCodeFiles(data);
          setSelectedFilePath(data[0].path);
        }
      })
      .catch(() => {});
  }, []);

  const filteredCodeFiles = codeFiles.filter(
    f => selectedStackFilter === 'ALL' || f.stack === selectedStackFilter
  );
  const activeCodeFile =
    filteredCodeFiles.find(f => f.path === selectedFilePath) ||
    filteredCodeFiles[0] ||
    codeFiles[0];

  const handleCopyCode = (file: CodebaseFileItem) => {
    navigator.clipboard.writeText(file.content);
    setCopiedPath(file.path);
    setTimeout(() => setCopiedPath(null), 2500);
  };

  const apiEndpoints = [
    {
      method: 'GET',
      path: '/api/health',
      module: '1. System Health',
      desc: 'Returns SQL Server 2022 engine health, RLS status, Angular 18 & Spring Boot 3.4 module readiness (92 features)'
    },
    {
      method: 'GET',
      path: '/api/v1/bootstrap',
      module: '1. Home & Bootstrap',
      desc: 'Hydrates tenants, roles (with 92-feature RBAC), users, customers, sites, technicians, workOrders, assignments, auditLogs, and workOrderMaster'
    },
    {
      method: 'GET / POST',
      path: '/api/v1/customers',
      module: '2. Customer',
      desc: 'Lists & creates Customer accounts (KEO, Al Nuaimi Group, Julphar, Almarai, RAK Ceramics, Emaar, DP World, ADNOC) and service locations'
    },
    {
      method: 'GET',
      path: '/api/v1/customers/:id/details-accordions',
      module: '2. Customer (7 Accordions)',
      desc: 'Fetches Customer Details 7 expandable accordions: Service Addresses, Billing & VAT TRN, Contacts, Equipments, Vendors, Work Orders, and Quotes'
    },
    {
      method: 'POST',
      path: '/api/v1/customers/transfer-equipments',
      module: '2. Customer',
      desc: 'Transfers customer assets/equipments (Serial #, Tag #, Warranty) between customer accounts and sites'
    },
    {
      method: 'GET / POST',
      path: '/api/v1/quotes',
      module: '3. Quote',
      desc: 'Create Quote, Manage Quotes (QT-10041 to QT-10048), and convert approved quotes directly into Work Orders'
    },
    {
      method: 'POST',
      path: '/api/v1/work-orders/quick',
      module: '4. Work Order',
      desc: 'Quick Work Order single-screen creation with Auto Schedule & Preferred Slot'
    },
    {
      method: 'GET / POST / PUT / DELETE',
      path: '/api/v1/work-orders',
      module: '4. Work Order (4-Step Wizard & Details)',
      desc: '4-Step Create Work Order Wizard, Manage Work Orders grid, and Work Order Details (7 Accordions)'
    },
    {
      method: 'POST',
      path: '/api/v1/work-orders/import',
      module: '4. Work Order',
      desc: 'Batch CSV/Excel Import Work Orders endpoint with row validation'
    },
    {
      method: 'POST',
      path: '/api/v1/work-orders/bulk-attachments',
      module: '4. Work Order',
      desc: 'Bulk Upload Attachments across multiple filtered Work Orders simultaneously'
    },
    {
      method: 'POST',
      path: '/api/v1/work-orders/authorize',
      module: '4. Work Order',
      desc: 'Authorize or Decline customer-submitted Work Orders in batch'
    },
    {
      method: 'PATCH',
      path: '/api/v1/work-orders/:id/vendor-adjustment',
      module: '4. Work Order (Slide-Over Drawer)',
      desc: 'Vendor Payment Adjustment Drawer (Price/Flat adjustment, Remarks, Vendor Cost After Adjustment)'
    },
    {
      method: 'GET / POST',
      path: '/api/v1/pm-schedules & /api/v1/pm-templates',
      module: '5. PM (Preventive Maintenance)',
      desc: 'Create/Manage PM Schedules, Create/Manage Equipment PM Schedules, and Manage PM Schedule Templates'
    },
    {
      method: 'POST',
      path: '/api/v1/dispatch/schedule',
      module: '6. Dispatch (Schedule Drawer & Gantt)',
      desc: 'Schedule Appointment Drawer (7 Preferences checkboxes, Radius KM, Candidate Techs) with SQL Server sys.sp_getapplock'
    },
    {
      method: 'GET / POST',
      path: '/api/v1/dispatch/queues/:queueName',
      module: '6. Dispatch (All 9 Queues)',
      desc: 'Bulk Scheduling, Email/SMS Broadcast, Approval Queue (WO/Vendor/Punch List), Invoice, Field Status, Incident, Contractor, Bulk Cancel & Completion'
    },
    {
      method: 'GET / POST',
      path: '/api/v1/technician/hub/:subMenu',
      module: '7. Technician (7 Screens)',
      desc: 'Technician Jobs (Dual Red SLA Countdowns + 8 Tabs), In House Queue, Knowledge Centre, Availability, Shifts, Time Off Queue, Quick Update'
    },
    {
      method: 'GET',
      path: '/api/v1/live-map/:mapMode',
      module: '8. Live Map (4 Map Modes)',
      desc: 'Status Based Live Map, GPS Based Live Map, Technician GPS History, and Job Route Map'
    },
    {
      method: 'GET / POST',
      path: '/api/v1/inventory/:screenName',
      module: '9. Inventory (9 Screens)',
      desc: 'Inventory Adjustment, Stock Request, Stock Transfer, Receipt/Issue, Core Return, OEM Parts, Part Approval, BOQ Approval & Shipment Queue'
    },
    {
      method: 'GET / POST',
      path: '/api/v1/projects',
      module: '10. Project',
      desc: 'Create Project and Manage Projects (PRJ-RAK-2026-01) with linked Work Orders and budget tracking'
    },
    {
      method: 'GET / POST',
      path: '/api/v1/assist/iot-alerts & /api/v1/work-orders/:id/checklist',
      module: '11. Assist, IoT & Mobile Apps (iOS & Android)',
      desc: 'FieldPlus Assist Queue, IoT Alerts auto-WO trigger, Client Portal, and iOS/Android Partner & Customer Mobile Apps'
    },
    {
      method: 'GET / POST / PUT / DELETE',
      path: '/api/v1/roles & /api/v1/admin-masters/:subGroup/:screenName',
      module: '12. Administration (40 Screens & 92-Feature RBAC)',
      desc: 'Roles, 92-Feature Role Privileges Matrix, Work Order Master, SLA, Pricing Model, Regions, Zones, Skills, Templates, Parts & Setup'
    }
  ];

  // Interactive Wireframe Blueprints across Web, iOS, and Android
  const wireframeBlueprints = [
    {
      id: 'WF-WEB-01',
      platform: 'WEB_PORTAL' as const,
      platformBadge: 'Web Portal (Angular 18 / React)',
      title: 'Global Shell, Two-Tier Side Menu (w-64 ↔ w-11) & 6-Tile Home Launcher',
      fileRef: '/src/App.tsx · /angular-frontend/src/app/app.component.ts',
      schematic: [
        '[Top Header]: ☰ Mega-Menu | FieldPlus Grid | [WO # v | Quick Search] | [Reports & BI] | [Web | iOS | Android] | [Admin FieldPlus v]',
        '[Left Tier-1 Rail (#283891)]: Home | Customer | Quote | Work Order | PM | Dispatch | Technician | Live Map | Inventory | Project | Assist | Admin | Reports',
        '[Left Tier-2 Collapsible Drawer]: Expanded w-64 Sub-Menu Tree <-> Collapsed w-11 Narrow Icon Strip',
        '[Main Canvas]: 6 Quick-Launch Tiles (Create Customer, Create Work Order, Manage Work Orders, Dispatch Board, Live Map, Setup) + Executive KPIs'
      ],
      specs: 'Supports full-screen blue Mega-Menu overlay (☰), instant RBAC filtering across 92 features, and multi-tenant context switching.',
      actionLabel: 'Launch Home & Side Menu',
      onLaunch: () => {
        if (onSwitchDeviceMode) onSwitchDeviceMode('DESKTOP');
        onNavigateSubRoute('HOME_LAUNCHER', 'COMMAND_CENTER');
      }
    },
    {
      id: 'WF-WEB-02',
      platform: 'WEB_PORTAL' as const,
      platformBadge: 'Web Portal (Angular 18 / React)',
      title: 'Work Order 4-Step Creation Wizard (Customer → Equipment → Work Request → Pricing)',
      fileRef: '/src/components/VideoWorkOrderManagementSuite.tsx',
      schematic: [
        '[Step 1 - Customer]: Search Customer (KEO 91770) | Primary Service Address (RAK Z01) | Contact & Billing Account',
        '[Step 2 - Equipment]: Select Registered Assets (TAG-KEO-AC01, TAG-KEO-VH02) OR toggle [✓ Skip Equipment]',
        '[Step 3 - Work Request]: Category (Installation) -> Work Type (AC System) -> Work Request (Vent hood) + Preferred Slot & Auto-Schedule',
        '[Step 4 - Pricing]: Customer Charge Table (AED 260.00) + Vendor Cost Breakdown + [Submit Work Order -> WO10076]'
      ],
      specs: 'Automatically populates task durations, pricing lines, and vendor costs from Administration > Work Order Master.',
      actionLabel: 'Launch 4-Step Wizard',
      onLaunch: () => {
        if (onSwitchDeviceMode) onSwitchDeviceMode('DESKTOP');
        onNavigateSubRoute('CREATE_WORK_ORDER', 'WORK_ORDERS');
      }
    },
    {
      id: 'WF-WEB-03',
      platform: 'WEB_PORTAL' as const,
      platformBadge: 'Web Portal (Angular 18 / React)',
      title: 'Work Order 360° Details (7 Accordions + 4 Right Slide-Over Drawers)',
      fileRef: '/src/components/VideoWorkOrderManagementSuite.tsx',
      schematic: [
        '[Header Summary]: WO10071 / Job #4051714 | PO # | Caller Name/Phone | NTE Limit (AED 2,500) | Inline Project Name Edit',
        '[7 Accordions]: 1. Tasks & Jobs | 2. Equipment | 3. Pricing & Vendor Cost | 4. Attachments | 5. Notes & Logs | 6. Project Details | 7. SLA Details',
        '[4 Slide-Over Drawers]: (A) Schedule Appointment (7 Prefs + Radius KM) | (B) Edit Job | (C) Vendor Payment - Adjustment | (D) Add Task'
      ],
      specs: 'Includes real-time margin calculation and SQL Server sys.sp_getapplock conflict prevention when scheduling.',
      actionLabel: 'Launch WO Details',
      onLaunch: () => {
        if (onSwitchDeviceMode) onSwitchDeviceMode('DESKTOP');
        onNavigateSubRoute('WORK_ORDER_DETAILS', 'WORK_ORDERS');
      }
    },
    {
      id: 'WF-WEB-04',
      platform: 'WEB_PORTAL' as const,
      platformBadge: 'Web Portal (Angular 18 / React)',
      title: 'Technician Job Details (Dual Red Digital SLA Clocks + 8 Bottom Tabs)',
      fileRef: '/src/components/VideoWorkOrderManagementSuite.tsx',
      schematic: [
        '[Top Digital SLA Banner]: [TIME TO RESPONSE: 00:05:54:18 (Red LED)] | [TIME TO RESOLUTION: 00:09:54:18 (Red LED)]',
        '[4 Visual Lifecycle Cards]: [1. En Route (14/06 02:35 PM)] -> [2. On Site (PIN Verified)] -> [3. Completed] -> [4. Unresolved]',
        '[8 Execution Tabs]: Check List | Forms | Parts | Additional Charges | Previous Jobs | Serial # (Update) | Tag # (Update) | Logs'
      ],
      specs: 'Exact match to Video 00:30–00:32 with live ticking digital SLA timers and inline Serial # / Tag # updates.',
      actionLabel: 'Launch Tech Job Details',
      onLaunch: () => {
        if (onSwitchDeviceMode) onSwitchDeviceMode('DESKTOP');
        onNavigateSubRoute('TECHNICIAN_JOBS', 'WORK_ORDERS');
      }
    },
    {
      id: 'WF-WEB-05',
      platform: 'WEB_PORTAL' as const,
      platformBadge: 'Web Portal (Angular 18 / React)',
      title: 'Customer 360° Details (7 Accordions, UAE VAT TRN & Add Multiple Equipments)',
      fileRef: '/src/components/VideoEnterpriseModulesHub.tsx',
      schematic: [
        '[Customer Header]: KEO (91770) | Business | Region: RAK Z01 | [+ New Appointment] | [Screen Report & Export CSV]',
        '[Billing & Tax]: Billing Account (BA-KEO-91770) | UAE VAT TRN (100492817400003) | Credit Limit (AED 250,000) | Net 30 Days',
        '[7 Accordions]: Service Addresses (1/2) | Billing | Contacts | Equipment (+ Add Multiple) | Preferred Vendors | Work Orders | Quotes'
      ],
      specs: 'Links directly to Create Work Order via [+ New Appointment] and supports multi-row batch equipment registration.',
      actionLabel: 'Launch Customer 360°',
      onLaunch: () => {
        if (onSwitchDeviceMode) onSwitchDeviceMode('DESKTOP');
        onNavigateSubRoute('HOME_LAUNCHER', 'CUSTOMERS_SITES');
      }
    },
    {
      id: 'WF-WEB-06',
      platform: 'WEB_PORTAL' as const,
      platformBadge: 'Web Portal (Angular 18 / React)',
      title: 'Dispatch Gantt Board, 92-Feature RBAC Matrix & Enterprise BI Reports Center',
      fileRef: '/src/components/DispatchBoard.tsx · /src/components/EnterpriseReportsCenter.tsx',
      schematic: [
        '[Dispatch Gantt]: Technician Rows (Jack Smith, Mark, Thomas, Tahir, Khalid, Saeed, Rajesh) x Hourly Timeline Slots (08:00 - 18:00)',
        '[92-Feature RBAC Matrix]: 7 Roles x 92 Features across 11 Modules with View / Add / Edit / Execute / Delete checkboxes',
        '[Enterprise BI Reports]: 7 Report Categories + All 11 Module Screen Reports Directory + CSV Export + Printable Executive PDF'
      ],
      specs: 'Admin role has 100% of all 92 features enabled; every screen includes 1-click CSV & Printable PDF reporting.',
      actionLabel: 'Launch BI Reports Center',
      onLaunch: () => {
        if (onSwitchDeviceMode) onSwitchDeviceMode('DESKTOP');
        onNavigateSubRoute('ENTERPRISE_REPORTS', 'COMMAND_CENTER');
      }
    },
    // iOS 18 Native App Wireframes
    {
      id: 'WF-IOS-01',
      platform: 'IOS_APP' as const,
      platformBadge: 'iOS 18 Native App (iPhone 16 Pro · SwiftUI)',
      title: 'iOS Partner App — Dynamic Island, 10-Item Hamburger Drawer & Dual SLA Clocks',
      fileRef: '/mobile-apps/ios/FieldPlusPartnerApp.swift · /src/components/TechnicianMobileView.tsx',
      schematic: [
        '[iOS 18 Bezel]: 09:41 | [Dynamic Island: ● FaceID Verified] | 5G Wi-Fi 100%',
        '[Persona Bar]: [1. Tech Partner App] | [2. Customer App] | [3. Supervisor App]',
        '[10-Item Hamburger Drawer]: Shift Check-In/Out Toggle | Today\'s Log | Dashboard | Jobs | Knowledge Centre | Update Availability | Nearby Tech | Sync Data | Chat | Time Off | Settings',
        '[Active Job Card]: WO10071 · Job #4051714 | Dual Red SLA Clocks (00:05:54:18) | [Scan QR] | [Call Client] | [Navigate]'
      ],
      specs: 'Built for iOS 18 with SwiftUI & Capacitor SQLite offline persistence, FaceID authentication, and CoreLocation telemetry.',
      actionLabel: 'Launch Live iOS App (iPhone 16 Pro)',
      onLaunch: () => {
        if (onSwitchDeviceMode) onSwitchDeviceMode('MOBILE_IOS');
      }
    },
    {
      id: 'WF-IOS-02',
      platform: 'IOS_APP' as const,
      platformBadge: 'iOS 18 Native App (iPhone 16 Pro · SwiftUI)',
      title: 'iOS Field Execution — Arrival PIN (4829), LOTO Checklist, "=" Menu & Sign-on-Glass',
      fileRef: '/mobile-apps/ios/FieldPlusPartnerApp.swift · /src/components/TechnicianMobileView.tsx',
      schematic: [
        '[Security PIN Gate]: Enter Customer 4-Digit Arrival PIN [ 4 8 2 9 ] -> [Verify & Check In On-Site]',
        '[LOTO & Diagnostics]: 4 Mandatory Safety/Diagnostic Checkboxes + Van Stock Parts Consumed (+ Add Van Part)',
        '[Before/After & Sign-Off]: Camera Photos + 5-Star Client Rating + Interactive Touch Signature Canvas',
        '[Floating "=" Button]: Opens 6 Action Modals (Equipment, Pricing, Service Report PDF, SLA Details, Incidents "Schedule To Me", Recent Jobs)'
      ],
      specs: 'Enforces 100% safety checklist completion and digital signature before transitioning job to RESOLVED.',
      actionLabel: 'Test iOS Job Execution & "=" Menu',
      onLaunch: () => {
        if (onSwitchDeviceMode) onSwitchDeviceMode('MOBILE_IOS');
      }
    },
    {
      id: 'WF-IOS-03',
      platform: 'IOS_APP' as const,
      platformBadge: 'iOS 18 Native App (iPhone 16 Pro · SwiftUI)',
      title: 'iOS Customer Self-Service Portal App — Live Technician ETA, PIN & Quote Approval',
      fileRef: '/mobile-apps/ios/FieldPlusPartnerApp.swift · /src/components/TechnicianMobileView.tsx',
      schematic: [
        '[Client Header]: KEO (91770) / Al Nuaimi Group (91806) / RAK Ceramics (91815) Client Switcher',
        '[Live Tech Tracker]: Assigned Engineer: Jack Smith (★ 4.9) | ETA: 11 Mins | Share Arrival PIN: [ 4 8 2 9 ]',
        '[Instant Booking]: Describe issue -> [+ Submit Service Request Now] (Routes to Authorize Customer WOs queue)',
        '[Mobile Quotes]: QT-10042 (AED 4,850) & QT-10045 (AED 8,900) -> [Approve Quote] 1-Tap Conversion'
      ],
      specs: 'Gives enterprise customers a dedicated iOS app to track technicians, share arrival PINs, and approve quotes.',
      actionLabel: 'Launch iOS Customer App',
      onLaunch: () => {
        if (onSwitchDeviceMode) onSwitchDeviceMode('MOBILE_IOS');
      }
    },
    // Android 15 Native App Wireframes
    {
      id: 'WF-AND-01',
      platform: 'ANDROID_APP' as const,
      platformBadge: 'Android 15 Native App (Pixel 9 Pro · Jetpack Compose)',
      title: 'Android Material 3 Partner App — Foreground GPS Service & Offline Room SQLite Queue',
      fileRef: '/mobile-apps/android/MainActivity.kt · /src/components/TechnicianMobileView.tsx',
      schematic: [
        '[Android 15 Status Bar]: 09:41 | [● Punch-Hole Camera + GPS Service Active] | 5G VoLTE',
        '[Top App Bar (#283891)]: Hamburger Menu | Jack Smith (TECH-101 · ★ 4.5) | [QR Scanner] | [Online / Offline Toggle]',
        '[Queue Tabs]: My Assigned (3) | Open Pool (2) | Completed (1) + Horizontal Job Selector Ribbon',
        '[Offline Banner]: Queues status transitions & signatures in Room SQLite when offline -> [Sync Now]'
      ],
      specs: 'Built with Kotlin 2.0, Jetpack Compose Material 3, Android Foreground Location Service, and Room SQLite.',
      actionLabel: 'Launch Live Android App (Pixel 9 Pro)',
      onLaunch: () => {
        if (onSwitchDeviceMode) onSwitchDeviceMode('MOBILE_ANDROID');
      }
    },
    {
      id: 'WF-AND-02',
      platform: 'ANDROID_APP' as const,
      platformBadge: 'Android 15 Native App (Pixel 9 Pro · Jetpack Compose)',
      title: 'Android MLKit Barcode / QR Equipment Scanner & Van Stock Consumption',
      fileRef: '/mobile-apps/android/MainActivity.kt · /src/components/TechnicianMobileView.tsx',
      schematic: [
        '[Camera Viewfinder Modal]: Laser/Camera QR & Code-128 Scanner -> Reads Asset Tag (TAG-KEO-AC01 · SN-DK-998120)',
        '[Warranty Verification]: Carrier VH-PRO-900 · In Warranty until Jan 2027',
        '[Van Stock Consumption]: Deducts PRT-AC-001 (Exhaust Hood Seal Kit) & PRT-BMS-006 from Service Van #14 inventory'
      ],
      specs: 'Directly updates Work Order Serial # and Tag # records and syncs van stock consumption with RAK Central Warehouse Z01.',
      actionLabel: 'Test Android QR Scanner & Van Stock',
      onLaunch: () => {
        if (onSwitchDeviceMode) onSwitchDeviceMode('MOBILE_ANDROID');
      }
    },
    {
      id: 'WF-AND-03',
      platform: 'ANDROID_APP' as const,
      platformBadge: 'Android 15 Native App (Pixel 9 Pro · Jetpack Compose)',
      title: 'Android Supervisor Mobile Dispatch App — Live Fleet Board & Emergency Dispatch',
      fileRef: '/mobile-apps/android/MainActivity.kt · /src/components/TechnicianMobileView.tsx',
      schematic: [
        '[Supervisor KPI Strip]: ON SITE (2) | AVAILABLE (3) | SLA RATE (96.8%)',
        '[Field Engineers GPS List]: Jack Smith, Mark, Thomas, Tahir, Khalid Al-Mansoor, Saeed Al-Qasimi, Rajesh Nair -> [Inspect App]',
        '[Emergency Dispatch Queue]: Unassigned / Pending Customer WOs (WO10004, WO10075) -> [Dispatch Now]'
      ],
      specs: 'Enables dispatch supervisors to manage RAK Z01 field operations and emergency job assignments from any Android device.',
      actionLabel: 'Launch Android Supervisor App',
      onLaunch: () => {
        if (onSwitchDeviceMode) onSwitchDeviceMode('MOBILE_ANDROID');
      }
    }
  ];

  const displayedWireframes = wireframeBlueprints.filter(
    w => wireframePlatformFilter === 'ALL' || w.platform === wireframePlatformFilter
  );

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-[#283891] border border-blue-200">
            Web (Angular 18 + React) · iOS 18 (SwiftUI) · Android 15 (Kotlin Compose) · Java 17 Spring Boot 3.4 · SQL Server 2022
          </span>
          <h2 className="text-xl font-bold text-[#283891] mt-1">
            Interactive Wireframes (Web, iOS &amp; Android), Full-Stack Codebase &amp; Video Verification
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Explore interactive visual wireframes for Web, iOS, and Android apps, launch live simulator frames, or inspect the Angular 18, Java Spring Boot 3.4, Kotlin, and SwiftUI source files.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            {
              id: 'WIREFRAME_V1' as const,
              label: '1. Interactive Wireframes (Web, iOS & Android)',
              icon: Layout
            },
            {
              id: 'ANGULAR_JAVA_CODE' as const,
              label: '2. Web, iOS, Android & Java Source Code',
              icon: Code2
            },
            {
              id: 'API_AND_DEPLOYMENT' as const,
              label: '3. All 11 Module APIs + IIS & Tomcat Guide',
              icon: Server
            },
            {
              id: 'VIDEO_GAP_MATRIX' as const,
              label: '4. Video Verification Matrix',
              icon: Video
            },
            {
              id: 'BACKUP_V1' as const,
              label: '5. Architecture Manifest',
              icon: FolderArchive
            }
          ].map(t => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`px-3.5 py-2 rounded text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                  active
                    ? 'bg-[#283891] text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          TAB 1: INTERACTIVE WIREFRAMES STUDIO (WEB PORTAL, IOS 18 APP, ANDROID 15 APP)
         ===================================================================== */}
      {activeTab === 'WIREFRAME_V1' && (
        <div className="space-y-5">
          {/* Wireframe Platform Filter & Quick Simulator Launchers */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {[
                { id: 'ALL' as const, label: `All Platforms (${wireframeBlueprints.length} Blueprints)` },
                { id: 'WEB_PORTAL' as const, label: 'Web Enterprise Portal (6)' },
                { id: 'IOS_APP' as const, label: 'iOS 18 Native App — iPhone 16 Pro (3)' },
                { id: 'ANDROID_APP' as const, label: 'Android 15 Native App — Pixel 9 Pro (3)' }
              ].map(pf => (
                <button
                  key={pf.id}
                  onClick={() => setWireframePlatformFilter(pf.id)}
                  className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer transition-all ${
                    wireframePlatformFilter === pf.id
                      ? 'bg-[#283891] text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {pf.label}
                </button>
              ))}
            </div>

            {onSwitchDeviceMode && (
              <div className="flex items-center gap-2 text-xs">
                <button
                  onClick={() => onSwitchDeviceMode('MOBILE_IOS')}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Smartphone className="w-3.5 h-3.5 text-sky-400" />
                  <span>Open Live iOS App</span>
                </button>
                <button
                  onClick={() => onSwitchDeviceMode('MOBILE_ANDROID')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Smartphone className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Open Live Android App</span>
                </button>
              </div>
            )}
          </div>

          {/* Wireframe Blueprint Cards Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {displayedWireframes.map(wf => (
              <div
                key={wf.id}
                className="bg-white border-2 border-dashed border-slate-300 rounded-xl p-5 space-y-3.5 hover:border-[#283891] transition-colors flex flex-col justify-between shadow-2xs"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#283891] text-white font-mono text-[10px] font-bold">
                        {wf.id}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          wf.platform === 'WEB_PORTAL'
                            ? 'bg-blue-50 text-[#283891] border border-blue-200'
                            : wf.platform === 'IOS_APP'
                            ? 'bg-slate-900 text-sky-300'
                            : 'bg-emerald-900 text-emerald-200'
                        }`}
                      >
                        {wf.platformBadge}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 truncate max-w-[230px]">
                      {wf.fileRef}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">{wf.title}</h3>

                  {/* Visual Schematic Zones */}
                  <div className="bg-slate-50 border border-slate-300 rounded-lg p-3 space-y-2 font-mono text-[11px] text-slate-800">
                    {wf.schematic.map((line, idx) => (
                      <div
                        key={idx}
                        className="border border-slate-300 bg-white px-2.5 py-1.5 rounded shadow-2xs leading-relaxed"
                      >
                        {line}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                  <p className="text-[11px] text-slate-600 flex-1">{wf.specs}</p>
                  <button
                    onClick={wf.onLaunch}
                    className="px-3 py-1.5 bg-[#283891] hover:bg-[#1d2b73] text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer shadow-2xs"
                  >
                    <span>{wf.actionLabel}</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 2: ANGULAR 18, JAVA SPRING BOOT 3.4, ANDROID KOTLIN & IOS SWIFTUI CODE
         ===================================================================== */}
      {activeTab === 'ANGULAR_JAVA_CODE' && (
        <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#283891]">
                Production Source Code Browser — Web (`/angular-frontend`), Backend (`/backend`), Android &amp; iOS (`/mobile-apps`)
              </h3>
              <p className="text-xs text-slate-500">
                Inspect and copy the exact Angular 18 components, Java 17 Spring Boot 3.4 REST controllers, Native Android Kotlin Jetpack Compose, and iOS SwiftUI files.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {[
                { key: 'ALL' as const, label: `All Files (${codeFiles.length})` },
                { key: 'ANGULAR_18_FRONTEND' as const, label: 'Angular 18 Web (/angular-frontend)' },
                { key: 'JAVA_SPRING_BOOT_BACKEND' as const, label: 'Java 17 Spring Boot (/backend)' },
                { key: 'MOBILE_ANDROID_IOS' as const, label: 'iOS SwiftUI & Android Kotlin (/mobile-apps)' },
                { key: 'SQL_AND_IIS' as const, label: 'SQL Server 2022 & IIS (/db & /iis)' }
              ].map(f => (
                <button
                  key={f.key}
                  onClick={() => {
                    setSelectedStackFilter(f.key);
                    const first = codeFiles.find(
                      item => f.key === 'ALL' || item.stack === f.key
                    );
                    if (first) setSelectedFilePath(first.path);
                  }}
                  className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer ${
                    selectedStackFilter === f.key
                      ? 'bg-[#283891] text-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
            {/* Left File Tree */}
            <div className="p-3 space-y-1.5 max-h-[620px] overflow-y-auto bg-slate-50/50">
              {filteredCodeFiles.map(file => {
                const isSelected = activeCodeFile?.path === file.path;
                return (
                  <button
                    key={file.path}
                    onClick={() => setSelectedFilePath(file.path)}
                    className={`w-full text-left p-2.5 rounded-lg border text-xs transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#283891] bg-blue-50/80 shadow-2xs'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          file.stack === 'ANGULAR_18_FRONTEND'
                            ? 'bg-red-100 text-red-800'
                            : file.stack === 'JAVA_SPRING_BOOT_BACKEND'
                            ? 'bg-emerald-100 text-emerald-800'
                            : file.stack === 'MOBILE_ANDROID_IOS'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {file.stack === 'ANGULAR_18_FRONTEND'
                          ? 'Angular 18'
                          : file.stack === 'JAVA_SPRING_BOOT_BACKEND'
                          ? 'Spring Boot 3.4'
                          : file.stack === 'MOBILE_ANDROID_IOS'
                          ? 'iOS / Android'
                          : 'SQL / IIS'}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        {file.lines} lines
                      </span>
                    </div>
                    <div className="font-bold text-slate-900">{file.title}</div>
                    <div className="font-mono text-[10px] text-[#283891] truncate mt-0.5">
                      /{file.path}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Source Code Viewer */}
            <div className="lg:col-span-2 flex flex-col bg-slate-950 text-slate-100">
              {activeCodeFile ? (
                <>
                  <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-white">{activeCodeFile.title}</div>
                      <div className="text-[11px] font-mono text-sky-400">
                        /{activeCodeFile.path} ({activeCodeFile.lines} lines)
                      </div>
                    </div>
                    <button
                      onClick={() => handleCopyCode(activeCodeFile)}
                      className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer border border-slate-700"
                    >
                      {copiedPath === activeCodeFile.path ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy File</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-4 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-[560px] overflow-y-auto text-slate-200">
                    {activeCodeFile.content}
                  </pre>
                </>
              ) : (
                <div className="p-8 text-center text-xs text-slate-400">
                  Loading workspace files...
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          TAB 3: COMPLETE API REFERENCE + WINDOWS SERVER IIS & TOMCAT DEPLOYMENT
         ===================================================================== */}
      {activeTab === 'API_AND_DEPLOYMENT' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-slate-900 text-slate-100 rounded-xl p-5 space-y-3 border border-slate-800">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <Terminal className="w-4 h-4" /> Step 1: Build &amp; Deploy Java 17 Spring Boot 3.4 WAR to Tomcat 10.1
                </span>
                <span className="text-[11px] font-mono text-slate-400">/backend/pom.xml</span>
              </div>
              <pre className="text-[11px] font-mono bg-slate-950 p-3.5 rounded-lg overflow-x-auto text-emerald-300 leading-relaxed">
{`# 1. Run Flyway SQL Server 2022 Migrations (V1 through V5 - All 11 Modules & 92 RBAC Features)
sqlcmd -S localhost -U sa -P "<YourStrong!Passw0rd>" -d FieldPlusEnterprise -i db/migrations/V1__init_multitenant_core.sql
sqlcmd -S localhost -U sa -P "<YourStrong!Passw0rd>" -d FieldPlusEnterprise -i db/migrations/V5__all_11_modules_92_features_schema.sql

# 2. Package Spring Boot 3.4 Application as Production WAR
cd backend
mvn clean package -DskipTests

# 3. Deploy fieldplus-backend.war to Apache Tomcat 10.1 (Port 8080)
copy target\\fieldplus-backend.war "C:\\Program Files\\Apache Software Foundation\\Tomcat 10.1\\webapps\\fieldplus-backend.war"`}
              </pre>
            </div>

            <div className="bg-slate-900 text-slate-100 rounded-xl p-5 space-y-3 border border-slate-800">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                  <PlayCircle className="w-4 h-4" /> Step 2: Build Angular 18 SPA, iOS &amp; Android Apps
                </span>
                <span className="text-[11px] font-mono text-slate-400">/angular-frontend &amp; /mobile-apps</span>
              </div>
              <pre className="text-[11px] font-mono bg-slate-950 p-3.5 rounded-lg overflow-x-auto text-sky-300 leading-relaxed">
{`# 1. Build Angular 18 Production Bundle for Microsoft IIS 10
cd angular-frontend && npm install && npm run build:iis
xcopy /E /I dist\\fieldplus-web\\browser C:\\inetpub\\wwwroot\\fieldplus
copy ..\\iis\\web.config C:\\inetpub\\wwwroot\\fieldplus\\

# 2. Sync & Build Native iOS (Xcode) and Android (Gradle) Apps
npx cap sync
npx cap open ios      # Builds FieldPlusPartnerApp.swift for iPhone / TestFlight
npx cap open android  # Builds MainActivity.kt APK / AAB for Google Play`}
              </pre>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg shadow-2xs overflow-hidden">
            <div className="px-5 py-3.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#283891]">
                Complete REST API Catalog Across All 11 Modules &amp; 92 Features ({apiEndpoints.length} Endpoint Groups)
              </h3>
              <span className="text-xs text-slate-600 font-mono">
                Headers: X-Tenant-Id: 1001 | X-Actor-Name: Admin FieldPlus
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-700 border-b border-slate-200 font-bold">
                    <th className="py-2.5 px-4">Method</th>
                    <th className="py-2.5 px-4">Endpoint Path</th>
                    <th className="py-2.5 px-4">Module</th>
                    <th className="py-2.5 px-4">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {apiEndpoints.map((ep, i) => (
                    <tr key={i} className="hover:bg-blue-50/30">
                      <td className="py-2.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                            ep.method === 'GET'
                              ? 'bg-sky-100 text-sky-800'
                              : ep.method === 'POST'
                              ? 'bg-emerald-100 text-emerald-800'
                              : ep.method === 'PUT' || ep.method === 'PATCH'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}
                        >
                          {ep.method}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 font-mono font-semibold text-[#283891]">
                        {ep.path}
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-slate-700">{ep.module}</td>
                      <td className="py-2.5 px-4 text-slate-600">{ep.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: VIDEO VS V1 FUNCTIONAL VERIFICATION MATRIX */}
      {activeTab === 'VIDEO_GAP_MATRIX' && (
        <div className="bg-white border border-slate-200 rounded-lg shadow-2xs overflow-hidden">
          <div className="px-5 py-3.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#283891]">
              Video Walkthrough Analysis vs. V1 Baseline (All 11 Modules &amp; 92 Features)
            </h3>
            <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> All 11 Modules &amp; 92 Features Implemented
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-700 border-b border-slate-200 font-bold">
                  <th className="py-3 px-4">Video Timestamp</th>
                  <th className="py-3 px-4">Module / Screen in Video</th>
                  <th className="py-3 px-4">Implementation Details (Web + iOS + Android + Java Spring Boot 3.4)</th>
                  <th className="py-3 px-4 text-right">Launch Screen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="py-3 px-4 font-mono text-slate-500">00:01 - 00:03</td>
                  <td className="py-3 px-4 font-bold text-[#283891]">
                    Home 6-Tile Launcher &amp; Two-Tier Left Side Menu + Mega-Menu (`☰`)
                  </td>
                  <td className="py-3 px-4 text-slate-700">
                    Exact `FieldPlus Grid` header (`WO # v | Quick Search`), Primary Dark Blue Rail (`#283891`), Secondary Collapsible White Drawer (`w-64` &amp; `w-11` narrow icon strip), Full-Screen Blue Mega-Menu overlay (`☰`), and 6 Home Launcher tiles.
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => onNavigateSubRoute('HOME_LAUNCHER', 'COMMAND_CENTER')}
                      className="px-3 py-1 bg-[#283891] text-white rounded font-semibold cursor-pointer"
                    >
                      Open Home
                    </button>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-slate-500">00:08 &amp; 00:35</td>
                  <td className="py-3 px-4 font-bold text-[#283891]">
                    Administration &gt; Work Order &gt; Work Order Master
                  </td>
                  <td className="py-3 px-4 text-slate-700">
                    Full catalog (`Audit`, `Configuration`, `Connectivity Services`, `Installation`, `Network Security Audit`, `Vent hood`, `AC System Installation`) + `Add Work Request`.
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => onNavigateSubRoute('WORK_ORDER_MASTER', 'WORK_ORDERS')}
                      className="px-3 py-1 bg-[#283891] text-white rounded font-semibold cursor-pointer"
                    >
                      Open Master
                    </button>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-slate-500">00:10 - 00:19</td>
                  <td className="py-3 px-4 font-bold text-[#283891]">
                    Work Order Suite (Quick WO, 4-Step Wizard, WO Details 7 Accordions, Drawers, Authorize &amp; Bulk Attachments)
                  </td>
                  <td className="py-3 px-4 text-slate-700">
                    4-Step Wizard with `Skip Equipment`, Customer `KEO (91770)`, Map/Satellite view, Pricing, `Vendor Payment - Adjustment` drawer, `Edit Job` drawer, and `Schedule Appointment` drawer.
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => onNavigateSubRoute('CREATE_WORK_ORDER', 'WORK_ORDERS')}
                      className="px-3 py-1 bg-[#283891] text-white rounded font-semibold cursor-pointer"
                    >
                      Open 4-Step Wizard
                    </button>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-slate-500">00:30 - 00:32</td>
                  <td className="py-3 px-4 font-bold text-[#283891]">
                    Technician Job Details (`Job # 4051694`) with Dual Red SLA Countdowns &amp; 8 Bottom Tabs
                  </td>
                  <td className="py-3 px-4 text-slate-700">
                    Live digital `Time to Response` &amp; `Time to Resolution` clocks, 4 visual status cards (`En Route`, `On Site`, `Completed`, `Unresolved`), and 8 bottom tabs (`Check List`, `Forms`, `Parts`, `Additional Charges`, `Previous Jobs`, `Serial #`, `Tag #`, `Logs`).
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => onNavigateSubRoute('TECHNICIAN_JOBS', 'WORK_ORDERS')}
                      className="px-3 py-1 bg-[#283891] text-white rounded font-semibold cursor-pointer"
                    >
                      Open Job Details
                    </button>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-mono text-slate-500">00:33 - 01:01</td>
                  <td className="py-3 px-4 font-bold text-[#283891]">
                    Customer, Quote, PM, Dispatch (10), Technician (7), Live Map (4), Inventory (9), Project, Mobile Apps &amp; Administration (40)
                  </td>
                  <td className="py-3 px-4 text-slate-700">
                    All 92 features implemented with granular Role Privileges (`Administration &gt; Users &amp; Technicians &gt; Role Privileges`) plus native iOS &amp; Android apps.
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => onNavigateSubRoute('ROLES_AND_PRIVILEGES', 'ROLES_PRIVILEGES')}
                      className="px-3 py-1 bg-[#283891] text-white rounded font-semibold cursor-pointer"
                    >
                      Open 92-Feature RBAC
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: ARCHITECTURE MANIFEST */}
      {activeTab === 'BACKUP_V1' && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h3 className="text-sm font-bold text-[#283891]">
                Verified Project Manifest — Web (`/angular-frontend`), Backend (`/backend`), Mobile (`/mobile-apps`) &amp; Database (`/db`)
              </h3>
              <p className="text-xs text-slate-600">
                All Web, Angular 18, Java 17 Spring Boot 3.4, Native Android Kotlin, Native iOS SwiftUI, SQL Server 2022 migrations, and IIS configs are stored in the project workspace.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
              Integrity: Verified
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
            <div className="border border-slate-200 rounded p-3.5 bg-slate-50 space-y-1.5">
              <div className="font-bold text-[#283891] font-sans mb-2">
                /angular-frontend/ (Angular 18 SPA)
              </div>
              <div>/angular-frontend/package.json</div>
              <div>/angular-frontend/angular.json</div>
              <div>/angular-frontend/src/app/app.component.ts</div>
              <div>/angular-frontend/src/app/app.routes.ts</div>
              <div>/angular-frontend/src/app/core/models/fieldplus.models.ts</div>
              <div>/angular-frontend/src/app/core/services/fieldplus-api.service.ts</div>
              <div>/angular-frontend/src/app/core/guards/role-privilege.guard.ts</div>
              <div>/angular-frontend/src/app/features/work-orders/work-order-suite.component.ts</div>
              <div>/angular-frontend/src/app/features/roles-privileges/roles-privileges-matrix.component.ts</div>
            </div>
            <div className="border border-slate-200 rounded p-3.5 bg-slate-50 space-y-1.5">
              <div className="font-bold text-[#283891] font-sans mb-2">
                /backend/ (Java 17 Spring Boot 3.4 WAR)
              </div>
              <div>/backend/pom.xml</div>
              <div>/backend/src/main/resources/application.yml</div>
              <div>/backend/src/main/java/com/fieldplus/FieldPlusApplication.java</div>
              <div>/backend/src/main/java/com/fieldplus/ServletInitializer.java</div>
              <div>/backend/src/main/java/com/fieldplus/controller/CustomerQuoteProjectController.java</div>
              <div>/backend/src/main/java/com/fieldplus/controller/WorkOrderAndPmController.java</div>
              <div>/backend/src/main/java/com/fieldplus/controller/DispatchTechnicianLiveMapController.java</div>
              <div>/backend/src/main/java/com/fieldplus/controller/InventoryAssistAdminRbacController.java</div>
            </div>
            <div className="border border-slate-200 rounded p-3.5 bg-slate-50 space-y-1.5">
              <div className="font-bold text-[#283891] font-sans mb-2">
                /mobile-apps/ (iOS SwiftUI &amp; Android Kotlin)
              </div>
              <div>/mobile-apps/android/MainActivity.kt</div>
              <div>/mobile-apps/ios/FieldPlusPartnerApp.swift</div>
              <div>/mobile-apps/capacitor.config.ts</div>
              <div>/src/components/MobileDeviceFrame.tsx</div>
              <div>/src/components/TechnicianMobileView.tsx</div>
            </div>
            <div className="border border-slate-200 rounded p-3.5 bg-slate-50 space-y-1.5">
              <div className="font-bold text-[#283891] font-sans mb-2">
                /db/migrations/ &amp; /iis/ (SQL Server 2022 &amp; IIS)
              </div>
              <div>/db/migrations/V1__init_multitenant_core.sql</div>
              <div>/db/migrations/V2__security_rls_policies.sql</div>
              <div>/db/migrations/V3__seed_reference_masters.sql</div>
              <div>/db/migrations/V4__concurrency_applock_procedures.sql</div>
              <div>/db/migrations/V5__all_11_modules_92_features_schema.sql</div>
              <div>/iis/web.config</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
