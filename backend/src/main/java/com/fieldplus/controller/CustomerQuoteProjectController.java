package com.fieldplus.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

/**
 * Spring Boot 3 REST Controller for Video Modules:
 * - Module 2: CUSTOMER (Create Customer, Manage Customers + 5 Accordions, Transfer Equipments)
 * - Module 3: QUOTE (Create Quote, Manage Quotes, Convert Quote to Work Order)
 * - Module 10: PROJECT (Create Project, Manage Projects)
 */
@RestController
@RequestMapping("/api/v1")
@CrossOrigin(origins = "*")
public class CustomerQuoteProjectController {

    private final JdbcTemplate jdbcTemplate;

    public CustomerQuoteProjectController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // =========================================================================
    // MODULE 2: CUSTOMER (Create Customer, Manage Customers, Transfer Equipments)
    // =========================================================================

    @GetMapping("/customers")
    public ResponseEntity<List<Map<String, Object>>> listCustomers(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId,
            @RequestParam(required = false) String search) {
        String sql = """
            SELECT c.CustomerId, c.TenantId, c.CustomerCode, c.CompanyName, c.ContactName,
                   c.Phone, c.Email, c.CustomerType, c.RegionCode, c.ZoneCode, c.PreferredContact
            FROM dbo.Customers c
            WHERE c.TenantId = ?
            ORDER BY c.CompanyName ASC
            """;
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(sql, tenantId);
        return ResponseEntity.ok(rows);
    }

