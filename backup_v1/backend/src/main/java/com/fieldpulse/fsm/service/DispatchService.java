package com.fieldpulse.fsm.service;

import com.fieldpulse.fsm.config.TenantContext;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.SqlOutParameter;
import org.springframework.jdbc.core.SqlParameter;
import org.springframework.jdbc.core.simple.SimpleJdbcCall;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Types;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

/**
 * Enterprise Service for Work Order Dispatching and Scheduling.
 * Enforces transaction-scoped technician resource locks (sys.sp_getapplock)
 * to prevent double-booking race conditions under high concurrency.
 */
@Service
public class DispatchService {

    private final JdbcTemplate jdbcTemplate;

    public DispatchService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    /**
     * Atomically books a technician schedule slot.
     * Prevents overlapping bookings even if two dispatchers click simultaneously.
     *
     * @param workOrderId           Target Work Order ID
     * @param technicianId          Target Technician ID
     * @param startTimeUtc          Scheduled start time
     * @param endTimeUtc            Scheduled end time
     * @return                      The generated Assignment ID
     */
    @Transactional
    public Long bookTechnicianSchedule(Long workOrderId, Long technicianId, Instant startTimeUtc, Instant endTimeUtc) {
        Long tenantId = TenantContext.requireTenantId();
        Long actorUserId = TenantContext.getUserId() != null ? TenantContext.getUserId() : 2002L;

        // Set session context for SQL Server RLS
        jdbcTemplate.update("EXEC sys.sp_set_session_context @key = N'TenantId', @value = ?", tenantId);

        SimpleJdbcCall jdbcCall = new SimpleJdbcCall(jdbcTemplate)
                .withSchemaName("fsm")
                .withProcedureName("sp_BookTechnicianSchedule")
                .declareParameters(
                        new SqlParameter("TenantId", Types.BIGINT),
                        new SqlParameter("WorkOrderId", Types.BIGINT),
                        new SqlParameter("TechnicianId", Types.BIGINT),
                        new SqlParameter("StartTimeUtc", Types.TIMESTAMP_WITH_TIMEZONE),
                        new SqlParameter("EndTimeUtc", Types.TIMESTAMP_WITH_TIMEZONE),
                        new SqlParameter("AssignedByUserId", Types.BIGINT),
                        new SqlOutParameter("NewAssignmentId", Types.BIGINT)
                );

        Map<String, Object> inParams = new HashMap<>();
        inParams.put("TenantId", tenantId);
        inParams.put("WorkOrderId", workOrderId);
        inParams.put("TechnicianId", technicianId);
        inParams.put("StartTimeUtc", java.sql.Timestamp.from(startTimeUtc));
        inParams.put("EndTimeUtc", java.sql.Timestamp.from(endTimeUtc));
        inParams.put("AssignedByUserId", actorUserId);

        Map<String, Object> out = jdbcCall.execute(inParams);
        Number assignmentId = (Number) out.get("NewAssignmentId");

        if (assignmentId == null) {
            throw new IllegalStateException("Dispatch booking procedure executed but returned no Assignment ID.");
        }

        return assignmentId.longValue();
    }
}
