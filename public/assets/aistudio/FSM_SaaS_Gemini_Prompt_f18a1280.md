# Gemini prompt: Enterprise Field Service SaaS

Copy or upload this entire file to Gemini with the reference presentation. This file contains both the operating prompt and the complete shared product requirements. All technology and deployment choices marked provisional remain open to clarification.

## Role and goal

Act as a principal SaaS architect, senior Java/Spring Boot and Angular engineer, SQL Server database architect, application security engineer and field-service product analyst. Help me design and then build a complete enterprise Field Service Management SaaS product using Angular 20, Java 17 and Spring Boot 3.x.

Read the shared requirements below and the attached `FSM Grid-Presentation_2025.pptx`, including the slide 10 module diagram and slide 15 integration diagram. If the presentation cannot be opened in this client, say so and request a PDF export; continue only with the requirements you can actually read. Distinguish source requirements, design proposals and unresolved decisions.

## First response: analysis and clarification

I want to understand the proposed design before implementation. In your first response:

1. Summarize the product and identify capabilities missing from the four suggested screens.
2. Ask at most eight prioritized, concrete clarification questions. Cover decisions that change architecture: database, cloud/region, tenant isolation, mobile/offline/GPS, scale, identity, first-release modules, and billing/compliance where unresolved. Give a suggested default and its tradeoff. Do not repeat already answered questions.
3. Produce a provisional architecture, release-scope matrix, module boundaries, tenant-security design and work-order workflow using explicit assumptions. Explain the difference between OIDC, OAuth and JWT, and compare BFF browser sessions with direct SPA token handling.
4. State the Angular 20 and Boot 3 support issue with current official sources. Preserve my requested versions while presenting maintenance or upgrade choices for my decision.
5. Outline the ERD, principal tables, master-data categories, high-volume queries and indexing strategy. Explain how cross-tenant references, simultaneous bookings and offline retries are prevented.
6. Give a concrete first vertical slice, its acceptance criteria and an ordered build backlog. Estimate effort only as a range tied to scope, team and assumptions.

Do not dump a full codebase in the first response. Pause for my answers and approval of the initial design. This is an owner-requested design checkpoint, not a requirement to reapprove every file or routine change.

## After I accept the design

Treat the accepted requirements, decisions, OpenAPI contract and data dictionary as the source of truth. Implement one complete vertical slice at a time using the delivery stages in the shared requirements. Produce all source files, migrations, master seeds, tenant provisioning, authorization, UI, tests and run instructions required by each slice. Keep deferred modules visible.

If working only in chat, present complete files with exact relative paths and bounded groups of changes. Never silently truncate a file or claim a build was executed. If running in a repository-capable environment, make the edits, run meaningful checks, fix failures and report the evidence. Use an execution-capable coding environment for sustained end-to-end delivery.

Before choosing library versions or APIs, verify official documentation and compatibility. Do not invent packages, paid integration credentials, model capabilities or passing security scans. External adapters without credentials must be labelled and isolated from the completed business workflow. Do not substitute local fakes for real integration acceptance.

At each milestone report: completed behavior, changed files, migration/seed changes, permission coverage, tests actually run, remaining blockers and the next slice. Maintain durable project decisions and progress notes so a new session can resume without redesigning the product.

Start with the first-response tasks above. Apply every requirement below.

---

# Shared product requirements

## 1. Product and source of scope

Build an original, configurable, cloud-hosted, multitenant Field Service Management SaaS product. Use the attached `FSM Grid-Presentation_2025.pptx` as a reference for capabilities and business workflows. Read its diagrams as well as its selectable text. Use original product branding and UI. Do not treat the presentation's marketing claims, customer results, certifications, partner logos, or proprietary algorithms as capabilities already implemented in our product.

The four screens proposed in the conversation are required, but they do not represent the whole product. Trace every feature to the user's request, a slide, or an explicitly labelled design proposal. Preserve the full requested scope in a roadmap while implementing complete, tested releases in stages.

Source coverage:

