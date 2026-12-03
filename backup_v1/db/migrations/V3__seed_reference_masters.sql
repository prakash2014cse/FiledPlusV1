-- ============================================================================
-- Flyway Migration: V3__seed_reference_masters.sql
-- Description: Seed initial tenants, users, master categories, technicians and work orders
-- Dialect: Microsoft SQL Server 2022
-- ============================================================================

-- Bypass RLS during initial deterministic system seeding
EXEC sys.sp_set_session_context @key = N'BypassRLS', @value = 'TRUE';
GO

-- 1. Create Initial SaaS Tenants
SET IDENTITY_INSERT fsm.Tenants ON;
INSERT INTO fsm.Tenants (Id, Code, Name, SubscriptionPlan, MaxTechnicians, IsActive)
VALUES 
    (1001, 'ALPHA-HVAC', N'Alpha HVAC Corp', 'ENTERPRISE', 100, 1),
    (1002, 'APEX-IND', N'Apex Industrial Facilities', 'PRO', 50, 1);
SET IDENTITY_INSERT fsm.Tenants OFF;
GO

-- 2. Create Global Users
SET IDENTITY_INSERT fsm.Users ON;
INSERT INTO fsm.Users (Id, OidcIssuer, OidcSubject, Email, FullName, PhoneNumber)
VALUES
    -- Alpha HVAC Team
    (2001, 'https://auth0.fieldpulse.internal/', 'auth0|usr_prakash_admin', 'prakash.admin@alphahvac.com', N'Prakash Sharma (Admin)', '+1-415-555-0101'),
    (2002, 'https://auth0.fieldpulse.internal/', 'auth0|usr_sarah_dispatch', 'sarah.d@alphahvac.com', N'Sarah Jenkins (Dispatcher)', '+1-415-555-0102'),
    (2003, 'https://auth0.fieldpulse.internal/', 'auth0|usr_marcus_tech', 'marcus.v@alphahvac.com', N'Marcus Vance (Lead Tech)', '+1-415-555-0103'),
    (2004, 'https://auth0.fieldpulse.internal/', 'auth0|usr_elena_tech', 'elena.r@alphahvac.com', N'Elena Rostova (HVAC Specialist)', '+1-415-555-0104'),
    -- Apex Industrial Team
    (2005, 'https://auth0.fieldpulse.internal/', 'auth0|usr_chen_admin', 'david.chen@apexindustrial.com', N'David Chen (Operations)', '+1-206-555-0201'),
    (2006, 'https://auth0.fieldpulse.internal/', 'auth0|usr_rachel_tech', 'rachel.k@apexindustrial.com', N'Rachel Kim (Robotics Tech)', '+1-206-555-0202');
SET IDENTITY_INSERT fsm.Users OFF;
GO

-- 3. Tenant Memberships
INSERT INTO fsm.TenantMemberships (TenantId, UserId, RoleCode)
VALUES
    (1001, 2001, 'ADMIN'),
    (1001, 2002, 'DISPATCHER'),
    (1001, 2003, 'TECHNICIAN'),
    (1001, 2004, 'TECHNICIAN'),
    (1002, 2005, 'ADMIN'),
    (1002, 2006, 'TECHNICIAN');
GO

-- 4. Seed Skills for Alpha HVAC (Tenant 1001)
INSERT INTO fsm.Skills (TenantId, SkillCode, SkillName, Category)
VALUES
    (1001, 'HVAC_CHILLER_COMM', N'Commercial Chiller Diagnostics', 'HVAC'),
    (1001, 'HVAC_VRF_SYSTEM', N'Variable Refrigerant Flow (VRF)', 'HVAC'),
    (1001, 'ELEC_HIGH_VOLT', N'High-Voltage Industrial Controls', 'ELECTRICAL');

-- Seed Skills for Apex Industrial (Tenant 1002)
INSERT INTO fsm.Skills (TenantId, SkillCode, SkillName, Category)
VALUES
    (1002, 'ROBOTICS_ARM_CALIB', N'Robotics Arm Axis Calibration', 'ROBOTICS'),
    (1002, 'PNEUMATICS_HIGH_PRES', N'High-Pressure Pneumatics', 'PNEUMATICS');
GO

-- 5. Seed Customers & Sites for Alpha HVAC (Tenant 1001)
SET IDENTITY_INSERT fsm.Customers ON;
INSERT INTO fsm.Customers (TenantId, Id, CustomerCode, CompanyName, PrimaryContactName, PrimaryEmail, PrimaryPhone, BillingAddress)
VALUES
    (1001, 1, 'CUST-METRO-DATA', N'Metropolis Data Centers Inc', N'Arthur Pendelton', 'facilities@metropolisdc.com', '+1-415-555-9000', N'100 Tech Highway, Santa Clara, CA'),
    (1001, 2, 'CUST-BIO-PHARMA', N'Bay BioPharma Labs', N'Dr. Claire Sterling', 'maintenance@baybiopharma.org', '+1-650-555-4300', N'450 Genetics Way, South San Francisco, CA');
SET IDENTITY_INSERT fsm.Customers OFF;
GO

SET IDENTITY_INSERT fsm.Sites ON;
INSERT INTO fsm.Sites (TenantId, Id, CustomerId, SiteCode, SiteName, AddressLine, City, PostalCode, Latitude, Longitude, AccessInstructions)
VALUES
    (1001, 1, 1, 'SITE-MDC-HQ', N'Metropolis Data Center - Campus North', N'102 Silicon Blvd, Suite 400', N'Santa Clara', '95054', 37.386052, -121.964172, N'Badge required at security gate. Roof access key in security box #4.'),
    (1001, 2, 2, 'SITE-BBL-BLDG3', N'Bay BioPharma Research Building 3', N'452 Genetics Way', N'South San Francisco', '94080', 37.654656, -122.407745, N'Cleanroom suit mandatory in Sector B. Check in with reception.');
