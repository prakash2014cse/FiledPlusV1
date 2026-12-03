# FieldPlus Grid — Complete API Reference, IIS + Tomcat Deployment & First Customer Demo Guide

---

## Part 1: Verification of All Functionalities Explained in the Video (Phase 1 & Full Suite)

Every screen, drawer, modal, and workflow demonstrated in the 61-minute video has been verified and implemented inside **FieldPlus Grid**:

| # | Video Feature / Screen | Verified Functionality in FieldPlus Grid |
| :--- | :--- | :--- |
| **1** | **Global Top Header & Full-Screen Mega-Menu (`☰`)** | Left hamburger menu (`☰`) opens the full-screen blue Mega-Menu (`#283891`); `WO # v \| Quick Search 🔍` searches `WO10071`, `WO10076`, or `Job # 4051714` and jumps directly to Details; `English v` selector; Live Technician Chat (`💬`) badge; Multi-Login Persona switcher (`Admin FieldPlus`, `Sarah Jenkins`, `Jack Smith`, `Mark`, `Thomas`, `Tahir`). |
| **2** | **Left Dark Navy Icon Rail & Expandable Setup Sub-Sidebar** | Vertical icon rail (`Home`, `Customer`, `Work Order`, `Dispatch`, `Technician`, `Users & Techs`, `Roles & Privileges`, `V1 Wireframe`) + bottom Gear icon (`⚙️`) that opens the Setup Sub-Sidebar (`Users & Technicians`, `Work Order Master`, `Roles & Privileges`, `Tenants & Companies`). |
| **3** | **Home 6-Tile Launcher (`min_01.jpg`)** | Centered 3×2 icon grid (`Manage Technician Jobs`, `Manage Work Orders`, `Manage Customers`, `Live Map`, `Technician Availability`, `Dispatch Board`) + Executive KPIs below. |
| **4** | **Setup ➔ Work Order Master (`min_08.jpg` & `min_35.jpg`)** | Full catalog of service requests (`Vent hood`, `AC System Installation`, `Ventilator Unit Installation`, `Network Security Audit`, `Configuration of Network Switch`, `SD-WAN Router Configuration`, `Wireless Local Area Network (WLAN)`, `Equipment Maintenance`, `Gateway Installation`, `Router Installation`) with AED Customer Pricing, Technician Cost, Duration (`1Hour 15Mins`, `1Hour 30Mins`), Auto/Manual Scheduling, and **`Add Work Request`** / **`Work Request Details`** editor. |
| **5** | **Quick Work Order (`/quickworkorder`, `min_10.jpg`)** | Single-page rapid creation with `Project Name`, `Customer` (`KEO - 91770`, `Al Nuaimi Group - 91806`, `Julphar Gulf Pharma - 91660`, `Almarai - 91592`), `Category`, `Priority`, `Vendor` (`FieldPlus Tech`), `Appointment Preferred Date`, `Preferred Slot` vs `Preferred Arrival Time`, `Reference #`, `Auto Schedule Work Order`, and **`Quick Pick`** buttons from Work Order Master. |
| **6** | **Create Work Order — 4-Step Wizard (`min_11.jpg` – `min_14.jpg`)** | Step-by-step horizontal wizard: **`1. Customer`** (Search Customer, Service Address & Contact card `1/2` with primary `P` badge, Billing Account) ➔ **`2. Equipment`** (with `[x] Skip Equipment` toggle) ➔ **`3. Job`** (`Job Details` tasks table, interactive `Map / Satellite` view with Ras Al Khaimah pin, `Pricing` table, `Vendor Cost` table + **`Vendor Payment - Adjustment`** right slide-over drawer, `Special Instructions`, `Service Notes`) ➔ **`4. Review`** + **`Work Order Created Successfully`** modal (`Schedule Appointment` \| `Continue` \| `Close`). |
| **7** | **Manage Work Orders & Work Order Details (`min_15.jpg`, `min_16.jpg`, `min_18.jpg`)** | Full `Manage Work Orders` table (`WO10071`, `WO10076`, `WO10052`, `WO10045`, `WO10004`, `WO10075`). Clicking a WO opens **`Work Order WO10071 for KEO`** with Left Customer/Address/Contact/Billing column, Right Accordions (`Work Order Details`, `Job Details`, `Pricing`, `Vendor Cost`), **`Edit Job` Right Slide-Over Drawer**, and **`Schedule Appointment` Right Slide-Over Drawer** (with `Skill`, `Region`, `Work Type`, `Certification`, `Overtime slots`, `Capacity`, `Crew` checkboxes and candidate technicians `Jack Smith`, `Mark`, `Thomas`, `Tahir`). |
| **8** | **Authorize Customer Work Orders (`min_17.jpg`)** | Multi-select checkbox queue for customer-submitted work orders (`WO10004`, `WO10075`) with top-right **`Authorize`** and **`Decline`** batch buttons. |
| **9** | **Bulk Upload Attachments (`min_19.jpg`)** | Filter jobs by `Work Category`, `Job Status`, `Brand` and batch-upload PDF/checklist attachments across all matching jobs with live `Upload History`. |
| **10** | **Technician Job Details & SLA Countdowns (`min_30.jpg` & `min_32.jpg`)** | `Job # 4051694 (WO10052) for KEO` with live ticking digital **`Time to Response`** & **`Time to Resolution`** clocks (`Days \| Hrs \| Mins \| Secs`), **`Update Status`** card with 4 visual status tiles (**`En Route`**, **`On Site`**, **`Completed`**, **`Unresolved`**), `Actual Travel (Miles)`, `Actual Worked Duration`, and **`Add Pricing`** right slide-over drawer. |
| **11** | **Partner Mobile App (iOS & Android) + Roles & Privileges Matrix** | Switch between `Web`, `iOS` (iPhone 16 Pro frame), and `Android` (Pixel 9 Pro frame) in the top bar; test 4-digit customer security PIN check-in, checklists, photos, customer signature, and granular RBAC (`View / Add / Edit / Update / Delete`) in Setup ➔ `Roles & Privileges`. |