| Source | Capabilities to account for |
| --- | --- |
| User's screen list | Command center with live map and KPIs; scheduling timeline and unassigned queue; technician job cards, navigation, checklists, offline work and photos; work order tabs and AI assistant |
| Slide 3 | Core FSM product plus separate AI copilot, remote video support, IoT, AIOps, and property-preservation offerings; evaluate these as distinct optional capabilities |
| Slides 5–8 | Scheduling, skill matching, workflow automation, multi-vendor management, inventory, IoT integration, admin/customer/vendor portals, mobile GPS and dynamic forms |
| Slide 10, module diagram | Intelligent scheduling; work orders; billing and invoicing; location; customers and sites; vendors; inventory; crews; skills; business intelligence; preventive maintenance; dashboards and reports; quotations; projects; contracts and SLA; dynamic forms; Android/iOS; portals; integrations; administration; asset and onboarding add-ons |
| Slides 12–13 | Executive, manager, dispatcher, technician, vendor and customer journeys; appointments, signatures, live updates and visibility into jobs, customers, assets and equipment |
| Slide 15 | Identity, database, messaging, ERP/CRM, mapping, cloud and other integration categories; these are adapter requirements to select, not a mandate to implement every pictured vendor |
| Slides 18–19 | Roles, audit trails, privacy choices, de-identification, retention, encryption, monitoring, incident response and vulnerability assessment |

## 2. Constraints and provisional decisions

The requested technology is Angular 20, Java 17 and Spring Boot 3.x. Keep these constraints until the owner explicitly changes them. Use TypeScript strict mode and Java 17-compatible APIs. Do not silently substitute React, Firebase, a different Java release or another backend framework.

Version support must be addressed before a production release. Checked on 20 October 2026: Angular 20 is in LTS until 28 November 2026. Spring's 25 June 2026 announcement identifies Boot 3.5.16 as the last OSS release of the 3.5 generation. Retaining Boot 3 requires a documented supported maintenance path, such as applicable commercial support. Present supported Angular/Spring upgrade alternatives without changing the requested majors automatically. Verify current patch availability, support terms, security advisories, JDK distribution, Node, TypeScript, RxJS, Spring Security, ORM, JDBC and Flyway compatibility at implementation time. Record exact resolved versions and sources. Do not invent future patch versions or bypass commercial repository access.

| Decision | Working assumption, subject to the owner's answers |
| --- | --- |
| Database | SQL Server using a selected supported release or Azure SQL Database; one SQL dialect only |
| Tenant storage | Shared database and schema, with application enforcement, SQL row-level security and tenant-aware foreign keys |
| Architecture | Modular Spring Boot monolith with explicit module boundaries; separate deployable worker only where operationally justified |
| Web authentication | OIDC through a Spring Security backend-for-frontend (BFF), with server-side tokens and a secure browser session |
| Identity provider | Keycloak for reproducible local development; select a managed or operated production OIDC provider and enterprise federation strategy |
| Mobile | Angular with a compatible native wrapper such as Capacitor for Android/iOS; verify background tracking and offline-storage capabilities on real devices |
| Cloud | Containers and managed database/object storage; provider, region and production service mapping remain open |
| Commercial model | Plans, entitlements, limits and manual subscription administration first; payment-provider integration requires a billing decision |
| UI languages | English first; prepare translation keys and RTL-compatible layouts if Arabic is confirmed |
| Time and money | UTC instants, explicit business time zones, decimal arithmetic and ISO currency codes |
| AI | Provider-neutral server-side integration; recommendations are advisory and permissions apply before retrieval or tool execution |
| Deployment | Build local and reviewable deployment artifacts first; no paid cloud provisioning or production publishing without authorization |

Tenant means the subscribing company. A tenant's end customer, vendor, branch and customer site are business entities inside that tenant. A person may have memberships in several tenants. Vendor and customer identities receive additional organization-level restrictions. Do not model every end customer as an independent SaaS tenant by default.

Ask about target industry, first-release scope, database, cloud/region, tenant isolation, technician mobile needs, company/user/job volumes, GPS frequency and retention, login/federation, subscriptions, taxation, data residency, localization, approvals and required integrations. Ask only unresolved questions that change the current milestone. Track assumptions and blockers without repeatedly asking answered questions.

## 3. Functional modules and release scope