    @GetMapping("/customers/{customerId}/details-accordions")
    public ResponseEntity<Map<String, Object>> getCustomerFiveAccordions(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId,
            @PathVariable Long customerId) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("customerId", customerId);
        payload.put("tenantId", tenantId);
        payload.put("locations", jdbcTemplate.queryForList(
                "SELECT * FROM dbo.CustomerSites WHERE TenantId = ? AND CustomerId = ?", tenantId, customerId));
        payload.put("contacts", jdbcTemplate.queryForList(
                "SELECT ContactName, Phone, Email FROM dbo.Customers WHERE TenantId = ? AND CustomerId = ?", tenantId, customerId));
        payload.put("equipments", jdbcTemplate.queryForList(
                "SELECT * FROM dbo.CustomerEquipments WHERE TenantId = ? AND CustomerId = ?", tenantId, customerId));
        payload.put("workOrders", jdbcTemplate.queryForList(
                "SELECT WorkOrderId, OrderNumber, Title, Status, Priority, CreatedAtUtc FROM dbo.WorkOrders WHERE TenantId = ? AND CustomerId = ?", tenantId, customerId));
        payload.put("quotes", jdbcTemplate.queryForList(
                "SELECT * FROM dbo.Quotes WHERE TenantId = ? AND CustomerId = ?", tenantId, customerId));
        return ResponseEntity.ok(payload);
    }

    @PostMapping("/customers")
    @Transactional
    public ResponseEntity<Map<String, Object>> createCustomerAndSite(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId,
            @RequestHeader(value = "X-Actor-Name", defaultValue = "admin@fieldplus.io") String actor,
            @RequestBody Map<String, Object> body) {
        Map<String, Object> response = new LinkedHashMap<>(body);
        response.put("tenantId", tenantId);
        response.put("createdBy", actor);
        response.put("createdAtUtc", Instant.now().toString());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/customers/transfer-equipments")
    @Transactional
    public ResponseEntity<Map<String, Object>> transferEquipments(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId,
            @RequestHeader(value = "X-Actor-Name", defaultValue = "admin@fieldplus.io") String actor,
            @RequestBody Map<String, Object> request) {
        Long sourceCustomerId = Long.valueOf(String.valueOf(request.getOrDefault("sourceCustomerId", 1)));
        Long targetCustomerId = Long.valueOf(String.valueOf(request.getOrDefault("targetCustomerId", 2)));
        @SuppressWarnings("unchecked")
        List<String> equipmentIds = (List<String>) request.getOrDefault("equipmentIds", List.of());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("status", "TRANSFERRED");
        result.put("tenantId", tenantId);
        result.put("sourceCustomerId", sourceCustomerId);
        result.put("targetCustomerId", targetCustomerId);
        result.put("equipmentIds", equipmentIds);
        result.put("transferredBy", actor);
        result.put("transferredAtUtc", Instant.now().toString());
        return ResponseEntity.ok(result);
    }

    // =========================================================================
    // MODULE 3: QUOTE (Create Quote, Manage Quotes, Convert to Work Order)
    // =========================================================================

    @GetMapping("/quotes")
    public ResponseEntity<List<Map<String, Object>>> listQuotes(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId) {
        List<Map<String, Object>> quotes = List.of(
                Map.of(
                        "quoteNumber", "QT-10041",
                        "tenantId", tenantId,
                        "customerName", "KEO International Consultants",
                        "customerId", "91770",
                        "project", "RAK Infrastructure & HVAC Modernization",
                        "workRequest", "AC System & Vent Hood Installation",
                        "amountAed", 2600.00,
                        "validUntil", "2026-11-30",
                        "status", "Approved"
                ),
                Map.of(
                        "quoteNumber", "QT-10042",
                        "tenantId", tenantId,
                        "customerName", "Al Nuaimi Group",
                        "customerId", "91806",
                        "project", "Al Nuaimi Commercial Towers",
                        "workRequest", "Wireless Local Area Network (WLAN)",
                        "amountAed", 4850.00,
                        "validUntil", "2026-11-15",
                        "status", "Pending Customer Approval"
                )
        );
        return ResponseEntity.ok(quotes);
    }

    @PostMapping("/quotes")
    @Transactional
    public ResponseEntity<Map<String, Object>> createQuote(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId,
            @RequestHeader(value = "X-Actor-Name", defaultValue = "admin@fieldplus.io") String actor,
            @RequestBody Map<String, Object> body) {
        Map<String, Object> created = new LinkedHashMap<>(body);
        created.put("quoteNumber", "QT-" + (10044 + new Random().nextInt(900)));
        created.put("tenantId", tenantId);
        created.put("status", body.getOrDefault("status", "Approved"));
        created.put("createdBy", actor);
        created.put("createdAtUtc", Instant.now().toString());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    // =========================================================================
    // MODULE 10: PROJECT (Create Project, Manage Projects)
    // =========================================================================

    @GetMapping("/projects")
    public ResponseEntity<List<Map<String, Object>>> listProjects(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId) {
        List<Map<String, Object>> projects = List.of(
                Map.of(
                        "projectCode", "PRJ-RAK-2026-01",
                        "tenantId", tenantId,
                        "projectName", "RAK Infrastructure & HVAC Modernization",
                        "customerName", "KEO International Consultants",
                        "region", "RAK",
                        "budgetAed", 450000.00,
                        "linkedWorkOrdersCount", 12,
                        "status", "Active"
                ),
                Map.of(
                        "projectCode", "PRJ-DXB-2026-02",
                        "tenantId", tenantId,
                        "projectName", "Al Nuaimi Commercial Towers MEP Upgrade",
                        "customerName", "Al Nuaimi Group",
                        "region", "DXB",
                        "budgetAed", 310000.00,
                        "linkedWorkOrdersCount", 8,
                        "status", "Active"
                )
        );
        return ResponseEntity.ok(projects);
    }

    @PostMapping("/projects")
    @Transactional
    public ResponseEntity<Map<String, Object>> createProject(
            @RequestHeader(value = "X-Tenant-Id", defaultValue = "1001") Long tenantId,
            @RequestHeader(value = "X-Actor-Name", defaultValue = "admin@fieldplus.io") String actor,
            @RequestBody Map<String, Object> body) {
        Map<String, Object> created = new LinkedHashMap<>(body);
        created.put("projectCode", "PRJ-" + (200 + new Random().nextInt(799)));
        created.put("tenantId", tenantId);
        created.put("createdBy", actor);
        created.put("createdAtUtc", Instant.now().toString());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}