SET IDENTITY_INSERT fsm.Sites OFF;
GO

-- 6. Seed Customers & Sites for Apex Industrial (Tenant 1002)
SET IDENTITY_INSERT fsm.Customers ON;
INSERT INTO fsm.Customers (TenantId, Id, CustomerCode, CompanyName, PrimaryContactName, PrimaryEmail, PrimaryPhone, BillingAddress)
VALUES
    (1002, 1, 'CUST-OLYMPIC-MFG', N'Olympic Precision Manufacturing', N'Gregory Vance', 'gvance@olympicmfg.com', '+1-206-555-7700', N'880 Industrial Way, Seattle, WA');
SET IDENTITY_INSERT fsm.Customers OFF;
GO

SET IDENTITY_INSERT fsm.Sites ON;
INSERT INTO fsm.Sites (TenantId, Id, CustomerId, SiteCode, SiteName, AddressLine, City, PostalCode, Latitude, Longitude, AccessInstructions)
VALUES
    (1002, 1, 1, 'SITE-OPM-MAIN', N'Olympic Factory Floor - Cell 7', N'882 Industrial Way', N'Seattle', '98108', 47.548020, -122.321450, N'Ear protection and steel-toed boots required.');
SET IDENTITY_INSERT fsm.Sites OFF;
GO

-- 7. Seed Technicians
SET IDENTITY_INSERT fsm.Technicians ON;
INSERT INTO fsm.Technicians (TenantId, Id, UserId, TechnicianCode, DisplayName, MobilePhone, PrimaryTerritory, HomeBaseLatitude, HomeBaseLongitude, CurrentStatus, LastKnownLatitude, LastKnownLongitude, LastLocationUpdatedAtUtc)
VALUES
    (1001, 1, 2003, 'TECH-101', N'Marcus Vance', '+1-415-555-0103', N'Bay Area South', 37.338208, -121.886329, 'AVAILABLE', 37.387120, -121.963500, SYSUTCDATETIME()),
    (1001, 2, 2004, 'TECH-102', N'Elena Rostova', '+1-415-555-0104', N'Peninsula & SF', 37.774929, -122.419416, 'AVAILABLE', 37.653200, -122.406800, SYSUTCDATETIME()),
    (1002, 1, 2006, 'TECH-201', N'Rachel Kim', '+1-206-555-0202', N'Greater Seattle', 47.606209, -122.332071, 'AVAILABLE', 47.549100, -122.320900, SYSUTCDATETIME());
SET IDENTITY_INSERT fsm.Technicians OFF;
GO

-- 8. Seed Initial Work Orders for Alpha HVAC (Tenant 1001)
SET IDENTITY_INSERT fsm.WorkOrders ON;
INSERT INTO fsm.WorkOrders (TenantId, Id, OrderNumber, CustomerId, SiteId, Title, Description, Status, Priority, PriorityWeight, SlaResponseDeadlineUtc, SlaResolutionDeadlineUtc, EstimatedDurationMinutes)
VALUES
    (1001, 1, 'WO-2026-001', 1, 1, N'CRAC Unit 4 High Temperature Compressor Lockout', N'Metropolis Server Room B is triggering thermal alerts (+84°F). Computer Room Air Handler (CRAH-04) compressor #2 locked out on high discharge pressure.', 'SCHEDULED', 'CRITICAL', 4, DATEADD(hour, 1, SYSUTCDATETIME()), DATEADD(hour, 4, SYSUTCDATETIME()), 120),
    (1001, 2, 'WO-2026-002', 2, 2, N'Quarterly Cleanroom HEPA Filter & Pressure Differential Certification', N'Mandatory quarterly calibration of pressure differentials in cleanroom suites 101-104. Verify Magnehelic gauges and replace pre-filters.', 'NEW', 'HIGH', 3, DATEADD(hour, 4, SYSUTCDATETIME()), DATEADD(hour, 24, SYSUTCDATETIME()), 180),
    (1001, 3, 'WO-2026-003', 1, 1, N'Glycol Loop Pump 1 Vibration Anomaly Inspection', N'Telemetry reports 4.2mm/s vibration on primary glycol circulation pump motor bearing. Perform acoustic analysis and shaft alignment check.', 'NEW', 'MEDIUM', 2, DATEADD(hour, 8, SYSUTCDATETIME()), DATEADD(hour, 48, SYSUTCDATETIME()), 90);
SET IDENTITY_INSERT fsm.WorkOrders OFF;
GO

-- 9. Seed Work Order Assignment for WO-2026-001
SET IDENTITY_INSERT fsm.Assignments ON;
INSERT INTO fsm.Assignments (TenantId, Id, WorkOrderId, TechnicianId, ScheduledStartTimeUtc, ScheduledEndTimeUtc, AssignmentStatus, AssignedByUserId)
VALUES
    (1001, 1, 1, 1, DATEADD(minute, 30, SYSUTCDATETIME()), DATEADD(minute, 150, SYSUTCDATETIME()), 'SCHEDULED', 2002);
SET IDENTITY_INSERT fsm.Assignments OFF;
GO

-- Re-enable RLS enforcement by clearing bypass flag
EXEC sys.sp_set_session_context @key = N'BypassRLS', @value = NULL;
GO