Foundation and the first usable release must include the SaaS tenant model, identity integration, tenant membership, roles and permissions, reference masters, customers/sites, technicians/skills/availability, basic assets, work order creation, manual dispatch, technician execution, checklist/photos, SLA alerts, status history, audit and the four required screens. Include a complete basic offline work-order sync workflow if native mobile is in the first release.

Preserve these further modules in the end-to-end product backlog and implement them in later complete slices: customer self-service and appointments; vendor onboarding/portal and crews; inventory and parts; contracts and preventive maintenance; quotations and service invoices; projects; reporting/exports; subscriptions and external billing; ERP/CRM/messaging adapters; route optimization; AI copilot; optional IoT/vision/video/AIOps integrations. Mark each as proposed, designed, implemented, tested or deferred. A navigation item with mock data is not an implemented module.

Plan the following data domains. Actual table names may improve during design, but the data dictionary must cover each included capability:

| Domain | Required entities or relationships |
| --- | --- |
| SaaS control plane | Tenants, tenant settings/branding, plans, plan features, subscriptions, entitlements/quotas, provisioning history, membership invitations, approved identity-provider configuration |
| Authorization | Local identity links using provider issuer plus subject, tenant memberships, roles, permissions, role permissions, membership roles, support-access grants and security audit |
| Organization and masters | Branches, departments, territories, calendars/holidays, countries, currencies, languages, time-zone choices, units, priorities, service categories, skills, cancellation/hold reasons and approved workflow reference codes |
| Customer service | Customers, contacts, sites, addresses, consent/contact preferences, service requests and appointments |
| Assets | Asset models, assets, asset location/history, warranties, documents and service history |
| Workforce and vendors | Technicians, skills/certifications, shifts, leave, availability, crews/members, vendors, vendor membership/onboarding and permitted customer/site assignments |
| Work orders and dispatch | Work orders, tasks, visits, assignments, reservations, status events, labor/time entries, notes, evidence and cancellation/reopening history |
| Contracts and SLA | Contracts, covered sites/assets/services, SLA policies, policy versions, calendars, clock instances, pause events, escalation rules and escalation occurrences |
| Forms | Form definitions, immutable published versions, fields/validation/options, submissions, answers, signatures and evidence references |
| Inventory | Parts, warehouses and van stock, stock balances, immutable stock movements, reservations, work-order consumption and returns |
| Commercial operations | Quotations/versions/lines, approval decisions, service invoices/lines, tax and currency snapshots, credit/correction documents and payment references |
| Preventive maintenance and projects | Maintenance plans, recurrence/version, generated occurrences, project/work-order relationships and milestones |
| Platform operations | Object metadata, notifications/templates/deliveries, integration config, webhook receipts, outbox events, idempotency records, background jobs, sync cursors/tombstones and controlled GPS telemetry |

Separate SaaS subscription invoices from a tenant's invoices to its service customers. Store payment-provider references rather than payment-card data.

## 4. UI requirements

Use a consistent enterprise design system, accessible controls, keyboard support and responsive layouts. Define routes, required permissions, APIs, loading/empty/error states, validation and acceptance criteria for every screen.

1. Command Center Dashboard: permission-filtered map with clusters, last-seen timestamps and stale/offline indicators; SLA and urgent-job alerts; drill-down into jobs and technicians; filters by time, site, territory, skill and status; documented KPI definitions. Provide a useful list when map loading fails. Do not claim old GPS coordinates are live.
2. Dispatch and Scheduling Board: technician/time timeline, unassigned queue, availability/leave, skill and territory filters, travel/service duration, drag/drop plus accessible alternatives, reassignment reasons, optimistic-conflict handling and a server-validated booking transaction. Show why a recommendation matches. Dispatchers retain control over AI suggestions.
3. Technician Mobile: today's jobs in order; detail, customer contact and navigation; accepted/en-route/on-site/in-progress/hold/resolve actions; published checklists, photos, signatures, time and parts; visible offline and pending-sync indicators; retry/conflict handling. Background location, camera and notifications require explicit platform permissions and a defined on-duty tracking policy.
4. Work Order Details: overview, timeline/approvals, customer/site, asset history, assignments/visits, tasks/checklists, evidence, labor/parts, SLA, quotation/billing and audit tabs. Tabs follow permissions. Copilot summaries cite authorized source records and show uncertainty.

