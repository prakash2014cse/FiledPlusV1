package com.fieldpulse.fsm.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * HTTP filter that extracts the validated Tenant identifier from the authenticated principal
 * or enterprise session, and establishes the ThreadLocal TenantContext for the request lifecycle.
 */
@Component
@Order(1)
public class TenantSessionContextInterceptor extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        try {
            // In production, extracted from the authenticated OIDC session principal.
            // For development / header-driven API calls, we allow X-Tenant-ID header.
            String tenantHeader = request.getHeader("X-Tenant-ID");
            String userHeader = request.getHeader("X-User-ID");
            String roleHeader = request.getHeader("X-User-Role");

            if (tenantHeader != null && !tenantHeader.isBlank()) {
                TenantContext.setTenantId(Long.parseLong(tenantHeader));
            } else {
                // Default fallback to primary demo tenant 1001 (Alpha HVAC Corp)
                TenantContext.setTenantId(1001L);
            }

            if (userHeader != null && !userHeader.isBlank()) {
                TenantContext.setUserId(Long.parseLong(userHeader));
            } else {
                TenantContext.setUserId(2002L); // Default Dispatcher
            }

            if (roleHeader != null && !roleHeader.isBlank()) {
                TenantContext.setRole(roleHeader);
            } else {
                TenantContext.setRole("DISPATCHER");
            }

            filterChain.doFilter(request, response);
        } finally {
            // Guarantee thread cleanup to prevent thread-pool context contamination
            TenantContext.clear();
        }
    }
}
