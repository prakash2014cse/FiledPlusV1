-- ============================================================================
-- Flyway Migration: V1__init_multitenant_core.sql
-- Description: Core relational schema for FieldPulse Enterprise FSM SaaS
-- Dialect: Microsoft SQL Server 2022 (Linux / Azure SQL)
-- Standards: TenantId BIGINT NOT NULL on all tenant entities, Composite FKs,
--            ROWVERSION for optimistic concurrency, UTC DATETIME2(3) timestamps.
-- ============================================================================

-- Ensure schemas exist
IF NOT EXISTS (SELECT * FROM sys.schemas WHERE name = 'fsm')
BEGIN
    EXEC('CREATE SCHEMA fsm');
END
GO

-- ----------------------------------------------------------------------------
-- 1. SaaS Control Plane & Identity
-- ----------------------------------------------------------------------------

-- Global Tenants Table
CREATE TABLE fsm.Tenants (
    Id BIGINT IDENTITY(1001, 1) NOT NULL,
    Code VARCHAR(30) NOT NULL,
    Name NVARCHAR(100) NOT NULL,
    SubscriptionPlan VARCHAR(30) NOT NULL DEFAULT 'ENTERPRISE',
    MaxTechnicians INT NOT NULL DEFAULT 50,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_Tenants_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_Tenants_UpdatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT PK_Tenants PRIMARY KEY CLUSTERED (Id),
    CONSTRAINT UQ_Tenants_Code UNIQUE (Code)
);
GO

-- Global Users (Linked to Auth0 / Okta OIDC Issuer + Subject)
CREATE TABLE fsm.Users (
    Id BIGINT IDENTITY(2001, 1) NOT NULL,
    OidcIssuer VARCHAR(255) NOT NULL,
    OidcSubject VARCHAR(150) NOT NULL,
    Email VARCHAR(255) NOT NULL,
    FullName NVARCHAR(100) NOT NULL,
    PhoneNumber VARCHAR(30) NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_Users_CreatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT PK_Users PRIMARY KEY CLUSTERED (Id),
    CONSTRAINT UQ_Users_Oidc UNIQUE (OidcIssuer, OidcSubject),
    CONSTRAINT UQ_Users_Email UNIQUE (Email)
);
GO

-- Tenant Memberships (Multi-Tenant User Association)
CREATE TABLE fsm.TenantMemberships (
    TenantId BIGINT NOT NULL,
    UserId BIGINT NOT NULL,
    RoleCode VARCHAR(30) NOT NULL, -- 'ADMIN', 'DISPATCHER', 'TECHNICIAN', 'BILLING'
    IsActive BIT NOT NULL DEFAULT 1,
    AssignedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_TenantMemberships_AssignedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT PK_TenantMemberships PRIMARY KEY CLUSTERED (TenantId, UserId),
    CONSTRAINT FK_TenantMemberships_Tenant FOREIGN KEY (TenantId) REFERENCES fsm.Tenants(Id),
    CONSTRAINT FK_TenantMemberships_User FOREIGN KEY (UserId) REFERENCES fsm.Users(Id)
);
GO

-- ----------------------------------------------------------------------------
-- 2. Customer & Site Management (Tenant-Scoped)
-- ----------------------------------------------------------------------------

CREATE TABLE fsm.Customers (
    TenantId BIGINT NOT NULL,
    Id BIGINT IDENTITY(1, 1) NOT NULL,
    CustomerCode VARCHAR(30) NOT NULL,
    CompanyName NVARCHAR(150) NOT NULL,
    PrimaryContactName NVARCHAR(100) NOT NULL,
    PrimaryEmail VARCHAR(255) NOT NULL,
    PrimaryPhone VARCHAR(30) NOT NULL,
    BillingAddress NVARCHAR(255) NOT NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_Customers_CreatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT PK_Customers PRIMARY KEY CLUSTERED (TenantId, Id),
    CONSTRAINT UQ_Customers_Code UNIQUE (TenantId, CustomerCode),
    CONSTRAINT FK_Customers_Tenant FOREIGN KEY (TenantId) REFERENCES fsm.Tenants(Id)
);
GO

CREATE TABLE fsm.Sites (
    TenantId BIGINT NOT NULL,
    Id BIGINT IDENTITY(1, 1) NOT NULL,
    CustomerId BIGINT NOT NULL,
    SiteCode VARCHAR(30) NOT NULL,
    SiteName NVARCHAR(150) NOT NULL,
    AddressLine NVARCHAR(255) NOT NULL,
    City NVARCHAR(100) NOT NULL,
    PostalCode VARCHAR(20) NOT NULL,
    Latitude DECIMAL(9, 6) NOT NULL,
    Longitude DECIMAL(9, 6) NOT NULL,
    AccessInstructions NVARCHAR(500) NULL,
    CreatedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_Sites_CreatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT PK_Sites PRIMARY KEY CLUSTERED (TenantId, Id),
    CONSTRAINT UQ_Sites_Code UNIQUE (TenantId, SiteCode),
    CONSTRAINT FK_Sites_Customer FOREIGN KEY (TenantId, CustomerId) REFERENCES fsm.Customers(TenantId, Id)
);
GO