---

## Part 2: Complete REST API Catalog (All 24 Endpoints)

All APIs accept multi-tenant headers:
- `Content-Type: application/json`
- `X-Tenant-ID: 1001` (Enforces SQL Server `SESSION_CONTEXT(N'TenantId')` Row-Level Security)
- `X-Actor-Name: Admin FieldPlus (Super Administrator)`

| # | HTTP Method & Endpoint | Module | Description & Request / Response Summary |
| :--- | :--- | :--- | :--- |
| **1** | `GET /api/health` | System Health | Returns `{ status: "UP", engine: "SQL Server 2022", rlsStatus: "ACTIVE" }`. |
| **2** | `GET /api/v1/bootstrap` | Bootstrap | Loads full tenant-scoped initial state (`screenCatalog`, `tenants`, `roles`, `users`, `customers`, `sites`, `technicians`, `workOrders`, `assignments`, `auditLogs`, `workOrderMaster`). |
| **3** | `POST /api/v1/reset-demo` | Demo Reset | Resets all in-memory / database demo state to clean factory seed data for customer demos. |
| **4** | `GET /api/v1/work-order-master` | Setup: WO Master | Lists all Work Order Master catalog items (`Category`, `Work Type`, `Work Request`, `Price to Customer AED`, `Technician Cost`, `Duration`, `Scheduling`). |
| **5** | `POST /api/v1/work-order-master` | Setup: WO Master | Creates a new Work Request in the Work Order Master catalog (`Add Work Request`). |
| **6** | `PUT /api/v1/work-order-master/:id` | Setup: WO Master | Updates scheduling, duration, crew flag, technician cost, and customer price on a Work Request (`Work Request Details`). |
| **7** | `DELETE /api/v1/work-order-master/:id` | Setup: WO Master | Deletes a Work Order Master catalog item. |
| **8** | `GET /api/v1/work-orders` | Work Orders | Lists all work orders (`WO10071`, `WO10076`, `WO10052`, etc.) filtered by `tenantId`. |
| **9** | `POST /api/v1/work-orders` | 4-Step Wizard & Quick WO | Creates a new Work Order (`WO100XX`) & child `Job #` tasks (`40517XX`), pricing lines, vendor cost lines, and auto-schedules to best technician if `autoSchedule: true`. |
| **10** | `PUT /api/v1/work-orders/:id` | Work Order Details / Drawers | Updates Work Order details, `Edit Job` drawer fields, `Add Pricing` drawer lines, or `Vendor Payment - Adjustment` drawer lines. |
| **11** | `PATCH /api/v1/work-orders/:id/status` | Technician Status Update | Transitions Work Order / Job status (`NEW` ➔ `SCHEDULED` ➔ `ACCEPTED` ➔ `EN_ROUTE` ➔ `ON_SITE` ➔ `IN_PROGRESS` ➔ `RESOLVED` / `ON_HOLD` / `CANCELLED`) and records timestamps (`enRouteAt`, `onSiteAt`, `resolvedAt`). |
| **12** | `POST /api/v1/work-orders/authorize` | Authorize Customer WOs | Batch-authorizes (`AUTHORIZED`) or declines (`DECLINED`) customer work orders (`workOrderIds: number[]`). |
| **13** | `POST /api/v1/work-orders/bulk-attachments` | Bulk Upload Attachments | Attaches uploaded documents/specs across multiple filtered work orders (`workOrderIds: number[]`). |
| **14** | `POST /api/v1/work-orders/:id/checklist` | Partner Mobile Execution | Submits completed field safety checklist, before/after photos, parts used, verified 4-digit PIN, and customer digital signature. |
| **15** | `DELETE /api/v1/work-orders/:id` | Work Orders | Deletes a work order and releases any associated technician schedule slots. |
| **16** | `POST /api/v1/dispatch/schedule` | Dispatch & Schedule Drawer | Atomically schedules a Work Order / Job to a candidate technician (`sys.sp_getapplock` double-booking protection). |
| **17** | `GET /api/v1/customers` & `POST /api/v1/customers` | Customers & Sites | Lists or creates customer accounts (`KEO`, `Al Nuaimi Group`, `Julphar Gulf Pharma`, `Almarai`) and primary service addresses (`RAK / Z01`). |
| **18** | `GET /api/v1/users` & `POST /api/v1/users` | Users & Technicians | Lists or creates Store Admins, Dispatchers, and Field Technicians (auto-creates Technician profile when role is Technician). |
| **19** | `PUT /api/v1/users/:id` & `DELETE /api/v1/users/:id` | Users & RBAC | Updates a user's assigned Role or Tenant (or removes user). |
| **20** | `PUT /api/v1/technicians/:id` | Technician Fleet | Updates technician availability (`AVAILABLE`, `EN_ROUTE`, `ON_SITE`, `OFF_DUTY`), skills, and GPS telemetry. |
| **21** | `GET /api/v1/roles` & `POST /api/v1/roles` | Roles & Privileges | Lists or creates custom roles with granular screen permissions (`view`, `add`, `edit`, `update`, `delete`). |
| **22** | `PUT /api/v1/roles/:id` & `DELETE /api/v1/roles/:id` | Roles & Privileges | Updates the screen permission matrix for a role in real time. |
| **23** | `GET /api/v1/tenants` & `POST /api/v1/tenants` | Super Admin Tenants | Provisions a new subscriber company/tenant with default customer, site, and store admin. |
| **24** | `PUT /api/v1/tenants/:id` & `DELETE /api/v1/tenants/:id` | Super Admin Tenants | Updates tenant subscription plan, technician quota, or status. |

