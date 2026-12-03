# Field Service SaaS: prompt pack and decisions

Prepared for Prakash on 20 October 2026.

These files prepare the design and implementation work. They do not constitute an implemented application, executable database release or security certification.

## Files and how to use them

| File | Purpose |
| --- | --- |
| `FSM_SaaS_Gemini_Prompt.md` | Self-contained prompt and requirements for architecture, clarification and an independent design review, followed by staged implementation |
| `FSM_SaaS_Codex_Prompt.md` | Self-contained prompt and requirements for repository-based implementation, migrations, UI, security and verification |
| `FSM_SaaS_Build_Guide.md` | Usage instructions, recommended models, unresolved questions and first-release recommendation |

Each model prompt includes the same complete shared requirements. You do not need to copy requirements between the two files.

1. In Gemini, upload the Gemini prompt file and the reference presentation. Start with: **Read the attached prompt and presentation. Complete the initial discovery, clarification and design tasks. Wait for my design decision before implementation.** If that client cannot inspect PPTX content, provide a PDF export too.
2. Answer the clarification questions and save the accepted scope and decisions. Keep business requirements, not just the chat transcript.
3. In Codex, open the real project repository. Add the Codex prompt and accepted design under `docs/`, with the presentation under `docs/reference/`. Start with: **Read the prompt and accepted design. Inspect this repository. Implement the secure runnable foundation and the first complete work-order workflow, following the agreed stages and acceptance tests.** If design has not been accepted, request the design package first.
4. Keep one implementation owner for a branch. Use the other model to review explicit diffs, architecture decisions and test evidence. Incorporate accepted review findings into the repository's canonical documents.
5. Continue by naming the next unfinished stage. Avoid asking either model to regenerate the whole product on every turn. Preserve decisions and progress in the repository so sessions can resume reliably.

## Model recommendations

These choices reflect official product documentation checked on 20 October 2026. Availability and controls depend on the actual client, plan and rollout.

| Use | Recommended model | Practical choice |
| --- | --- | --- |
| Gemini: difficult architecture, schema/security review and complex implementation | Gemini 4 Argon (`gemini-4-argon`) | Use for high-consequence decisions and difficult multi-step work; increase thinking when available and needed |
| Gemini: lower-cost routine implementation | Gemini 3.8 Flash (`gemini-3.8-flash`) | Use for bounded components and follow-up changes with clear acceptance criteria |
| ChatGPT Work/Codex: everyday end-to-end repository work | GPT-6.1 Sol (`gpt-6.1-sol`) | Recommended default for sustained coding; start with the client's default reasoning and raise it for difficult slices |
| ChatGPT/Codex: hardest architecture, concurrency and security problems | GPT-6 Astra (`gpt-6-astra`) | Use when maximum capability matters more than cost; increase reasoning for complex investigation |

Google's 13 October announcement confirms Argon access in the Gemini app for Google AI Pro/Ultra subscribers. Its developer announcement describes paid Gemini API access. OpenAI's current guidance recommends GPT-6.1 Sol for complex coding and agentic workflows when available, with Astra for the most demanding work. These development-model choices are separate from the provider/model eventually embedded in the product's AI copilot.

My practical recommendation is Codex with GPT-6.1 Sol as the main repository implementation workflow, with Astra or Gemini 4 Argon reviewing the tenant-security design, database transactions and major changes. The prompts support choosing Gemini as the primary implementation environment as well, provided it can edit the repository and run the required tools.

## Framework support decision

The requested Angular 20, Java 17 and Spring Boot 3 stack is preserved in both prompts. There is a production maintenance decision:

- Angular's current release table lists Angular 20 LTS ending on **28 November 2026**.
- Spring identifies **3.5.16, released on 25 June 2026**, as the final OSS release of the Boot 3.5 generation and points to later majors or commercial support.

Choose a documented supported maintenance path before launching. If the version constraints can change, evaluate supported Angular and Spring Boot releases. Do not assume a major-version upgrade requires changing Java 17 without checking the selected Boot release's requirements. The build must pin compatible patch versions and verify current advisories instead of using old sample versions.

## Recommended starting architecture

