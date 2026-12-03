package com.fieldplus.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

/**
 * Spring Boot 3 REST Controller for Video Modules:
 * - Module 4: WORK ORDER (Quick Work Order, 4-Step Create Work Order Wizard, Manage Work Orders,
 *             Work Order Details 5 Accordions, Import Work Orders, Bulk Upload Attachments,
 *             Authorize Customer Work Orders, Edit Job Drawer, Vendor Payment Adjustment Drawer,
 *             Add Pricing Drawer)
 * - Module 5: PM - PREVENTIVE MAINTENANCE (Create PM Schedule, Manage PM Schedules,
 *             Create Equipment PM Schedule, Manage Equipment PM Schedules, Manage PM Schedule Templates)
 */
@RestController
@RequestMapping("/api/v1")
@CrossOrigin(origins = "*")
public class WorkOrderAndPmController {

    // =========================================================================
    // MODULE 4: WORK ORDER SUITE ENDPOINTS
    // =========================================================================

    @PostMapping("/work-orders/quick")
    @Transactional
    public ResponseEntity<Map<String, Object>> createQuickWorkOrder(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId,
            @RequestHeader(value = "X-Actor-Name", defaultValue = "admin@fieldplus.io") String actor,
            @RequestBody Map<String, Object> payload) {
        String orderNumber = "WO" + (10080 + new Random().nextInt(900));
        String jobNumber = String.valueOf(4051725 + new Random().nextInt(900));
        Map<String, Object> created = new LinkedHashMap<>(payload);
        created.put("tenantId", tenantId);
        created.put("orderNumber", orderNumber);
        created.put("jobNumber", jobNumber);
        created.put("status", Boolean.TRUE.equals(payload.get("autoSchedule")) ? "SCHEDULED" : "NEW");
        created.put("createdBy", actor);
        created.put("createdAtUtc", Instant.now().toString());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PostMapping("/work-orders/import")
    @Transactional
    public ResponseEntity<Map<String, Object>> importWorkOrdersBatch(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId,
            @RequestHeader(value = "X-Actor-Name", defaultValue = "admin@fieldplus.io") String actor,
            @RequestBody Map<String, Object> payload) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("status", "IMPORT_SUCCESS");
        result.put("tenantId", tenantId);
        result.put("importedCount", payload.getOrDefault("rowCount", 15));
        result.put("importedBy", actor);
        result.put("importedAtUtc", Instant.now().toString());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/work-orders/bulk-attachments")
    @Transactional
    public ResponseEntity<Map<String, Object>> bulkUploadAttachments(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId,
            @RequestHeader(value = "X-Actor-Name", defaultValue = "admin@fieldplus.io") String actor,
            @RequestBody Map<String, Object> payload) {
        Map<String, Object> result = new LinkedHashMap<>(payload);
        result.put("status", "ATTACHMENTS_LINKED");
        result.put("tenantId", tenantId);
        result.put("uploadedBy", actor);
        result.put("uploadedAtUtc", Instant.now().toString());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/work-orders/authorize")
    @Transactional
    public ResponseEntity<Map<String, Object>> authorizeCustomerWorkOrders(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId,
            @RequestHeader(value = "X-Actor-Name", defaultValue = "admin@fieldplus.io") String actor,
            @RequestBody Map<String, Object> payload) {
        Map<String, Object> result = new LinkedHashMap<>(payload);
        result.put("status", payload.getOrDefault("decision", "AUTHORIZED"));
        result.put("tenantId", tenantId);
        result.put("authorizedBy", actor);
        result.put("authorizedAtUtc", Instant.now().toString());
        return ResponseEntity.ok(result);
    }

    @PatchMapping("/work-orders/{woId}/vendor-adjustment")
    @Transactional
    public ResponseEntity<Map<String, Object>> adjustVendorCost(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId,
            @PathVariable Long woId,
            @RequestBody Map<String, Object> payload) {
        double vendorCost = Double.parseDouble(String.valueOf(payload.getOrDefault("vendorCost", 50.0)));
        double adjustment = Double.parseDouble(String.valueOf(payload.getOrDefault("adjustment", 0.0)));
        Map<String, Object> result = new LinkedHashMap<>(payload);
        result.put("workOrderId", woId);
        result.put("tenantId", tenantId);
        result.put("vendorCostAfterAdjustment", vendorCost + adjustment);
        result.put("updatedAtUtc", Instant.now().toString());
        return ResponseEntity.ok(result);
    }

    // =========================================================================
    // MODULE 5: PREVENTIVE MAINTENANCE (PM) SUITE ENDPOINTS (5 Screens)
    // =========================================================================

    @GetMapping("/pm-schedules")
    public ResponseEntity<List<Map<String, Object>>> listPmSchedules(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId,
            @RequestParam(defaultValue = "STANDARD") String scheduleType) {
        List<Map<String, Object>> list = List.of(
                Map.of(
                        "pmId", "PM-000142",
                        "tenantId", tenantId,
                        "scheduleType", scheduleType,
                        "title", "Quarterly Rooftop AC & Vent Hood PM",
                        "customerName", "KEO International Consultants",
                        "frequency", "Weekly",
                        "pattern", "Weekly (Every 1 Week on Monday, Thursday)",
                        "slot", "09:00 AM - 12:00 PM",
                        "schedulingMode", "Automatic",
                        "assignedTech", "Jack Smith",
                        "status", "Active"
                ),
                Map.of(
                        "pmId", "PM-000143",
                        "tenantId", tenantId,
                        "scheduleType", scheduleType,
                        "title", "Monthly Chiller & FAHU Filter Inspection",
                        "customerName", "Al Nuaimi Group",
                        "frequency", "Monthly",
                        "pattern", "Monthly (1st Monday of every month)",
                        "slot", "10:00 AM - 01:00 PM",
                        "schedulingMode", "Automatic",
                        "assignedTech", "Mark Taylor",
                        "status", "Active"
                )
        );
        return ResponseEntity.ok(list);
    }

    @PostMapping("/pm-schedules")
    @Transactional
    public ResponseEntity<Map<String, Object>> createPmSchedule(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId,
            @RequestHeader(value = "X-Actor-Name", defaultValue = "admin@fieldplus.io") String actor,
            @RequestBody Map<String, Object> body) {
        Map<String, Object> created = new LinkedHashMap<>(body);
        created.put("pmId", "PM-000" + (144 + new Random().nextInt(800)));
        created.put("tenantId", tenantId);
        created.put("status", "Active");
        created.put("createdBy", actor);
        created.put("createdAtUtc", Instant.now().toString());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/pm-templates")
    public ResponseEntity<List<Map<String, Object>>> listPmTemplates(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId) {
        return ResponseEntity.ok(List.of(
                Map.of(
                        "templateId", "PMT-101",
                        "tenantId", tenantId,
                        "templateName", "ASHRAE Level-2 HVAC & Chiller PM Checklist",
                        "workType", "AC System Installation",
                        "durationHours", 2,
                        "taskCount", 12,
                        "status", "Active"
                ),
                Map.of(
                        "templateId", "PMT-102",
                        "tenantId", tenantId,
                        "templateName", "Commercial Kitchen Vent Hood Fire & Airflow PM",
                        "workType", "Ventilator Unit Installation",
                        "durationHours", 1.5,
                        "taskCount", 8,
                        "status", "Active"
                )
        ));
    }
}