---

## Part 3: Local Environment Setup for Testing & First Customer Demo (Fastest 2-Minute Start)

If you want to run the complete portal on your laptop **right now** for your first customer demo without installing SQL Server, IIS, or Tomcat first:

### Prerequisites
- **Node.js 20 LTS** (Download from `https://nodejs.org`)

### Step-by-Step Commands
```bash
# 1. Open terminal in the project folder
npm install

# 2. Start the full-stack server (Web UI + all 24 REST APIs on Port 3000)
npm run dev
```
Open **`http://localhost:3000`** in Chrome or Edge!
- Everything (Work Order Master, 4-Step Wizard, Quick Work Order, Schedule Appointment Drawer, Authorize Customer WOs, Technician SLA Clocks, Live Chat, and Mobile iOS/Android Simulator) works immediately out of the box.
- Anytime you want to reset the data before or after a customer rehearsal, click the **Reset Demo (`↺`)** icon in the top-right header bar.

---

## Part 4: Simple Build & Deployment to Microsoft IIS (Web UI) and Apache Tomcat (Spring Boot API)

For enterprise Windows Server deployment using **Microsoft IIS** (for the Web UI) and **Apache Tomcat 10.1+** (for the Spring Boot 3 Java 17 Backend API):

### A. Build & Deploy Spring Boot 3 Backend to Apache Tomcat (`fieldplus-api.war`)

1. **Install Prerequisites**:
   - **Java 17 JDK** (`java -version`)
   - **Apache Maven 3.9+** (`mvn -version`)
   - **Apache Tomcat 10.1+** (Tomcat 10.1 supports Jakarta EE 10 / Spring Boot 3) installed at `C:\apache-tomcat-10.1\`
   - **SQL Server 2022** (or run `docker compose up -d sqlserver` to start SQL Server 2022 automatically)

2. **Package the `.war` File**:
   The `/backend/pom.xml` is already configured with `<packaging>war</packaging>`, `<finalName>fieldplus-api</finalName>`, and `ServletInitializer.java`.
   ```bash
   cd backend
   mvn clean package -DskipTests
   ```
   This produces: **`backend/target/fieldplus-api.war`**

3. **Deploy to Apache Tomcat (Simple Copy & Paste)**:
   - Copy `backend/target/fieldplus-api.war` into `C:\apache-tomcat-10.1\webapps\fieldplus-api.war`
   - Start Tomcat:
     ```cmd
     C:\apache-tomcat-10.1\bin\startup.bat
     ```
   - Tomcat automatically extracts and starts the Spring Boot API at:
     `http://localhost:8080/fieldplus-api/api/health`

---

### B. Build & Deploy Web App (Angular 20 / Vite SPA) to Microsoft IIS