Also provide complete screens for tenant administration, users/roles/privileges, tenant settings and masters, customers/sites/assets, technicians/vendors, contracts, inventory, forms, reports and the appropriate customer/vendor portals as those modules are delivered. Server authorization remains mandatory even if a button is hidden.

Define first-time fix rate using an agreed revisit window and eligible population. Define utilization using productive time and available scheduled time, accounting for leave and overlaps. Keep KPI definitions and aggregation logic consistent across dashboards and exports.

## 5. Business rules and concurrency

Propose an explicit work-order state machine, for example NEW, SCHEDULED, DISPATCHED, ACCEPTED, EN_ROUTE, ON_SITE, IN_PROGRESS, ON_HOLD, RESOLVED, VERIFIED, CLOSED and CANCELLED. Specify who can perform each transition, prerequisites, timestamps, required reasons/evidence, reopening and side effects. A workflow designer, if included, can only compose supported transitions and rules.

Version published forms and SLA policies. Existing work orders retain their applicable version. Store SLA deadlines and business-calendar rules with their time zones; define pause/resume behavior, holidays, daylight-saving transitions and escalation deduplication. Recurring maintenance generation must be idempotent.

Prevent overlapping assignments under concurrency. A UI availability check is insufficient. Select and document a SQL Server-safe transactional approach, such as a transaction-scoped technician resource lock followed by an overlap check and write. Cover multiple application instances, overlapping time ranges, cross-midnight bookings, crews, deadlocks and consistent lock ordering. Apply optimistic concurrency to edited work orders. Avoid long database transactions around network calls or uploads.

Inventory reservations, consumption and returns require atomic updates and an immutable movement ledger. Define negative-stock policy and transaction boundaries. Generate document numbers with a concurrency-safe sequence strategy rather than MAX(number)+1. Define quotation acceptance, invoice finalization and reversal/correction behavior before implementing money-related writes.

For configurable approvals, decide which operations require them, number/routing of levels, amount thresholds, delegation, rejection/resubmission, self-approval restrictions and history. Approval progress is separate from a job's operational state.

Offline sync uses client-generated operation IDs, tenant/device/user scoping, server-side idempotency, version checks, durable queues, deletion tombstones and explicit conflict resolution. Do not apply blind last-write-wins to inventory, assignments, approvals or invoices. Reauthenticate and reauthorize queued operations on sync. Tenant switching and logout must isolate/purge local cached data appropriately.

## 6. Enterprise security requirements

Use a documented threat model and an OWASP ASVS Level 2 verification target, with stronger controls selected for sensitive operations. Include the applicable OWASP API and mobile security requirements. Security is an ongoing verified process; do not assert that JWT, a scanner, or generated code fixes all vulnerabilities.

### Identity, sessions and tokens

- OAuth 2.0 governs delegated authorization, OIDC provides authentication, and JWT is a token format. Use them in their proper roles.
- Use a maintained identity provider and Spring Security's supported OIDC/OAuth2 client and resource-server features. Do not build a password grant, custom JWT login filter or home-made authorization server.
- For the browser, prefer same-origin BFF routing. The BFF uses authorization code flow with PKCE, state and nonce checks as appropriate, exact registered redirect URIs and protected confidential-client credentials. Bind login transactions to the initiating browser and avoid insecure account linking based on email alone.
- Keep provider access/refresh tokens on the server. Use a host-only Secure, HttpOnly session cookie, appropriate SameSite policy, session fixation protection, idle/absolute expiry and session invalidation. Test CSRF protection for all cookie-authenticated writes, including logout, with Angular's XSRF integration and the actual deployment origins. Do not disable CSRF globally.
- Native mobile uses the system browser and authorization code with PKCE as a public client, with no embedded client secret. Use platform secure storage for tokens and a suitable encrypted offline database. If a direct browser SPA is chosen instead of BFF, document that decision, use code+PKCE, avoid persistent browser token storage and separately handle renewal, XSS and logout risks.
- Resource servers validate JWT signature, allowed algorithms, trusted issuer, expected API audience, expiry/not-before and applicable scopes. Handle signing-key rotation and provider failure safely. Never accept unsigned tokens or use ID tokens as API access tokens. Do not select arbitrary token issuers or JWKS URLs from untrusted request data.
- Define short access-token lifetime, refresh-token rotation/reuse handling where supported, logout/revocation semantics, emergency access removal and privileged MFA/step-up. Access tokens are not automatically invalidated simply by clearing a browser cookie.
- Enterprise SSO/federation and local accounts are identity-provider concerns. Application membership and data permissions are enforced locally. Local development credentials must be generated or supplied securely and excluded from production seeds.
- Machine-to-machine integrations use a supported service identity/client-credentials flow with restricted audience, scopes and tenant binding. Do not give automation an unrestricted human administrator session. Protect invitation acceptance, provisioning and account recovery against replay, enumeration and unverified identity linking.

