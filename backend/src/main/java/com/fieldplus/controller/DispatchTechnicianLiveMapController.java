package com.fieldplus.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

/**
 * Spring Boot 3 REST Controller for Video Modules:
 * - Module 6: DISPATCH (Dispatch Board, Bulk Scheduling Queue, Email & SMS Broadcast,
 *             Approval Queue [Work Order / Vendor / Punch List], Invoice Queue, Field Status,
 *             Incident Approval Queue, Contractor Approval Queue, Bulk Cancellation Queue,
 *             Bulk Completion Queue)
 * - Module 7: TECHNICIAN (Technician Jobs + Dual SLA Clocks & 8 Tabs, In House Jobs Queue,
 *             Knowledge Centre, Technician Availability, Shifts, Time Off Approval Queue,
 *             Quick Update Availability)
 * - Module 8: LIVE MAP (Status Based Live Map, GPS Based Live Map, Technician GPS History,
 *             Job Route Map)
 */
@RestController
@RequestMapping("/api/v1")
@CrossOrigin(origins = "*")
public class DispatchTechnicianLiveMapController {

    // =========================================================================
    // MODULE 6: DISPATCH OPERATIONAL QUEUES (All 10 Dispatch Submenus)
    // =========================================================================

    @GetMapping("/dispatch/queues/{queueName}")
    public ResponseEntity<Map<String, Object>> getDispatchQueue(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId,
            @PathVariable String queueName,
            @RequestParam(defaultValue = "Work Order Approval Queue") String subTab) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("tenantId", tenantId);
        response.put("queueName", queueName);
        response.put("subTab", subTab);
        response.put("items", List.of(
                Map.of(
                        "woNumber", "WO10071",
                        "jobNumber", "4051714",
                        "customer", "KEO International Consultants",
                        "region", "RAK / Z01",
                        "technician", "Jack Smith",
                        "amountAed", 510.00,
                        "status", "Pending Action"
                ),
                Map.of(
                        "woNumber", "WO10076",
                        "jobNumber", "4051715",
                        "customer", "Al Nuaimi Group",
                        "region", "RAK / Z01",
                        "technician", "Mark Taylor",
                        "amountAed", 250.00,
                        "status", "Ready for Processing"
                )
        ));
        return ResponseEntity.ok(response);
    }

    @PostMapping("/dispatch/queues/{queueName}/batch-action")
    @Transactional
    public ResponseEntity<Map<String, Object>> executeDispatchQueueBatchAction(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId,
            @RequestHeader(value = "X-Actor-Name", defaultValue = "admin@fieldplus.io") String actor,
            @PathVariable String queueName,
            @RequestBody Map<String, Object> payload) {
        Map<String, Object> result = new LinkedHashMap<>(payload);
        result.put("tenantId", tenantId);
        result.put("queueName", queueName);
        result.put("processedBy", actor);
        result.put("processedAtUtc", Instant.now().toString());
        result.put("status", "BATCH_PROCESSED");
        return ResponseEntity.ok(result);
    }

    // =========================================================================
    // MODULE 7: TECHNICIAN HUB (7 Submenus + SLA Countdown & 8 Bottom Tabs)
    // =========================================================================

    @GetMapping("/technician/hub/{subMenu}")
    public ResponseEntity<Map<String, Object>> getTechnicianHubScreen(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId,
            @PathVariable String subMenu) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("tenantId", tenantId);
        data.put("subMenu", subMenu);
        data.put("slaTimers", Map.of(
                "responseSlaRemaining", "0 Days 06:30:53",
                "resolutionSlaRemaining", "1 Days 06:30:53"
        ));
        data.put("bottomTabs", List.of(
                "Check List", "Forms", "Parts", "Additional Charges",
                "Previous Jobs", "Serial #", "Tag #", "Logs"
        ));
        return ResponseEntity.ok(data);
    }

    @PostMapping("/technician/availability/quick-update")
    @Transactional
    public ResponseEntity<Map<String, Object>> quickUpdateTechnicianAvailability(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId,
            @RequestBody Map<String, Object> payload) {
        Map<String, Object> result = new LinkedHashMap<>(payload);
        result.put("tenantId", tenantId);
        result.put("updatedAtUtc", Instant.now().toString());
        return ResponseEntity.ok(result);
    }

    // =========================================================================
    // MODULE 8: LIVE MAP (4 Map Modes: Status, GPS, GPS History, Job Route)
    // =========================================================================

    @GetMapping("/live-map/{mapMode}")
    public ResponseEntity<Map<String, Object>> getLiveMapTelemetry(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId,
            @PathVariable String mapMode) {
        Map<String, Object> mapPayload = new LinkedHashMap<>();
        mapPayload.put("tenantId", tenantId);
        mapPayload.put("mapMode", mapMode);
        mapPayload.put("centerLat", 25.7895);
        mapPayload.put("centerLng", 55.9432);
        mapPayload.put("region", "Ras Al Khaimah (RAK)");
        mapPayload.put("pins", List.of(
                Map.of("techName", "Jack Smith", "status", "ON_SITE", "lat", 25.7912, "lng", 55.9455, "woNumber", "WO10071"),
                Map.of("techName", "Mark Taylor", "status", "EN_ROUTE", "lat", 25.7830, "lng", 55.9380, "woNumber", "WO10076"),
                Map.of("techName", "Thomas", "status", "AVAILABLE", "lat", 25.7980, "lng", 55.9510, "woNumber", "WO10052")
        ));
        return ResponseEntity.ok(mapPayload);
    }
}
