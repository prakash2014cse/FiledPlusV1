-- =============================================================================
-- V5__all_11_modules_92_features_schema.sql
-- Complete SQL Server 2022 Schema for All 11 Primary Modules & 92 Video Features
-- =============================================================================

-- 1. RoleFeaturePrivileges (92-Feature Granular RBAC Matrix)
IF OBJECT_ID('dbo.RoleFeaturePrivileges', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.RoleFeaturePrivileges (
        PrivilegeId BIGINT IDENTITY(1,1) PRIMARY KEY,
        TenantId BIGINT NOT NULL,
        RoleCode NVARCHAR(64) NOT NULL,
        FeatureKey NVARCHAR(128) NOT NULL,
        ModuleKey NVARCHAR(64) NOT NULL,
        SubGroup NVARCHAR(64) NULL,
        FeatureName NVARCHAR(128) NOT NULL,
        CanView BIT NOT NULL DEFAULT 1,
        CanAdd BIT NOT NULL DEFAULT 1,
        CanEdit BIT NOT NULL DEFAULT 1,
        CanUpdate BIT NOT NULL DEFAULT 1,
        CanDelete BIT NOT NULL DEFAULT 1,
        CanExportApprove BIT NOT NULL DEFAULT 1,
        UpdatedAtUtc DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_RoleFeaturePrivileges UNIQUE (TenantId, RoleCode, FeatureKey)
    );
END;
GO

-- 2. WorkOrderMasterCatalog (Administration > Work Order > Work Order Master)
IF OBJECT_ID('dbo.WorkOrderMasterCatalog', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.WorkOrderMasterCatalog (
        MasterId BIGINT IDENTITY(1,1) PRIMARY KEY,
        TenantId BIGINT NOT NULL,
        Category NVARCHAR(100) NOT NULL,
        WorkType NVARCHAR(150) NOT NULL,
        WorkRequest NVARCHAR(200) NOT NULL,
        WorkGroup NVARCHAR(80) NOT NULL DEFAULT 'Field Technician',
        PriceToCustomer DECIMAL(18,2) NOT NULL DEFAULT 0.00,
        TechnicianCost DECIMAL(18,2) NOT NULL DEFAULT 0.00,
        PricingUnit NVARCHAR(40) NOT NULL DEFAULT 'Each',
        DurationDays INT NOT NULL DEFAULT 0,
        DurationHours INT NOT NULL DEFAULT 1,
        DurationMins INT NOT NULL DEFAULT 30,
        SchedulingMode NVARCHAR(40) NOT NULL DEFAULT 'Automatic',
        AutoAccept BIT NOT NULL DEFAULT 1,
        AddDriveTime BIT NOT NULL DEFAULT 1,
        IsCrewJob BIT NOT NULL DEFAULT 0,
        Status NVARCHAR(30) NOT NULL DEFAULT 'Active'
    );
END;
GO

-- 3. CustomerEquipments (Customer > Manage Customers > Equipments Accordion & Transfer Equipments)
IF OBJECT_ID('dbo.CustomerEquipments', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.CustomerEquipments (
        EquipmentId NVARCHAR(64) PRIMARY KEY,
        TenantId BIGINT NOT NULL,
        CustomerId BIGINT NOT NULL,
        SiteId BIGINT NULL,
        EquipmentName NVARCHAR(200) NOT NULL,
        Brand NVARCHAR(100) NOT NULL,
        Model NVARCHAR(100) NOT NULL,
        SerialNumber NVARCHAR(100) NOT NULL,
        TagNumber NVARCHAR(100) NOT NULL,
        WarrantyStatus NVARCHAR(40) NOT NULL DEFAULT 'In Warranty',
        InstalledDate DATE NULL
    );
END;
GO

-- 4. Quotes (Module 3: Quote > Create Quote & Manage Quotes)
IF OBJECT_ID('dbo.Quotes', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Quotes (
        QuoteId BIGINT IDENTITY(1,1) PRIMARY KEY,
        TenantId BIGINT NOT NULL,
        QuoteNumber NVARCHAR(50) NOT NULL,
        CustomerId BIGINT NOT NULL,
        ProjectName NVARCHAR(200) NULL,
        WorkRequest NVARCHAR(250) NOT NULL,
        AmountAed DECIMAL(18,2) NOT NULL,
        ValidUntil DATE NOT NULL,
        Status NVARCHAR(50) NOT NULL DEFAULT 'Approved',
        CreatedAtUtc DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
    );
END;
GO

-- 5. PreventiveMaintenanceSchedules (Module 5: PM > Create/Manage PM & Equipment PM Schedules)
IF OBJECT_ID('dbo.PreventiveMaintenanceSchedules', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.PreventiveMaintenanceSchedules (
        PmScheduleId BIGINT IDENTITY(1,1) PRIMARY KEY,
        TenantId BIGINT NOT NULL,
        PmCode NVARCHAR(50) NOT NULL,
        ScheduleType NVARCHAR(40) NOT NULL DEFAULT 'STANDARD', -- STANDARD | EQUIPMENT | TEMPLATE
        Title NVARCHAR(250) NOT NULL,
        CustomerId BIGINT NULL,
        EquipmentId NVARCHAR(64) NULL,
        Frequency NVARCHAR(50) NOT NULL,
        RecurrencePattern NVARCHAR(200) NOT NULL,
        PreferredSlot NVARCHAR(100) NOT NULL,
        SchedulingMode NVARCHAR(40) NOT NULL DEFAULT 'Automatic',
        WorkType NVARCHAR(150) NOT NULL,
        WorkRequest NVARCHAR(200) NOT NULL,
        AssignedTechnicianName NVARCHAR(120) NULL,
        NextRunDate DATE NOT NULL,
        Status NVARCHAR(40) NOT NULL DEFAULT 'Active'
    );
END;
GO

-- 6. InventoryTransactionsAndQueues (Module 9: All 9 Inventory & Warehouse Screens)
IF OBJECT_ID('dbo.InventoryTransactionsAndQueues', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.InventoryTransactionsAndQueues (
        TransactionId BIGINT IDENTITY(1,1) PRIMARY KEY,
        TenantId BIGINT NOT NULL,
        DocumentNumber NVARCHAR(64) NOT NULL,
        QueueType NVARCHAR(80) NOT NULL, -- ADJUSTMENT | STOCK_REQUEST | STOCK_TRANSFER | RECEIPT_ISSUE | CORE_RETURN | OEM_PARTS | PART_APPROVAL | BOQ_APPROVAL | SHIPMENT
        WarehouseCode NVARCHAR(64) NOT NULL,
        PartCode NVARCHAR(64) NOT NULL,
        PartName NVARCHAR(200) NOT NULL,
        Quantity INT NOT NULL,
        UnitCostAed DECIMAL(18,2) NOT NULL DEFAULT 0.00,
        WorkOrderNumber NVARCHAR(64) NULL,
        Status NVARCHAR(50) NOT NULL DEFAULT 'Approved',
        CreatedBy NVARCHAR(120) NOT NULL,
        CreatedAtUtc DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
    );
END;
GO

-- 7. Projects (Module 10: Project > Create Project & Manage Projects)
IF OBJECT_ID('dbo.Projects', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.Projects (
        ProjectId BIGINT IDENTITY(1,1) PRIMARY KEY,
        TenantId BIGINT NOT NULL,
        ProjectCode NVARCHAR(64) NOT NULL,
        ProjectName NVARCHAR(250) NOT NULL,
        CustomerId BIGINT NOT NULL,
        RegionCode NVARCHAR(50) NOT NULL,
        BudgetAed DECIMAL(18,2) NOT NULL DEFAULT 0.00,
        StartDate DATE NOT NULL,
        EndDate DATE NULL,
        Status NVARCHAR(40) NOT NULL DEFAULT 'Active'
    );
END;
GO

-- 8. AdministrationMasterRecords (Module 12: All 6 Admin Sub-Groups & 40 Child Screens)
IF OBJECT_ID('dbo.AdministrationMasterRecords', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.AdministrationMasterRecords (
        RecordId BIGINT IDENTITY(1,1) PRIMARY KEY,
        TenantId BIGINT NOT NULL,
        AdminSubGroup NVARCHAR(80) NOT NULL,
        ScreenName NVARCHAR(100) NOT NULL,
        RecordCode NVARCHAR(80) NOT NULL,
        RecordName NVARCHAR(200) NOT NULL,
        ConfigurationJson NVARCHAR(MAX) NULL,
        Status NVARCHAR(40) NOT NULL DEFAULT 'Active',
        UpdatedAtUtc DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
    );
END;
GO