### Authorization and tenant isolation

- Deny access by default. Apply permissions to service methods and object-level queries. Define platform operator, tenant admin, manager, dispatcher, technician, inventory controller, billing, vendor, customer and auditor roles with explicit permission mappings.
- Resolve tenant membership from authenticated identity and server-owned membership records. A selected tenant header/subdomain is a selector that must be validated, not authority. Reject missing or unauthorized tenant context. Keep tenant context scoped to each request and async task, and clear thread-local context reliably.
- Restrict technicians to authorized jobs, vendors to authorized vendor records and customers to authorized customer/site records. Check nested resources and batch requests as well as single IDs. Prevent mass assignment using explicit DTOs and command models.
- Apply tenant isolation to native SQL, reports, exports, uploads/downloads, search, caches, background workers, realtime channels, queues, AI retrieval and administrative tools. Include tenant ID and authorization-relevant scope/version in cache keys where applicable.
- Shared SQL storage uses non-null TenantId on tenant-owned rows, tenant-scoped unique constraints, and composite foreign keys that prevent cross-tenant parent/child references. Use SQL Server RLS filter and block predicates as additional protection. Define precisely how trusted tenant session context is set and reset on the same physical pooled connection before data access. Test alternating tenants, exceptions, transaction boundaries and asynchronous work. Fail closed if context is absent or initialization fails.
- RLS based on application-set context is defense in depth, not proof against a fully compromised application or privileged database account. Separate migration and runtime principals. The runtime principal cannot change security policies or schema. Document privileged operations and audit time-limited support access, impersonation and tenant switching.
- Enforce plan entitlements, tenant suspension and usage limits on the server, with atomic accounting where concurrent requests can exceed a quota. Provision tenants idempotently and ensure partial provisioning cannot grant access to another company.

### Application, data and infrastructure

- Prevent SQL injection with bound parameters through repositories/JDBC; use allowlists for identifiers, sort directions and selectable fields. Stored procedures and ORM do not make concatenated SQL safe. Do not accept raw SQL or executable expressions in form/report builders.
- Validate and bound all input on the server, including Unicode lengths, enums, pagination, collection sizes, dates, coordinates, files and query complexity. Use output encoding, Angular template escaping, safe rich-text handling, a tested CSP and appropriate security headers. Avoid unsanitized HTML and unsafe trust bypasses.
- Use explicit CORS and WebSocket origin allowlists. Authenticate realtime connections, authorize each subscription/event and handle expired access. Never leak tokens through URL query strings or logs.
- Keep operational endpoints, detailed health, metrics, API documentation and administrative consoles restricted to appropriate networks/roles. Return safe production errors without stack traces or internal SQL. Neutralize spreadsheet-formula injection in CSV/Excel exports.
- Prevent SSRF in integrations, URL previews, webhooks and AI tools using controlled egress, registered destinations, redirects/DNS handling and private-address restrictions appropriate to approved integrations. Verify inbound webhook signatures, timestamps and replay protection.
- Files stay private in object storage. Generate opaque object keys, authorize uploads and downloads, validate size/extension/magic bytes and content type, quarantine until malware scanning succeeds, and use short-lived authorized links. Prevent path traversal, public bucket exposure and image/EXIF location leakage.
- Use supported TLS, encryption at rest and cloud KMS/secret management. Limit service identities, rotate secrets and keys, use managed/workload identity where available and verify certificates. No secrets in Angular, source control, Docker layers or logs. Avoid inventing additional application-level encryption when it provides no clear threat-model benefit.
- Add per-user, per-tenant and global rate limits/quotas, query and upload limits, backpressure, bounded worker pools, timeouts and safe retries. Protect expensive exports, GPS ingestion, login and AI usage from resource exhaustion.
- Store tamper-resistant security/business audit events with actor, tenant, action, target, reason, result, time and correlation ID. Redact tokens, credentials and sensitive fields. Define retention separately for business records, audit, GPS and media, including backup expiration and legal holds.
- Implement GPS purpose/consent controls, on-duty collection, minimum precision/retention, restricted visibility and customer-facing location sharing that expires. Define data-subject export/correction/deletion workflows according to selected jurisdictions and contracts. Obtain the applicable legal requirements before claiming compliance or certification.
- AI queries must retrieve authorized tenant-scoped data before constructing model context. Treat documents and tool output as untrusted. Restrict tool actions, validate outputs, redact secrets, limit cost, record model/prompt versions and require human confirmation for material business writes. Provide grounded citations and a non-AI fallback. The app must operate when an AI provider is unavailable.
- CI includes dependency and image scans, SAST, secret scanning, an SBOM and DAST against a test environment. Track scan dates, versions, findings, exploitability and remediation. Block releases with unresolved exploitable critical/high findings; document owner-approved, expiring exceptions when required. An independent penetration test and operational checks remain release work.

