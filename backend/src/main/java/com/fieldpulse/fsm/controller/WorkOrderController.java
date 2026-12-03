package com.fieldpulse.fsm.controller;

import com.fieldpulse.fsm.config.TenantContext;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/v1/work-orders")
public class WorkOrderController {

    private final JdbcTemplate jdbcTemplate;

    public WorkOrderController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public record StateTransitionRequest(
            @NotBlank String targetStatus,
            String reasonNotes,
            Double latitude,
            Double longitude
    ) {}

    public record ChecklistSubmissionRequest(
            @NotBlank String clientOperationId,
            @NotBlank String customerSignatoryName,
            @NotBlank String customerSignatureDataUrl,
            @NotNull Map<String, Object> checklistAnswers,
            int photoCount
    ) {}

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> listWorkOrders(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String priority) {
        Long tenantId = TenantContext.requireTenantId();

        String sql = """
            SELECT wo.Id, wo.OrderNumber, wo.Title, wo.Description, wo.Status, wo.Priority,
                   wo.PriorityWeight, wo.SlaResponseDeadlineUtc, wo.SlaResolutionDeadlineUtc,
                   wo.EstimatedDurationMinutes, c.CompanyName, s.SiteName, s.City,
                   a.TechnicianId, t.DisplayName AS AssignedTechnicianName,
                   a.ScheduledStartTimeUtc, a.ScheduledEndTimeUtc
            FROM fsm.WorkOrders wo
            JOIN fsm.Customers c ON wo.TenantId = c.TenantId AND wo.CustomerId = c.Id
            JOIN fsm.Sites s ON wo.TenantId = s.TenantId AND wo.SiteId = s.Id
            LEFT JOIN fsm.Assignments a ON wo.TenantId = a.TenantId AND wo.Id = a.WorkOrderId AND a.AssignmentStatus != 'CANCELLED'
            LEFT JOIN fsm.Technicians t ON a.TenantId = t.TenantId AND a.TechnicianId = t.Id
            WHERE wo.TenantId = ?
            ORDER BY wo.PriorityWeight DESC, wo.CreatedAtUtc ASC
        """;

        List<Map<String, Object>> rows = jdbcTemplate.queryForList(sql, tenantId);
        return ResponseEntity.ok(rows);
    }

    @PostMapping("/{id}/transition")
    public ResponseEntity<Map<String, Object>> transitionStatus(
            @PathVariable Long id,
            @Valid @RequestBody StateTransitionRequest request) {
        Long tenantId = TenantContext.requireTenantId();
        Long actorUserId = TenantContext.getUserId() != null ? TenantContext.getUserId() : 2003L;

        // Verify current status
        String currentStatusSql = "SELECT Status FROM fsm.WorkOrders WHERE TenantId = ? AND Id = ?";
        List<String> statuses = jdbcTemplate.query(currentStatusSql, (rs, rowNum) -> rs.getString("Status"), tenantId, id);

        if (statuses.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        String currentStatus = statuses.get(0);

        // Update status
        String updateSql = "UPDATE fsm.WorkOrders SET Status = ?, UpdatedAtUtc = SYSUTCDATETIME() WHERE TenantId = ? AND Id = ?";
        jdbcTemplate.update(updateSql, request.targetStatus(), tenantId, id);

        // Record tamper-evident audit event
        String auditSql = """
            INSERT INTO fsm.AuditLogs (TenantId, ActorUserId, ActorEmail, ActionType, EntityType, EntityId, PreviousState, NewState)
            VALUES (?, ?, 'technician@fieldpulse.internal', 'STATUS_TRANSITION', 'WorkOrder', ?, ?, ?)
        """;
        jdbcTemplate.update(auditSql, tenantId, actorUserId, id, currentStatus, request.targetStatus() + (request.reasonNotes() != null ? " (" + request.reasonNotes() + ")" : ""));

        return ResponseEntity.ok(Map.of(
                "workOrderId", id,
                "previousStatus", currentStatus,
                "newStatus", request.targetStatus(),
                "updatedAtUtc", Instant.now().toString()
        ));
    }

    @PostMapping("/{id}/checklist")
    public ResponseEntity<Map<String, Object>> submitChecklist(
            @PathVariable Long id,
            @Valid @RequestBody ChecklistSubmissionRequest request) {
        Long tenantId = TenantContext.requireTenantId();
        Long actorUserId = TenantContext.getUserId() != null ? TenantContext.getUserId() : 2003L;

        // Idempotency check on ClientOperationId
        String checkOpSql = "SELECT COUNT(1) FROM fsm.FormSubmissions WHERE TenantId = ? AND ClientOperationId = ?";
        Integer count = jdbcTemplate.queryForObject(checkOpSql, Integer.class, tenantId, request.clientOperationId());
        if (count != null && count > 0) {
            return ResponseEntity.ok(Map.of(
                    "status", "ALREADY_PROCESSED",
                    "clientOperationId", request.clientOperationId()
            ));
        }

        // Insert submission record
        String insertSql = """
            INSERT INTO fsm.FormSubmissions (TenantId, WorkOrderId, TechnicianId, PayloadJson, CustomerSignatoryName, CustomerSignatureDataUrl, PhotoCount, ClientOperationId)
            VALUES (?, ?, 1, ?, ?, ?, ?, ?)
        """;
        jdbcTemplate.update(insertSql, tenantId, id, request.checklistAnswers().toString(), request.customerSignatoryName(), request.customerSignatureDataUrl(), request.photoCount(), request.clientOperationId());

        // Update Work Order to RESOLVED
        jdbcTemplate.update("UPDATE fsm.WorkOrders SET Status = 'RESOLVED', ResolvedAtUtc = SYSUTCDATETIME() WHERE TenantId = ? AND Id = ?", tenantId, id);

        // Audit log
        jdbcTemplate.update(
                "INSERT INTO fsm.AuditLogs (TenantId, ActorUserId, ActorEmail, ActionType, EntityType, EntityId, PreviousState, NewState) VALUES (?, ?, 'mobile-sync@fieldpulse.internal', 'CHECKLIST_SUBMIT', 'WorkOrder', ?, 'IN_PROGRESS', 'RESOLVED')",
                tenantId, actorUserId, id
        );

        return ResponseEntity.ok(Map.of(
                "status", "SUCCESS",
                "workOrderId", id,
                "newStatus", "RESOLVED"
        ));
    }
}
