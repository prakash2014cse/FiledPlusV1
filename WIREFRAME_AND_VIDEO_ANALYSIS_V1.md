# FieldPlus Enterprise Portal — V1 Wireframe, Backup & Video Verification Report

## 1. Project V1 Backup Verification
A complete snapshot of **Version 1 (V1)** has been backed up into `/backup_v1/` prior to implementing the Video Phase 1 Work Order Management upgrade:
- `/backup_v1/src/` — Complete V1 React components, state, services, and mock data (`Navbar.tsx`, `CommandCenter.tsx`, `DispatchBoard.tsx`, `WorkOrdersHubView.tsx`, `TechnicianMobileView.tsx`, `RolesAndPrivilegesView.tsx`, `EnterpriseManagementViews.tsx`, `ArchitectureExplorer.tsx`)
- `/backup_v1/server.ts` — Complete V1 Express REST API server
- `/backup_v1/db/` & `/backup_v1/backend/` — SQL Server 2022 Flyway migrations (`V1__init_fieldplus_schema_rls_locking.sql`) and Spring Boot 3 Java 17 implementation
- `/backup_v1/capacitor.config.json` & `/backup_v1/docker-compose.yml`

---

## 2. Wireframe of Version 1 (V1 Baseline)

### 2.1 V1 Global Shell & Navigation Bar
```text
+----------------------------------------------------------------------------------------------------------+
| [HexLogo] FieldPlus     | [Tenant Selector: Alpha HVAC v] | [Desktop | iOS Frame | Android Frame]        |
| Enterprise Cloud        | [Role Switcher: Prakash (Super Admin) v] | [+ New Work Order] [Reset Demo]     |
+----------------------------------------------------------------------------------------------------------+
| [Command Center] [Dispatch Board] [Work Orders Hub] [Partner Mobile] [Admins & Techs] [Roles & Privs]... |
+----------------------------------------------------------------------------------------------------------+
| [1-Click Multi-Login Test Personas: Prakash (Super Admin) | Sarah (Store Admin) | Marcus (Tech) ...]     |
+----------------------------------------------------------------------------------------------------------+
```

### 2.2 V1 Command Center & Work Orders Hub Wireframe
```text
+----------------------------------------------------------------------------------------------------------+
| EXECUTIVE KPI CARDS                                                                                      |
| [ Total Work Orders: 8 ]  [ Active In-Field: 3 ]  [ SLA Compliance: 98.4% ]  [ Fleet Utilization: 78% ]  |
+----------------------------------------------------------------------------------------------------------+
| WORK ORDERS HUB (V1)                                                                                     |
| [Search Order #, Title, Customer...] [Status Filter: ALL | NEW | SCHEDULED | IN_PROGRESS | RESOLVED]     |
+----------------------------------------------------------------------------------------------------------+
| Order #     | Title & Category                 | Customer & Site        | Assigned Tech | Priority | Act |
|-------------|----------------------------------|------------------------|---------------|----------|-----|
| WO-2026-001 | CRAC Unit 4 Compressor Lockout   | Metropolis Data Center | Marcus Vance  | CRITICAL | [v] |
| WO-2026-002 | Cleanroom HEPA Certification     | Bay BioPharma Labs     | Elena Rostova | HIGH     | [v] |
| WO-2026-003 | Glycol Loop Pump Inspection      | Metropolis Data Center | Unassigned    | MEDIUM   | [v] |
+----------------------------------------------------------------------------------------------------------+
```

### 2.3 V1 Dispatch Board & Partner Mobile Wireframe
```text
+---------------------------------------------------+  +---------------------------------------------------+
| DISPATCH GANTT BOARD (V1)                         |  | PARTNER MOBILE APP (iOS / Android Frame)          |
| [Unassigned Queue] | 08:00  10:00  12:00  14:00   |  | +-----------------------------------------------+ |
| -------------------|----------------------------- |  | | FieldPlus Partner | Marcus Vance (AVAILABLE)  | |
| Marcus Vance       | [=== WO-2026-001 ===]        |  | | [Assigned Jobs (2)]  [Open Pool (2)]          | |
| Elena Rostova      |        [=== WO-2026-002 ===] |  | | [WO-2026-001: CRAC Unit 4 Lockout]            | |
| Carlos Mendez      |    [=== WO-2026-004 ===]     |  | | [Verify 4-Digit Security PIN: 4 8 2 9]        | |
|                    | (Atomic sp_getapplock check) |  | | [Safety Checklist -> Photos -> Signature]     | |
+---------------------------------------------------+  +---------------------------------------------------+
```

---

## 3. Video Analysis & Functional Verification (V1 vs. Video Walkthrough)

We extracted and analyzed 62 high-resolution keyframes and audio across the entire 61-minute product walkthrough video (`WhatsApp_Video_2026-10-24_at_12.49.49_PM.mp4`). Remember: per your branding rule, all occurrences of `"FSM"` / `"FSM Grid"` / `"FSM Tech"` in the video are branded as **`FieldPlus`** / **`FieldPlus Grid`** / **`FieldPlus Tech`**.

