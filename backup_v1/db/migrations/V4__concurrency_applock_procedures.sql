-- ============================================================================
-- Flyway Migration: V4__concurrency_applock_procedures.sql
-- Description: Concurrency-safe atomic technician booking with sp_getapplock
-- Dialect: Microsoft SQL Server 2022
-- ============================================================================

CREATE OR ALTER PROCEDURE fsm.sp_BookTechnicianSchedule
    @TenantId BIGINT,
    @WorkOrderId BIGINT,
    @TechnicianId BIGINT,
    @StartTimeUtc DATETIME2(3),
    @EndTimeUtc DATETIME2(3),
    @AssignedByUserId BIGINT,
    @NewAssignmentId BIGINT OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    -- Basic parameter validation
    IF @StartTimeUtc >= @EndTimeUtc
    BEGIN
        RAISERROR(N'Invalid booking interval: StartTimeUtc must precede EndTimeUtc.', 16, 1);
        RETURN -1;
    END

    -- Formulate fine-grained resource lock string scoped to Tenant and Technician
    DECLARE @LockResource NVARCHAR(255) = N'Lock:TechSchedule:' + CAST(@TenantId AS NVARCHAR(20)) + N':' + CAST(@TechnicianId AS NVARCHAR(20));
    DECLARE @LockResult INT;

    BEGIN TRANSACTION;

    -- 1. Acquire transaction-scoped exclusive lock
    EXEC @LockResult = sys.sp_getapplock
        @Resource = @LockResource,
        @LockMode = 'Exclusive',
        @LockOwner = 'Transaction',
        @LockTimeout = 5000; -- 5 seconds timeout to avoid indefinite deadlocks

    IF @LockResult < 0
    BEGIN
        ROLLBACK TRANSACTION;
        RAISERROR(N'Failed to acquire schedule lock for technician (Timeout or Deadlock).', 16, 2);
        RETURN -2;
    END

    -- 2. Check for overlapping active assignments for this technician
    IF EXISTS (
        SELECT 1 
        FROM fsm.Assignments WITH (UPDLOCK)
        WHERE TenantId = @TenantId
          AND TechnicianId = @TechnicianId
          AND AssignmentStatus NOT IN ('CANCELLED', 'REJECTED')
          AND ScheduledStartTimeUtc < @EndTimeUtc
          AND ScheduledEndTimeUtc > @StartTimeUtc
    )
    BEGIN
        ROLLBACK TRANSACTION;
        RAISERROR(N'Scheduling Conflict: Technician already has an active overlapping booking in this time window.', 16, 3);
        RETURN -3;
    END

    -- 3. Verify Work Order is not already closed or cancelled
    DECLARE @CurrentWoStatus VARCHAR(25);
    SELECT @CurrentWoStatus = Status 
    FROM fsm.WorkOrders WITH (UPDLOCK)
    WHERE TenantId = @TenantId AND Id = @WorkOrderId;

    IF @CurrentWoStatus IS NULL
    BEGIN
        ROLLBACK TRANSACTION;
        RAISERROR(N'Work Order not found in current tenant scope.', 16, 4);
        RETURN -4;
    END

    IF @CurrentWoStatus IN ('RESOLVED', 'VERIFIED', 'CLOSED', 'CANCELLED')
    BEGIN
        ROLLBACK TRANSACTION;
        RAISERROR(N'Cannot assign technician to a work order with status: %s', 16, 5, @CurrentWoStatus);
        RETURN -5;
    END

    -- 4. Insert assignment record
    INSERT INTO fsm.Assignments (
        TenantId,
        WorkOrderId,
        TechnicianId,
        ScheduledStartTimeUtc,
        ScheduledEndTimeUtc,
        AssignmentStatus,
        AssignedByUserId
    )
    VALUES (
        @TenantId,
        @WorkOrderId,
        @TechnicianId,
        @StartTimeUtc,
        @EndTimeUtc,
        'SCHEDULED',
        @AssignedByUserId
    );

    SET @NewAssignmentId = SCOPE_IDENTITY();

    -- 5. Transition Work Order state to SCHEDULED if currently NEW
    IF @CurrentWoStatus = 'NEW'
    BEGIN
        UPDATE fsm.WorkOrders
        SET Status = 'SCHEDULED',
            UpdatedAtUtc = SYSUTCDATETIME()
        WHERE TenantId = @TenantId AND Id = @WorkOrderId;
    END

    -- 6. Log audit event
    INSERT INTO fsm.AuditLogs (
        TenantId,
        ActorUserId,
        ActorEmail,
        ActionType,
        EntityType,
        EntityId,
        PreviousState,
        NewState
    )
    VALUES (
        @TenantId,
        @AssignedByUserId,
        'dispatcher@fieldpulse.internal',
        'DISPATCH_BOOKING',
        'Assignment',
        @NewAssignmentId,
        @CurrentWoStatus,
        N'Assigned to Technician ' + CAST(@TechnicianId AS NVARCHAR(20))
    );

    COMMIT TRANSACTION;
    RETURN 0;
END;
GO