1. **Build the Production Web Bundle**:
   - **For the current Vite Web Portal**:
     ```bash
     npm run build
     ```
     (Outputs static production files to `/dist`)
   - **For an Angular 20 CLI Workspace**:
     ```bash
     ng build --configuration production
     ```
     (Outputs static production files to `dist/fieldplus-web/browser`)

2. **Copy Build Output + `/iis/web.config` to IIS Folder**:
   - Create folder `C:\inetpub\wwwroot\fieldplus`
   - Copy all files from `/dist` into `C:\inetpub\wwwroot\fieldplus\`
   - Copy the provided **`/iis/web.config`** into `C:\inetpub\wwwroot\fieldplus\web.config`

3. **Configure Site in IIS Manager**:
   - Ensure **IIS URL Rewrite Module** and **Application Request Routing (ARR)** are installed (enable *Server Proxy Settings* in ARR if proxying `/api/*` to Tomcat).
   - Open **IIS Manager (`inetmgr`)** ➔ Right-click **Sites** ➔ **Add Website**:
     - **Site name**: `FieldPlusGrid`
     - **Application pool**: Set `.NET CLR version` to **`No Managed Code`**
     - **Physical path**: `C:\inetpub\wwwroot\fieldplus`
     - **Port**: `80` (or `8090`)
   - Browse to **`http://localhost`** — IIS serves the Web UI and automatically routes `/api/*` requests to Tomcat!

---

## Part 5: Build Mobile App for Android (`.apk`) & iOS (`.ipa`)

The project includes `capacitor.config.json` (`appId: "com.fieldplus.enterprise"`, `webDir: "dist"`).

```bash
# 1. Build the production web assets
npm run build

# 2. Install Capacitor CLI & Native Platforms
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios

# 3. Add and sync Android & iOS projects
npx cap add android
npx cap add ios
npx cap sync

# 4A. Build Android APK in Android Studio
npx cap open android
# In Android Studio: Build -> Build Bundle(s) / APK(s) -> Build APK(s)

# 4B. Build iOS App in Xcode (macOS)
npx cap open ios
```

---

## Part 6: Recommended 10-Minute Script for Your First Customer Demo

1. **Minute 1–2 (Home Launcher & Mega-Menu)**:
   - Open **`FieldPlus Grid`**. Show the clean **6-Tile Home Launcher** and click **`☰`** in the top-left to showcase the enterprise **Blue Mega-Menu** covering Customer, Work Order, Dispatch, Technician, Inventory, and Setup.
2. **Minute 3–4 (Setup ➔ Work Order Master)**:
   - Click the **Gear icon (`⚙️`)** at the bottom-left ➔ **`Work Order (Master)`**.
   - Show the pre-configured catalog (`Vent hood`, `AC System Installation`, `Ventilator Unit Installation`, `SD-WAN Router Configuration`) with standard AED pricing, technician costs, and durations. Click **`Add Work Request`** to show how easy it is to add a new service offering.
3. **Minute 5–6 (4-Step Create Work Order Wizard & Auto-Schedule)**:
   - Click **`Create Work Order (4-Step)`**.
   - **Step 1 (Customer)**: Select **`KEO (91770)`** — point out the Service Address & Contact card (`Ras Al Khaimah, RAK / Z01`) and Billing Account.
   - **Step 3 (Job)**: Show the tasks table, interactive **Map/Satellite** pin, **Pricing** table, and click the edit icon on **Vendor Cost** to open the **`Vendor Payment - Adjustment`** right drawer.
   - **Step 4 (Review & Submit)**: Click **`Submit`** to display the **`Work Order Created Successfully`** modal (`Work Order #: WO10077 | Job 'Scheduled' to Mark`).
4. **Minute 7–8 (Work Order Details & Schedule Appointment Drawer)**:
   - Click **`Schedule Appointment`** inside the success modal (or open `WO10071`).
   - Show the **`Schedule Appointment` Right Drawer** with **Scheduling Preferences** (`Skill`, `Region`, `Work Type`) and the **Candidate Technicians Table** (`Jack Smith`, `Mark`, `Thomas`, `Tahir`) with distance, travel time, and available hours. Select a technician and click **`✓`**.
5. **Minute 9–10 (Technician SLA Countdowns, Live Chat & Mobile App)**:
   - Click **`Technician Job Details`** to show the live ticking **`Time to Response`** & **`Time to Resolution`** digital clocks and update the status cards (**`En Route`** ➔ **`On Site`** ➔ **`Completed`**).
   - Click the **Chat icon (`💬`)** in the header to message **`Jack Smith`** in real time, then click **`iOS`** or **`Android`** in the top bar to demonstrate the **FieldPlus Partner Mobile App** in an iPhone 16 Pro / Pixel 9 Pro frame.