| Module / Feature | Version 1 (Current Backup) | Video Specification (`FieldPlus Grid`) | Phase 1 Implementation Status |
| :--- | :--- | :--- | :--- |
| **Global Header Bar** | Top horizontal tab bar with tenant & persona dropdowns | Hamburger (`☰`) Mega-Menu trigger, `FieldPlus Grid` logo, `WO # v \| Quick Search 🔍`, `English v`, Clipboard/Notes, Live Chat drawer (`Jack Smith`), User Profile (`Admin FieldPlus v`) | **Implemented in Phase 1** |
| **Left Navigation Rail & Mega-Menu** | Horizontal pill tabs only | Dark Navy (`#283891`) vertical icon rail (`Home`, `Customer`, `Quote`, `Work Order`, `PM`, `Dispatch`, `Technician`, `Live Map`, `Inventory`, `Project`, `Setup`) + Full-screen Blue Mega-Menu overlay (`☰`) + Expandable Setup Sub-Sidebar | **Implemented in Phase 1** |
| **Home Launcher Screen** | Executive KPI Command Center | Clean launcher canvas with 6 iconic tiles (`Manage Technician Jobs`, `Manage Work Orders`, `Manage Customers`, `Live Map`, `Technician Availability`, `Dispatch Board`) | **Implemented in Phase 1** |
| **Setup -> Work Order Master** | Not present as a dedicated master catalog | Dedicated `Work Order Master` catalog (`Category`, `Work Type`, `Work Request`, `Work Group`, `Price to Customer (AED)`, `Duration`, `Scheduling: Automatic/Manual`, `Status`) + `Add Work Request` & `Work Request Details` | **Implemented in Phase 1** |
| **Create Work Order (4-Step Wizard)** | Single modal dialog (`NewWorkOrderModal`) | Full-page **4-Step Wizard**: `1. Customer` (Search customer, Service Address & Contact cards `1/2`, Billing Account) ➔ `2. Equipment` (with `Skip Equipment` checkbox) ➔ `3. Job` (Category, Priority, Vendor `FieldPlus Tech`, `Auto Schedule Work Order`, `Job Details` table with `Task #`, `Work Type`, `Work Request`, `Duration`, `Appt Preferred`, `Map` view, `Pricing` table, `Vendor Cost` + `Vendor Payment - Adjustment` slide-over drawer, `Special Instructions`, `Service Notes`) ➔ `4. Review` + **`Work Order Created Successfully`** modal (`Schedule Appointment` \| `Continue` \| `Close`) | **Implemented in Phase 1** |
| **Quick Work Order** | Not separate from standard modal | Dedicated single-page `/quickworkorder` screen with `Project Name ✎`, `Category`, `Priority`, `Vendor`, `Appointment Preferred Date`, `Preferred Slot` / `Preferred Arrival Time`, `Reference #`, `Auto Schedule Work Order`, and `Quick Pick` search from Work Order Master | **Implemented in Phase 1** |
| **Manage Work Orders & Work Order Details** | Modal inspection card | Full `Manage Work Orders` data grid (`WO10076`, `WO10075`, `WO10071`, `WO10004`, etc.) + Full-page **Work Order Details (`Work Order WO10071 for KEO`)** with Left Customer/Address/Contact/Billing column, Right Accordions (`Work Order Details`, `Job Details` with `Job # 4051714`, `Project Details`, `Pricing`, `Vendor Cost`, `SLA Details`), and Right Slide-Over Drawers for **`Edit Job`** and **`Schedule Appointment`** (with `Skill`, `Region`, `Work Type`, `Certification`, `Overtime slots`, `Capacity`, `Crew` checkboxes & candidate technician distance/travel/rating table) | **Implemented in Phase 1** |
| **Authorize Customer Work Orders** | Not present in V1 | Dedicated batch authorization queue (`WO #`, `Customer Name`, `Customer ID/CLLI Code`, `Customer Type`, `Region`, `Zone`, `Created On`, `WO Status`) with **`Authorize`** and **`Decline`** action buttons | **Implemented in Phase 1** |
| **Bulk Upload Attachments & Import WOs** | Not present in V1 | Dedicated `Bulk Upload Attachments` screen (filter jobs by `Work Category`, `Job Status`, `Brand`, `Work Type`, `Customer Type`, `Model`, `Project Name`, `Created from/To` + upload attachment & view upload history) + `Import Work Orders` | **Implemented in Phase 1** |
| **Manage Technician Jobs & SLA Countdowns** | Mobile checklist view only | Web & Mobile `Job Details` (`Job # 4051700 for KEO`) with live digital **`Time to Response`** & **`Time to Resolution`** countdown timers (`Days \| Hrs \| Mins \| Secs`), `Update Status` visual cards (`En Route` ➔ `On Site` ➔ `Completed` / `Unresolved`), `Actual Travel (Miles)`, `Actual Worked Duration`, and `Add Pricing` right drawer | **Implemented in Phase 1** |
| **Roles & Privileges (RBAC) + V1 Views** | Granular matrix (`View/Add/Edit/Update/Delete`) | Preserved and integrated into the Setup / Administration menu & Multi-Login switcher so all V1 RBAC, Dispatch Board, and Mobile Partner capabilities work seamlessly alongside the Video Phase 1 Work Order Management suite | **Preserved & Integrated** |
