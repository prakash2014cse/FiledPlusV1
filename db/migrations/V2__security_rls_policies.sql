-- ============================================================================
-- Flyway Migration: V2__security_rls_policies.sql
-- Description: SQL Server Row-Level Security (RLS) security policies
-- Dialect: Microsoft SQL Server 2022
-- Security Model: SESSION_CONTEXT(N'TenantId') comparison with SCHEMABINDING.
--                 Enforces database-level tenant isolation even if application
--                 query omits "WHERE TenantId = ...".
-- ============================================================================

IF NOT EXISTS (SELECT * FROM sys.schemas WHERE name = 'sec')
BEGIN
    EXEC('CREATE SCHEMA sec');
END
GO

-- ----------------------------------------------------------------------------
-- Security Predicate Function (Inline Table-Valued Function)
-- ----------------------------------------------------------------------------
-- Returns 1 row when:
-- 1. TenantId matches the currently set SESSION_CONTEXT(N'TenantId')
-- 2. OR when IS_MEMBER('db_owner') = 1 AND SESSION_CONTEXT(N'BypassRLS') = 'TRUE'
--    (restricted to maintenance/migration jobs only, never for runtime users)
-- ----------------------------------------------------------------------------

CREATE OR ALTER FUNCTION sec.fn_tenant_security_predicate(@TenantId BIGINT)
RETURNS TABLE
WITH SCHEMABINDING
AS
RETURN (
    SELECT 1 AS AccessGranted
    WHERE 
        -- Match active session context
        @TenantId = CAST(SESSION_CONTEXT(N'TenantId') AS BIGINT)
        OR (
            IS_MEMBER('db_owner') = 1 
            AND CAST(SESSION_CONTEXT(N'BypassRLS') AS VARCHAR(10)) = 'TRUE'
        )
);
GO

-- ----------------------------------------------------------------------------
-- Security Policy: Applies Filter & Block Predicates across all Tenant Tables
-- ----------------------------------------------------------------------------

CREATE SECURITY POLICY sec.TenantSecurityPolicy
    -- Customers
    ADD FILTER PREDICATE sec.fn_tenant_security_predicate(TenantId) ON fsm.Customers,
    ADD BLOCK PREDICATE sec.fn_tenant_security_predicate(TenantId) ON fsm.Customers AFTER INSERT,
    ADD BLOCK PREDICATE sec.fn_tenant_security_predicate(TenantId) ON fsm.Customers AFTER UPDATE,

    -- Sites
    ADD FILTER PREDICATE sec.fn_tenant_security_predicate(TenantId) ON fsm.Sites,
    ADD BLOCK PREDICATE sec.fn_tenant_security_predicate(TenantId) ON fsm.Sites AFTER INSERT,
    ADD BLOCK PREDICATE sec.fn_tenant_security_predicate(TenantId) ON fsm.Sites AFTER UPDATE,

    -- Technicians
    ADD FILTER PREDICATE sec.fn_tenant_security_predicate(TenantId) ON fsm.Technicians,
    ADD BLOCK PREDICATE sec.fn_tenant_security_predicate(TenantId) ON fsm.Technicians AFTER INSERT,
    ADD BLOCK PREDICATE sec.fn_tenant_security_predicate(TenantId) ON fsm.Technicians AFTER UPDATE,

    -- Skills
    ADD FILTER PREDICATE sec.fn_tenant_security_predicate(TenantId) ON fsm.Skills,
    ADD BLOCK PREDICATE sec.fn_tenant_security_predicate(TenantId) ON fsm.Skills AFTER INSERT,

    -- WorkOrders
    ADD FILTER PREDICATE sec.fn_tenant_security_predicate(TenantId) ON fsm.WorkOrders,
    ADD BLOCK PREDICATE sec.fn_tenant_security_predicate(TenantId) ON fsm.WorkOrders AFTER INSERT,
    ADD BLOCK PREDICATE sec.fn_tenant_security_predicate(TenantId) ON fsm.WorkOrders AFTER UPDATE,

    -- Assignments
    ADD FILTER PREDICATE sec.fn_tenant_security_predicate(TenantId) ON fsm.Assignments,
    ADD BLOCK PREDICATE sec.fn_tenant_security_predicate(TenantId) ON fsm.Assignments AFTER INSERT,
    ADD BLOCK PREDICATE sec.fn_tenant_security_predicate(TenantId) ON fsm.Assignments AFTER UPDATE,

    -- FormSubmissions
    ADD FILTER PREDICATE sec.fn_tenant_security_predicate(TenantId) ON fsm.FormSubmissions,
    ADD BLOCK PREDICATE sec.fn_tenant_security_predicate(TenantId) ON fsm.FormSubmissions AFTER INSERT,

    -- AuditLogs
    ADD FILTER PREDICATE sec.fn_tenant_security_predicate(TenantId) ON fsm.AuditLogs,
    ADD BLOCK PREDICATE sec.fn_tenant_security_predicate(TenantId) ON fsm.AuditLogs AFTER INSERT
WITH (STATE = ON, SCHEMABINDING = ON);
GO
