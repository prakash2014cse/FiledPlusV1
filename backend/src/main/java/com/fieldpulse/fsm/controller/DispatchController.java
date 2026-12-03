package com.fieldpulse.fsm.controller;

import com.fieldpulse.fsm.config.TenantContext;
import com.fieldpulse.fsm.service.DispatchService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/v1/dispatch")
public class DispatchController {

    private final DispatchService dispatchService;
    private final JdbcTemplate jdbcTemplate;

    public DispatchController(DispatchService dispatchService, JdbcTemplate jdbcTemplate) {
        this.dispatchService = dispatchService;
        this.jdbcTemplate = jdbcTemplate;
    }

    public record ScheduleBookingRequest(
            @NotNull Long workOrderId,
            @NotNull Long technicianId,
            @NotNull Instant startTimeUtc,
            @NotNull Instant endTimeUtc
    ) {}

    @GetMapping("/technicians")
    public ResponseEntity<List<Map<String, Object>>> getTechnicians() {
        Long tenantId = TenantContext.requireTenantId();
        String sql = """
            SELECT t.Id, t.TechnicianCode, t.DisplayName, t.MobilePhone, t.PrimaryTerritory,
                   t.CurrentStatus, t.LastKnownLatitude, t.LastKnownLongitude, t.LastLocationUpdatedAtUtc
            FROM fsm.Technicians t
            WHERE t.TenantId = ? AND t.IsActive = 1
            ORDER BY t.DisplayName ASC
        """;
        return ResponseEntity.ok(jdbcTemplate.queryForList(sql, tenantId));
    }

    @PostMapping("/schedule")
    public ResponseEntity<Map<String, Object>> scheduleBooking(@Valid @RequestBody ScheduleBookingRequest request) {
        Long assignmentId = dispatchService.bookTechnicianSchedule(
                request.workOrderId(),
                request.technicianId(),
                request.startTimeUtc(),
                request.endTimeUtc()
        );

        return ResponseEntity.ok(Map.of(
                "status", "CONFIRMED",
                "assignmentId", assignmentId,
                "workOrderId", request.workOrderId(),
                "technicianId", request.technicianId(),
                "startTimeUtc", request.startTimeUtc().toString(),
                "endTimeUtc", request.endTimeUtc().toString()
        ));
    }
}
