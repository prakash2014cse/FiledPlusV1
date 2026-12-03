package com.fieldplus.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

/**
 * Spring Boot 3 REST Controller for Video Modules:
 * - Module 9: INVENTORY (9 Screens: Inventory Adjustment, Stock Request, Stock Transfer,
 *             Stock Receipt/Issue, Core Return Queue, OEM Parts Queue,
 *             Part Request Approval Queue, BOQ Approval Queue, Shipment Queue)
 * - Module 11: FIELDPLUS ASSIST, IOT ALERTS & CLIENT PORTAL
 * - Module 12: ADMINISTRATION (All 6 Sub-Groups & 40 Child Screens + Roles & 92-Feature Role Privileges)
 */
@RestController
@RequestMapping("/api/v1")
@CrossOrigin(origins = "*")
public class InventoryAssistAdminRbacController {

    // =========================================================================
    // MODULE 9: INVENTORY & WAREHOUSE MANAGEMENT (9 Screens)
    // =========================================================================

    @GetMapping("/inventory/{screenName}")
    public ResponseEntity<Map<String, Object>> getInventoryScreenData(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId,
            @PathVariable String screenName) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("tenantId", tenantId);
        payload.put("screenName", screenName);
        payload.put("warehouse", "WH-RAK-01 (Ras Al Khaimah Main Depot)");
        payload.put("records", List.of(
                Map.of("docNo", "INV-2026-881", "partCode", "PRT-VH-900", "partName", "Centrifugal Blower Assembly", "qty", 4, "status", "Approved"),
                Map.of("docNo", "INV-2026-882", "partCode", "PRT-AC-410A", "partName", "R410A Refrigerant Cylinder 11.3kg", "qty", 10, "status", "Pending Approval")
        ));
        return ResponseEntity.ok(payload);
    }

    @PostMapping("/inventory/{screenName}")
    @Transactional
    public ResponseEntity<Map<String, Object>> submitInventoryTransaction(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId,
            @RequestHeader(value = "X-Actor-Name", defaultValue = "admin@fieldplus.io") String actor,
            @PathVariable String screenName,
            @RequestBody Map<String, Object> body) {
        Map<String, Object> created = new LinkedHashMap<>(body);
        created.put("tenantId", tenantId);
        created.put("screenName", screenName);
        created.put("docNo", "INV-" + (890 + new Random().nextInt(900)));
        created.put("submittedBy", actor);
        created.put("submittedAtUtc", Instant.now().toString());
        return ResponseEntity.ok(created);
    }

    // =========================================================================
    // MODULE 11: ASSIST QUEUE, IOT ALERTS & CLIENT PORTAL
    // =========================================================================

    @GetMapping("/assist/iot-alerts")
    public ResponseEntity<List<Map<String, Object>>> listIotAlerts(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId) {
        return ResponseEntity.ok(List.of(
                Map.of(
                        "alertId", "IOT-9901",
                        "tenantId", tenantId,
                        "equipmentTag", "TAG-KEO-002",
                        "customerName", "KEO International Consultants",
                        "telemetryMetric", "Compressor Discharge Temp > 118°C",
                        "severity", "CRITICAL",
                        "status", "Open"
                ),
                Map.of(
                        "alertId", "IOT-9902",
                        "tenantId", tenantId,
                        "equipmentTag", "TAG-KEO-004",
                        "customerName", "Julphar Gulf Pharma",
                        "telemetryMetric", "Cleanroom Differential Pressure < 12 Pa",
                        "severity", "HIGH",
                        "status", "Open"
                )
        ));
    }

    // =========================================================================
    // MODULE 12: ADMINISTRATION (6 Sub-Groups / 40 Child Screens + 92-Feature RBAC)
    // =========================================================================

    @GetMapping("/admin-masters/{subGroup}/{screenName}")
    public ResponseEntity<Map<String, Object>> getAdminMasterRecords(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId,
            @PathVariable String subGroup,
            @PathVariable String screenName) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("tenantId", tenantId);
        response.put("subGroup", subGroup);
        response.put("screenName", screenName);
        response.put("totalFeaturesInRbacCatalog", 92);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/admin-masters/{subGroup}/{screenName}")
    @Transactional
    public ResponseEntity<Map<String, Object>> saveAdminMasterRecord(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId,
            @RequestHeader(value = "X-Actor-Name", defaultValue = "admin@fieldplus.io") String actor,
            @PathVariable String subGroup,
            @PathVariable String screenName,
            @RequestBody Map<String, Object> body) {
        Map<String, Object> saved = new LinkedHashMap<>(body);
        saved.put("tenantId", tenantId);
        saved.put("subGroup", subGroup);
        saved.put("screenName", screenName);
        saved.put("updatedBy", actor);
        saved.put("updatedAtUtc", Instant.now().toString());
        return ResponseEntity.ok(saved);
    }
}