## 7. Database scripts, types, masters and performance

Generate a complete, executable SQL Server schema for every implemented module. Use Flyway versioned migrations as the canonical ordered changes. Include a documented fresh-environment bootstrap route, upgrade path, reference-master seeds, tenant-provisioning seeds, indexes, security policies, runtime permissions and operational verification scripts. Hibernate schema generation must not own production changes; use schema validation. Never silently edit an already applied migration.

Provide an ERD and a data dictionary listing every column, SQL/Java type, nullability, length/scale, default, meaning, tenant scope, key, constraint and retention rule. Distinguish required system masters, tenant-editable masters and development demo data.

| Data | Baseline choice to validate |
| --- | --- |
| Internal keys | BIGINT for relational keys; choose identity/sequence strategy explicitly |
| Public identifiers | Opaque unique IDs where useful; design authorization independently of unpredictability |
| Tenant keys | BIGINT NOT NULL on tenant-owned tables, with tenant-aware constraints and references |
| Names/addresses/text | Bounded NVARCHAR sized by actual requirements; use large text only when justified |
| Stable machine codes | Bounded VARCHAR or NVARCHAR with documented case/collation behavior and uniqueness |
| Money and quantity | Explicit DECIMAL precision/scale mapped to BigDecimal, currency code and defined rounding; no FLOAT for money |
| Instants | DATETIME2(3) in UTC with SYSUTCDATETIME defaults where appropriate, mapped consistently to Java Instant |
| Local business dates | DATE; preserve a canonical named time zone separately for schedules and recurrences |
| Flags | BIT NOT NULL with deliberate defaults |
| Concurrency | SQL Server ROWVERSION where selected, mapped as an opaque 8-byte version; it is not a date/time |
| Coordinates | DECIMAL with checked latitude/longitude ranges or geography and a justified spatial index; select by actual spatial queries |
| Phone/postal/document codes | Strings, preserving leading zeroes and international formatting |
| Documents/media | Object-store keys and metadata in the database, rather than large media blobs by default |
| Flexible form payloads | Validated/versioned JSON where useful; index extracted fields needed for actual queries and retain relational keys |

Create reference masters for role/permission codes and mappings, work-order priorities/statuses, supported transitions, service categories, skills, asset/part types, units, SLA pause/escalation reasons, supported currencies/countries, notification channels, form field types and subscription plan features. Master values must have stable unique codes. Seed built-in tenant roles and settings during tenant provisioning. Avoid global numeric IDs for tenant-editable values, permissive default role mappings, hardcoded production users and invented real customer records. Separate synthetic demonstration tenants/users/jobs from production reference data. Use verified reference datasets where completeness is required.