-- ----------------------------------------------------------------------------
-- 3. Workforce, Technicians & Skills
-- ----------------------------------------------------------------------------

CREATE TABLE fsm.Technicians (
    TenantId BIGINT NOT NULL,
    Id BIGINT IDENTITY(1, 1) NOT NULL,
    UserId BIGINT NOT NULL,
    TechnicianCode VARCHAR(30) NOT NULL,
    DisplayName NVARCHAR(100) NOT NULL,
    MobilePhone VARCHAR(30) NOT NULL,
    PrimaryTerritory NVARCHAR(50) NOT NULL,
    HomeBaseLatitude DECIMAL(9, 6) NOT NULL,
    HomeBaseLongitude DECIMAL(9, 6) NOT NULL,
    CurrentStatus VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE', -- 'AVAILABLE', 'EN_ROUTE', 'ON_SITE', 'OFF_DUTY'
    LastKnownLatitude DECIMAL(9, 6) NULL,
    LastKnownLongitude DECIMAL(9, 6) NULL,
    LastLocationUpdatedAtUtc DATETIME2(3) NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    RowVersion ROWVERSION NOT NULL,
    CONSTRAINT PK_Technicians PRIMARY KEY CLUSTERED (TenantId, Id),
    CONSTRAINT UQ_Technicians_Code UNIQUE (TenantId, TechnicianCode),
    CONSTRAINT FK_Technicians_Tenant FOREIGN KEY (TenantId) REFERENCES fsm.Tenants(Id),
    CONSTRAINT FK_Technicians_User FOREIGN KEY (UserId) REFERENCES fsm.Users(Id)
);
GO

CREATE TABLE fsm.Skills (
    TenantId BIGINT NOT NULL,
    Id BIGINT IDENTITY(1, 1) NOT NULL,
    SkillCode VARCHAR(30) NOT NULL,
    SkillName NVARCHAR(100) NOT NULL,
    Category VARCHAR(50) NOT NULL,
    CONSTRAINT PK_Skills PRIMARY KEY CLUSTERED (TenantId, Id),
    CONSTRAINT UQ_Skills_Code UNIQUE (TenantId, SkillCode)
);
GO

CREATE TABLE fsm.TechnicianSkills (
    TenantId BIGINT NOT NULL,
    TechnicianId BIGINT NOT NULL,
    SkillId BIGINT NOT NULL,
    ProficiencyLevel VARCHAR(20) NOT NULL DEFAULT 'CERTIFIED', -- 'TRAINEE', 'CERTIFIED', 'EXPERT'
    CertifiedUntilUtc DATE NULL,
    CONSTRAINT PK_TechnicianSkills PRIMARY KEY CLUSTERED (TenantId, TechnicianId, SkillId),
    CONSTRAINT FK_TechnicianSkills_Technician FOREIGN KEY (TenantId, TechnicianId) REFERENCES fsm.Technicians(TenantId, Id),
    CONSTRAINT FK_TechnicianSkills_Skill FOREIGN KEY (TenantId, SkillId) REFERENCES fsm.Skills(TenantId, Id)
);
GO

-- ----------------------------------------------------------------------------
-- 4. Work Orders, Tasks & Scheduling
-- ----------------------------------------------------------------------------

CREATE TABLE fsm.WorkOrders (
    TenantId BIGINT NOT NULL,
    Id BIGINT IDENTITY(1, 1) NOT NULL,
    OrderNumber VARCHAR(30) NOT NULL,
    CustomerId BIGINT NOT NULL,
    SiteId BIGINT NOT NULL,
    RequiredSkillId BIGINT NULL,
    Title NVARCHAR(200) NOT NULL,
    Description NVARCHAR(MAX) NULL,
    Status VARCHAR(25) NOT NULL DEFAULT 'NEW',
    -- State Machine: NEW, SCHEDULED, DISPATCHED, ACCEPTED, EN_ROUTE, ON_SITE, IN_PROGRESS, ON_HOLD, RESOLVED, VERIFIED, CLOSED, CANCELLED
    Priority VARCHAR(15) NOT NULL DEFAULT 'MEDIUM', -- 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'
    PriorityWeight INT NOT NULL DEFAULT 2, -- 1=Low, 2=Medium, 3=High, 4=Critical
    SlaResponseDeadlineUtc DATETIME2(3) NOT NULL,
    SlaResolutionDeadlineUtc DATETIME2(3) NOT NULL,
    EstimatedDurationMinutes INT NOT NULL DEFAULT 90,
    ResolutionNotes NVARCHAR(MAX) NULL,
    ResolvedAtUtc DATETIME2(3) NULL,
    VerifiedAtUtc DATETIME2(3) NULL,
    RowVersion ROWVERSION NOT NULL,
    CreatedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_WorkOrders_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_WorkOrders_UpdatedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT PK_WorkOrders PRIMARY KEY CLUSTERED (TenantId, Id),
    CONSTRAINT UQ_WorkOrders_OrderNumber UNIQUE (TenantId, OrderNumber),
    CONSTRAINT FK_WorkOrders_Customer FOREIGN KEY (TenantId, CustomerId) REFERENCES fsm.Customers(TenantId, Id),
    CONSTRAINT FK_WorkOrders_Site FOREIGN KEY (TenantId, SiteId) REFERENCES fsm.Sites(TenantId, Id),
    CONSTRAINT FK_WorkOrders_Skill FOREIGN KEY (TenantId, RequiredSkillId) REFERENCES fsm.Skills(TenantId, Id)
);
GO