Start with an Angular application and Spring Boot modular monolith, a SQL Server/Azure SQL database, private object storage and an established OIDC identity provider. The browser uses a same-origin BFF session while the backend keeps provider tokens. Native mobile uses code with PKCE and platform secure token storage. JWT API validation remains a server responsibility.

Use shared tenant storage only with membership enforcement, tenant-scoped queries and references, SQL RLS, and negative isolation tests. Keep a dedicated-database enterprise tier as a separate future decision. Cloud provider, region and operational budget remain unselected.

Deliver a complete create-work-order → assign-technician → execute-checklist → resolve/verify workflow before adding the rest of the catalog. The full product roadmap retains vendor/customer portals, inventory, contracts, preventive maintenance, quotations, service invoices, projects, subscriptions, integrations and AI.

An Angular PWA can provide useful offline work, but dependable background GPS requires a native capability assessment and real-device testing. A native wrapper still requires appropriate plugins, permissions, secure storage and platform-specific validation.

## Questions to finalize the design

The defaults below are provisional; they were not confirmed by the owner.

| Question | Current working assumption |
| --- | --- |
| Which industry and which first-release modules? | General asset/service operations; core work orders, dispatch, technician execution and essential masters first |
| SQL Server or PostgreSQL, and which managed service/version? | SQL Server, matching the owner's experience; review cloud licensing and cost |
| Azure, AWS or another cloud, and which region? | Unselected; make infrastructure configurable until decided |
| Shared storage, database per tenant or a mixed commercial tier? | Shared storage with RLS; dedicated tier considered later |
| Native Android/iOS immediately, or web first? Is background GPS required? | Angular-based native wrapper planned, with a browser/PWA alternative requiring explicit acceptance of tracking limits |
| Expected tenants, users, simultaneous technicians, jobs/day and GPS cadence? | Benchmark examples are supplied in the prompts and are not capacity claims |
| Enterprise SSO, MFA, external vendors/customers and account provisioning? | OIDC provider with local membership/permissions; enterprise federation requirements open |
| Subscription billing model and service invoicing/tax countries? | Plans/entitlements and manual administration first; payment/tax providers open |
| English/Arabic, currencies, time zones, retention and residency? | English first, UTC storage and explicit business time zones; legal/region requirements open |
| Which approvals and external integrations are mandatory at launch? | No fixed approval routing or paid provider selected; confirm maps, messaging, ERP and AI needs |

## Evidence to require from the build

The prompts require complete schema/data dictionaries, versioned migrations and master seeds, query-specific index reasoning, SQL Server execution-plan checks, real tenant-isolation/concurrency tests, frontend/backend builds, scan findings, setup instructions and cloud deployment templates. They explicitly distinguish successful checks from checks that need credentials, devices or unavailable infrastructure. Production release still requires the agreed support path and operational/security validation.

## Official sources

- [OpenAI model and reasoning guidance](https://learn.chatgpt.com/docs/models)
- [Gemini 4 Argon model documentation](https://ai.google.dev/gemini-api/docs/models/gemini-4-argon)
- [Argon in the Gemini app](https://blog.google/innovation-and-ai/products/gemini-app/gemini-4-argon-availability/)
- [Argon developer availability](https://blog.google/innovation-and-ai/technology/developers-tools/build-with-gemini-4-argon/)
- [Gemini model catalog, including 3.8 Flash](https://ai.google.dev/gemini-api/docs/models)
- [Angular support schedule](https://angular.dev/reference/releases)
- [Spring Boot 3.5 final OSS release announcement](https://spring.io/blog/2026/06/25/spring-boot-3-5-16-available-now/)
- [OAuth security best current practice, RFC 9700](https://datatracker.ietf.org/doc/html/rfc9700)
- [Spring Security JWT resource-server documentation](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html)
- [Spring Security CSRF documentation](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html)
- [SQL Server row-level security](https://learn.microsoft.com/en-us/sql/relational-databases/security/row-level-security)
- [OWASP ASVS](https://owasp.org/projects/asvs)
- [Capacitor geolocation capabilities and background-tracking limitation](https://capacitorjs.com/docs/apis/geolocation)