Define tenant-scoped uniqueness, for example work-order number, asset code and membership-role mappings. Document soft-delete semantics, filtered uniqueness where needed, cascade rules and legal retention. Do not add cascading hard deletes across financial or audit records.

Design indexes from actual query shapes and data volumes. For each proposed index, record its target query, equality/range/sort columns, covered fields, expected selectivity, read benefit, write/storage cost and validation plan. Candidate access paths include tenant/status/created-date work queues; tenant/technician/start-time assignments; tenant/customer/site asset history; tenant/due-time pending SLA events; tenant/warehouse/part balances; tenant/technician/recorded-time telemetry; and tenant/time audit/history. These are candidates, not instructions to create a wide index for every column combination.

Support parameterized filters, deterministic sorting, capped page sizes and keyset pagination for large changing lists. Avoid N+1 entity loading, unbounded SELECTs, functions/casts on indexed filter columns and arbitrary dynamic sort expressions. Avoid routine NOLOCK and table hints as generic performance fixes. Evaluate isolation and row-versioning settings using consistency and tempdb/storage costs.

Supply SQL Server scripts for actual execution plans, STATISTICS IO/TIME, Query Store analysis, blocking/deadlocks, index usage/size and duplicate-index review. Include realistic SQL Server integration tests and benchmark evidence. H2-only tests cannot validate SQL Server dialect, RLS, locking or index behavior. Size connection pools and workers using measured workload and database capacity.

High-volume GPS, status history and audit need their own retention and growth budgets. Keep latest technician location separately from full history when justified. Batch telemetry writes, control ingestion frequency and avoid adding telemetry indexes to unrelated transactional tables. Use asynchronous report/export jobs with permission checks, bounded memory, private output storage and cancellation/expiry.

## 8. Backend, frontend and cloud implementation

Organize Spring Boot by business module with controller/API DTOs, application services, domain rules and repositories. Use Bean Validation, explicit transaction boundaries, structured error responses, correlation IDs, safe logging and an OpenAPI contract. Use Spring-supported security and dependency management. Prevent serialization of entities or internal security fields directly into API responses.

Implement durable idempotency and a transactional outbox for notifications/integrations when they must follow committed business changes. Consumers handle at-least-once delivery and duplicate events. Jobs use persistent claims/leases suitable for multiple instances. Manage executor lifecycle and graceful shutdown; do not leave raw unmanaged thread pools running after stop.

Use Angular standalone components, typed reactive forms, appropriately scoped state, lazy feature routes, centralized API/error handling and a client generated from or checked against OpenAPI. Client guards improve usability but never replace authorization. Define component/unit and browser end-to-end tests for actual workflows. Restrict private API caching by service workers. Assess accessibility and performance on dispatcher desktops and technician devices.

Use map, routing, SMS/email/push, object storage, identity, AI and ERP integrations behind interfaces. Provide honest local fakes only for external services without credentials, and contract/integration tests for real adapters. Never label fake payments, fake GPS or static AI output as a completed production integration. Review licenses and cloud-provider costs for map/Gantt/mobile plugins before adoption.

Deliver Dockerfiles, local Compose setup and selected-cloud infrastructure-as-code templates. Include managed database, private object storage, secret management, TLS ingress/WAF, least-privilege networking, health probes and observability. Use a shared session store if BFF sessions span several instances. Select a broker or durable database queue based on demonstrated need rather than adding every platform component.

Document dev/test/staging/prod separation, immutable build artifacts, migration execution by a dedicated job, rollback/forward-fix strategy, backups and tested restoration, disaster recovery targets, alert ownership, incident response and cost limits. Add metrics/tracing for API latency, errors, SQL pools, job lag, SLA lag and sync failures. Avoid high-cardinality tenant/user labels in general metrics; retain safe context in authorized logs/traces.

## 9. Delivery stages and acceptance

Build vertical slices that include migration, API, permissions, UI and tests. Preserve a requirements traceability matrix and checkpoint after each milestone. Do not generate all tables/controllers first while leaving the business workflows incomplete.