CREATE TABLE fsm.Assignments (
    TenantId BIGINT NOT NULL,
    Id BIGINT IDENTITY(1, 1) NOT NULL,
    WorkOrderId BIGINT NOT NULL,
    TechnicianId BIGINT NOT NULL,
    ScheduledStartTimeUtc DATETIME2(3) NOT NULL,
    ScheduledEndTimeUtc DATETIME2(3) NOT NULL,
    ActualStartTimeUtc DATETIME2(3) NULL,
    ActualEndTimeUtc DATETIME2(3) NULL,
    AssignmentStatus VARCHAR(20) NOT NULL DEFAULT 'SCHEDULED', -- 'SCHEDULED', 'DISPATCHED', 'ACCEPTED', 'COMPLETED', 'CANCELLED'
    AssignedByUserId BIGINT NOT NULL,
    AssignedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_Assignments_AssignedAt DEFAULT SYSUTCDATETIME(),
    RowVersion ROWVERSION NOT NULL,
    CONSTRAINT PK_Assignments PRIMARY KEY CLUSTERED (TenantId, Id),
    CONSTRAINT FK_Assignments_WorkOrder FOREIGN KEY (TenantId, WorkOrderId) REFERENCES fsm.WorkOrders(TenantId, Id),
    CONSTRAINT FK_Assignments_Technician FOREIGN KEY (TenantId, TechnicianId) REFERENCES fsm.Technicians(TenantId, Id),
    CONSTRAINT CHK_Assignment_TimeRange CHECK (ScheduledEndTimeUtc > ScheduledStartTimeUtc)
);
GO

-- ----------------------------------------------------------------------------
-- 5. Field Checklists, Evidence & Digital Signatures
-- ----------------------------------------------------------------------------

CREATE TABLE fsm.FormSubmissions (
    TenantId BIGINT NOT NULL,
    Id BIGINT IDENTITY(1, 1) NOT NULL,
    WorkOrderId BIGINT NOT NULL,
    TechnicianId BIGINT NOT NULL,
    FormVersion VARCHAR(20) NOT NULL DEFAULT 'v1.0',
    PayloadJson NVARCHAR(MAX) NOT NULL, -- Structured JSON answers to mandatory checklist items
    CustomerSignatoryName NVARCHAR(100) NOT NULL,
    CustomerSignatureDataUrl NVARCHAR(MAX) NOT NULL, -- Base64 vector/canvas signature
    PhotoCount INT NOT NULL DEFAULT 0,
    SubmittedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_FormSubmissions_SubmittedAt DEFAULT SYSUTCDATETIME(),
    ClientOperationId VARCHAR(64) NOT NULL, -- Idempotency key from mobile client
    CONSTRAINT PK_FormSubmissions PRIMARY KEY CLUSTERED (TenantId, Id),
    CONSTRAINT UQ_FormSubmissions_ClientOp UNIQUE (TenantId, ClientOperationId),
    CONSTRAINT FK_FormSubmissions_WorkOrder FOREIGN KEY (TenantId, WorkOrderId) REFERENCES fsm.WorkOrders(TenantId, Id),
    CONSTRAINT FK_FormSubmissions_Technician FOREIGN KEY (TenantId, TechnicianId) REFERENCES fsm.Technicians(TenantId, Id)
);
GO

-- ----------------------------------------------------------------------------
-- 6. Tamper-Evident Security & Audit Trail
-- ----------------------------------------------------------------------------

CREATE TABLE fsm.AuditLogs (
    TenantId BIGINT NOT NULL,
    Id BIGINT IDENTITY(1, 1) NOT NULL,
    ActorUserId BIGINT NOT NULL,
    ActorEmail VARCHAR(255) NOT NULL,
    ActionType VARCHAR(50) NOT NULL, -- 'STATUS_TRANSITION', 'DISPATCH_BOOKING', 'CHECKLIST_SUBMIT'
    EntityType VARCHAR(50) NOT NULL, -- 'WorkOrder', 'Assignment', 'FormSubmission'
    EntityId BIGINT NOT NULL,
    PreviousState NVARCHAR(MAX) NULL,
    NewState NVARCHAR(MAX) NOT NULL,
    IpAddress VARCHAR(45) NULL,
    UserAgent NVARCHAR(255) NULL,
    RecordedAtUtc DATETIME2(3) NOT NULL CONSTRAINT DF_AuditLogs_RecordedAt DEFAULT SYSUTCDATETIME(),
    CONSTRAINT PK_AuditLogs PRIMARY KEY CLUSTERED (TenantId, Id)
);
GO