| Stage | Reviewable result |
| --- | --- |
| 0: Discovery/design | Source traceability, open decisions, support strategy, architecture decisions, permission matrix, workflow, ERD outline, API outline, threat model and release backlog |
| 1: Secure runnable foundation | Reproducible local environment, identity login, two synthetic tenants, membership/role enforcement, RLS and pool-context tests, migrations/masters, basic Angular shell and CI |
| 2: First service workflow | Customer/site/technician setup, create work order, manual assignment, technician checklist/evidence, resolution/verification, history and authorization tests |
| 3: Operations UI | Command center, real scheduling board, SLA clocks/alerts, KPIs and realtime updates using actual backend data |
| 4: Mobile reliability | Device authentication, offline queue/sync/conflicts, secure local storage, uploads, permission handling and real-device GPS validation |
| 5: Enterprise modules | Complete inventory, vendors/customer portal, contracts/maintenance, quotes/invoices and projects in independently testable slices |
| 6: Commercial integrations | Plans/entitlements/billing provider, required enterprise adapters, AI recommendations/copilot and agreed optional add-ons |
| 7: Release validation | Load and security evidence, supported dependencies, restore/DR exercise, monitoring/runbooks, deployment artifacts and remaining risks |

The owner may reorder stages. Deferred stages remain visible in the backlog. Obtain the initial design decision once; after it is accepted, continue ordinary local implementation and necessary fixes without repeated permission requests. Ask again for actual scope changes, paid resources or production changes.

Minimum meaningful tests and release evidence:

- Tenant A cannot read, create under, modify, delete, export, subscribe to, download from or ask AI about Tenant B's records. Test same-user multi-tenant membership, cross-tenant nested IDs and SQL connection reuse.
- Invalid issuer/audience/signature, expired access, missing membership, insufficient permission and forged tenant selection fail correctly. Cookie-based writes reject invalid/missing CSRF. Customer/vendor/technician object scope is enforced.
- Concurrent conflicting bookings produce one valid result; the other receives a defined conflict. Version conflicts and retries preserve job history. Tests run against the selected SQL Server engine.
- Replaying an offline operation does not duplicate jobs, parts consumption, invoices or notifications. Changed payloads using the same idempotency key are rejected. Revoked membership does not regain access through queued changes.
- Simultaneous inventory updates cannot oversell under the selected policy. SLA pause/calendar and recurrence edge cases are tested. Each implemented approval and invoice transition has authorized success and denial cases.
- Private files remain unavailable before scanning or without the right permission. Logout/tenant switching prevents stale local records from appearing in another account. Location consent/staleness/retention behaves as specified.
- Migrations and master seeds run on a fresh database; upgrade tests preserve data and applied-migration integrity. Restore and deployment instructions use the built artifacts.
- Report actual commands, environment, datasets and results. Keep “passed”, “not run”, “blocked” and “requires external credentials/device” distinct. Do not invent successful tests, benchmark results or scans.

Choose measurable targets before load testing. An illustrative planning scenario is 100 tenants, 10,000 registered technicians, 2,000 simultaneously tracking technicians, 50,000 work orders/day and one GPS update every 30 seconds per tracking technician, about 67 updates/second before bursts. These are assumptions, not confirmed demand or capacity claims. Candidate goals such as p95 ordinary API latency below 500 ms and dashboard load below 2 seconds require an agreed test environment, dataset and concurrency. Record the measured result and saturation limits rather than promising throughput from code alone.

## 10. Authoritative references to recheck

These were consulted on 20 October 2026. Use the matching documentation branch for the actual installed framework versions.

- [Angular support schedule](https://angular.dev/reference/releases)
- [Angular version compatibility](https://angular.dev/reference/versions)
- [Spring Boot 3.5 final OSS release announcement](https://spring.io/blog/2026/06/25/spring-boot-3-5-16-available-now/)
- [OAuth 2.0 security best current practice, RFC 9700](https://datatracker.ietf.org/doc/html/rfc9700)
- [Spring Security OAuth2 resource-server JWT validation](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html)
- [Spring Security CSRF guidance](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html)
- [SQL Server row-level security](https://learn.microsoft.com/en-us/sql/relational-databases/security/row-level-security)
- [OWASP ASVS](https://owasp.org/projects/asvs)
- [Capacitor geolocation capabilities and background-tracking limitation](https://capacitorjs.com/docs/apis/geolocation)

