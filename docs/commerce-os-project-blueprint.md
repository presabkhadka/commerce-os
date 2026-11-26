# Commerce OS
## Product Requirements, System Architecture & Engineering Execution Plan

> **Document type:** Product and Technical Blueprint  
> **Status:** Initial engineering specification  
> **Version:** 0.1.0  
> **Prepared:** 26 November 2026  
> **Primary implementation language:** TypeScript  
> **Initial architecture:** Self-hostable modular monolith with independently scalable workers  
> **Intended audience:** Engineering team, coding agents, open-source contributors

---

## 0. Instructions for the Coding Agent

This document is the source of truth for the initial implementation. Treat it as an engineering specification, not as permission to implement every planned feature in one pass.

### Mandatory working rules

1. **Implement incrementally.** Work only on the current phase and sprint explicitly assigned by the project owner.
2. **Inspect before changing.** Read the existing repository, package manifests, conventions, tests, and documentation before creating or modifying files.
3. **Do not invent provider behavior.** Verify API endpoints, scopes, pagination, rate limits, webhook signatures, and version support against the provider's current official documentation.
4. **Preserve raw source data.** Normalization must never silently destroy provider-specific fields or the original payload.
5. **Use explicit contracts.** Keep connector interfaces, domain models, and transport/API DTOs separate.
6. **Prefer boring, maintainable engineering.** Do not introduce microservices, event sourcing, Kubernetes, a data warehouse, or an agent framework without a documented need and an approved architecture decision.
7. **No fake integrations.** A connector is not complete because it returns mocked or hard-coded data. Mocks are permitted in tests only.
8. **No silent data loss.** Failures, retries, rejected events, schema errors, and incomplete syncs must be observable and recoverable.
9. **Security is part of the implementation.** Never log credentials, access tokens, refresh tokens, raw authorization headers, or sensitive customer data.
10. **Test every meaningful behavior.** Add unit, integration, contract, and end-to-end tests appropriate to the change.
11. **Keep documentation current.** Update architecture notes, environment examples, API documentation, and setup instructions alongside implementation.
12. **Do not overbuild future phases.** Keep extension points where justified, but do not implement speculative AI, competitor research, or automation features during the connector-engine MVP.

### Required workflow for every sprint

Before implementation:

- State the sprint goal and the requirements being addressed.
- Inspect existing code and identify dependencies.
- Propose a short implementation plan.
- Identify schema changes, security implications, and operational risks.
- List the tests that will prove completion.

After implementation:

- Run formatting, linting, type checking, and relevant tests.
- Report files/modules changed.
- Report commands executed and their outcomes.
- Document known limitations and follow-up work.
- Do not mark acceptance criteria complete unless they have been verified.

If a requirement is ambiguous or conflicts with the current codebase, stop and ask for clarification rather than making a consequential assumption.

---

# 1. Product Overview

## 1.1 Vision

Commerce OS is an open-source, developer-first commerce infrastructure and intelligence platform.

Its purpose is to connect the fragmented systems used by a commerce business, unify their data into a consistent model, and make that data useful for operational analytics, strategic investigation, and eventually AI-assisted business decisions.

A business may operate across multiple commerce platforms, marketplaces, payment providers, advertising networks, analytics tools, CRM systems, and communication platforms. Each provider exposes different APIs, schemas, authentication models, data semantics, rate limits, and synchronization mechanisms.

Commerce OS provides a common infrastructure layer over those systems.

The long-term product should answer more than:

- How much did we sell?
- How many orders did we receive?
- Which product sold the most?

It should also help answer:

- Why did sales decline?
- Which channel brings the highest-quality traffic?
- Which products are losing momentum?
- Why did a marketing campaign underperform?
- Are refunds or cancellations increasing?
- Which customer segments are becoming less active?
- How is our performance changing relative to competitors?
- What actions should the business consider next?

The system must distinguish measured facts, calculated metrics, correlations, hypotheses, and recommendations. It must not present an unsupported explanation as proven causation.

## 1.2 Product strategy

Build the platform in this order:

1. **Connect:** Establish and manage external provider connections.
2. **Ingest:** Reliably retrieve provider data through APIs, webhooks, and scheduled synchronization.
3. **Preserve:** Store source payloads and provenance.
4. **Normalize:** Map provider-specific records into canonical commerce entities.
5. **Analyze:** Calculate consistent, documented business metrics.
6. **Investigate:** Combine metrics and related records to explain business changes.
7. **Recommend:** Generate evidence-backed recommendations.
8. **Act:** Eventually execute approved business workflows with auditability and permission controls.

The first independently valuable product is the integration and data infrastructure layer. Analytics and AI are downstream consumers of this layer.

## 1.3 Product positioning

The initial integration system should be useful independently of the complete Commerce OS.

A developer should be able to self-host it, register integrations, connect provider accounts, synchronize data, and access normalized resources through documented APIs and SDKs.

The platform should have:

- An open connector development contract.
- A provider/connector registry.
- Secure connection and credential management.
- A reliable synchronization engine.
- Webhook ingestion and verification.
- Raw and normalized data storage.
- A canonical commerce data model.
- REST APIs and a TypeScript SDK.
- A CLI and local development workflow.
- Connector testing and documentation standards.

## 1.4 Product principles

| Principle | Requirement |
|---|---|
| Developer-first | Excellent APIs, SDKs, CLI, documentation, and local development |
| Open by design | Public connector contracts and contribution guidelines |
| Self-hostable | Core functionality must not require a proprietary hosted service |
| Provider-agnostic core | Provider-specific logic stays inside connectors/adapters |
| Commerce-focused first | Initial domain model prioritizes commerce workflows |
| Data provenance | Every normalized record can be traced to its source |
| Reliable ingestion | Retries, idempotency, checkpoints, backfills, and recovery |
| Explicit semantics | Metric definitions, currencies, time zones, and attribution rules are documented |
| Secure by default | Tenant isolation, least privilege, encrypted secrets, and audit trails |
| Evidence-based intelligence | AI explanations must reference queryable evidence and disclose uncertainty |

---

# 2. Scope and Product Boundaries

## 2.1 Initial MVP scope

The first release focuses on the integration engine and a small, coherent set of providers.

### Initial provider candidates

| Provider | Initial purpose | Initial resources/capabilities |
|---|---|---|
| Shopify | Commerce source | Products, variants, orders, customers, inventory, refunds where supported |
| WooCommerce | Commerce source | Products, variations, orders, customers, coupons, refunds where supported |
| Stripe | Payment source | Customers, payment intents/charges as applicable, refunds, balance transactions |
| Google Analytics 4 | Traffic source | Properties, reports, dimensions, metrics, acquisition data |
| Meta Marketing API | Advertising source | Ad accounts, campaigns, ad sets, ads, insights |

Provider scope must be verified against current API versions, app review requirements, available permissions, account eligibility, and regional restrictions before implementation.

Do not assume every provider exposes identical data or grants access to every resource.

### MVP capabilities

- Workspace/tenant foundation.
- Provider and connector registry.
- Connector SDK and contract.
- Connection lifecycle and credential storage.
- Initial OAuth/API-key authentication strategies as required by selected providers.
- Initial sync and incremental sync.
- Scheduled and webhook-triggered sync.
- Retry, backoff, rate-limit handling, and dead-letter workflow.
- Raw payload preservation.
- Canonical data normalization for agreed resources.
- Sync history and operational status.
- Tenant-scoped REST API.
- Basic CLI/local development support.
- Docker Compose self-hosting.
- Automated tests and developer documentation.

### MVP success scenario

A developer can:

1. Start Commerce OS locally.
2. Create a workspace.
3. register or enable a supported connector.
4. Create a connection to a provider account.
5. Complete the required authentication flow.
6. Trigger a historical synchronization.
7. Observe sync progress and failures.
8. Retrieve raw and normalized records.
9. Trigger or receive an incremental update.
10. Query normalized resources through the unified API.

## 2.2 Explicit non-goals for the first MVP

Do not implement these during the initial connector-engine milestones:

- Autonomous AI agents.
- Competitor scraping or market research.
- Predictive forecasting.
- Automated campaign optimization.
- Automated pricing or inventory changes.
- A complex visual dashboard builder.
- A general-purpose ETL product for every industry.
- A microservices deployment architecture.
- A mandatory ClickHouse or other analytical database.
- A proprietary hosted control plane.
- Every possible commerce or marketing integration.

These are future capabilities, not MVP acceptance requirements.

## 2.3 Product terminology

Use these terms consistently:

| Term | Definition |
|---|---|
| Tenant | A security and data-isolation boundary representing an organization or customer |
| Workspace | A logical working area within a tenant; initial deployment may use one workspace per tenant if simpler |
| Provider | External platform, e.g. Shopify, Stripe, or Google Analytics |
| Connector | An implementation that communicates with a provider |
| Connector package | Versioned package implementing the connector contract |
| Connection | An authorized account/property/store relationship between a tenant and provider |
| Resource | A provider object or canonical entity, e.g. order or product |
| Sync | A process that retrieves provider data and persists it |
| Sync run | One execution of a synchronization operation |
| Cursor/checkpoint | State required to continue incremental retrieval |
| Raw record | Preserved provider response or event payload |
| Canonical record | Normalized representation shared across providers |
| Source reference | Metadata identifying the provider, connection, external ID, and source record |
| Metric | A documented calculation over one or more datasets |
| Attribution | A defined method for assigning outcomes to marketing or traffic sources |

---

# 3. Architecture Overview

## 3.1 Architectural approach

Start with a **modular monolith** and independently scalable worker processes.

The API and worker may be separate deployable processes while sharing a well-defined codebase and domain modules. This is not a microservices architecture: modules share contracts and may share the primary PostgreSQL database, but responsibilities remain explicit.

Do not split modules into network services until measured scaling, reliability, ownership, or deployment requirements justify it.

## 3.2 High-level logical architecture

```mermaid
flowchart TB
    Client[CLI / SDK / External Applications]
    API[REST API]
    Webhooks[Webhook Gateway]
    Auth[Authentication and Tenant Context]

    subgraph Core[Commerce OS Core]
      Registry[Connector Registry]
      Connections[Connection Management]
      SDK[Connector SDK / Contracts]
      Sync[Sync Orchestrator]
      Normalize[Normalization Engine]
      Domain[Canonical Commerce Domain]
      Analytics[Analytics and Semantic Layer - Later]
      Intelligence[AI Intelligence - Later]
    end

    Queue[(Redis / BullMQ)]
    DB[(PostgreSQL)]
    Object[(S3-Compatible Raw Storage)]
    Providers[External Providers]

    Client --> API
    API --> Auth
    API --> Registry
    API --> Connections
    API --> Sync
    Webhooks --> Auth
    Webhooks --> Queue
    Sync --> Queue
    Queue --> Sync
    Sync --> SDK
    SDK --> Providers
    Providers --> SDK
    SDK --> DB
    SDK --> Object
    DB --> Normalize
    Object --> Normalize
    Normalize --> Domain
    Domain --> DB
    DB --> Analytics
    Analytics --> Intelligence
    API --> DB
```

The diagram is logical. Actual implementation should keep transport, domain, infrastructure, and connector code separate.

## 3.3 Runtime processes

Initial deployment may contain:

1. **API process**
   - REST endpoints.
   - Authentication and authorization.
   - Workspace and connection management.
   - Sync command submission.
   - Read APIs and operational status.

2. **Worker process**
   - Executes synchronization jobs.
   - Calls connector operations.
   - Handles pagination and checkpoint persistence.
   - Persists raw data.
   - Dispatches normalization work.
   - Handles retryable and terminal failures.

3. **Webhook ingress**
   - May initially live in the API process as a dedicated module/route.
   - Verifies provider signatures against the raw request body.
   - Persists or queues accepted events safely.
   - Responds within provider timeout requirements.
   - Must not perform long-running synchronization inline.

4. **CLI**
   - Local developer and operator workflows.
   - Workspace setup, connector inspection, connection diagnostics, and sync commands.

5. **PostgreSQL**
   - Application metadata, connections, sync state, raw-record metadata, and canonical records.

6. **Redis**
   - BullMQ job state and queue coordination.
   - Do not use Redis as the only durable record of business events or sync history.

7. **Object storage**
   - Optional in the first implementation if PostgreSQL JSONB is adequate for small payloads.
   - Introduce S3-compatible storage for large payloads, exports, or raw archives when needed.
   - Keep storage behind an interface.

## 3.4 Module boundaries

| Module | Responsibility | Must not own |
|---|---|---|
| Identity/Auth | Authentication, user identity, tenant context | Provider API logic |
| Tenancy | Tenant/workspace lifecycle and isolation | Connector execution |
| Provider Registry | Provider metadata and connector discovery | Secret storage |
| Connector SDK | Stable contracts and shared connector utilities | HTTP controllers |
| Connections | External account connection lifecycle and secrets references | Normalization |
| Sync Engine | Scheduling, runs, checkpoints, retries, orchestration | Provider-specific schema mapping |
| Webhook Engine | Ingress, verification, event deduplication and dispatch | Long-running business workflows |
| Raw Ingestion | Raw payload persistence and source provenance | Metric calculations |
| Normalization | Mapping raw/provider records to canonical models | Provider authentication |
| Canonical Domain | Commerce entities and relationships | Transport DTOs |
| API | External contracts and request validation | Direct provider HTTP calls |
| Analytics (later) | Metric definitions and query execution | Unverified AI calculations |
| Intelligence (later) | Investigation planning, tool orchestration, evidence synthesis | Direct unrestricted database access |
| Observability | Logs, traces, metrics and audit events | Business state ownership |

A module may expose application services and ports. Other modules should depend on those public contracts rather than importing private implementation details.

## 3.5 Dependency direction

Use dependency inversion:

- Domain types must not depend on NestJS, Prisma, BullMQ, or provider SDKs.
- Connector implementations depend on connector contracts, not API controllers.
- API controllers call application services.
- Worker processors call application services.
- Persistence adapters implement repository interfaces.
- Provider-specific mapping belongs in provider connector packages or explicit provider adapters.
- Analytics consumes canonical/read-model data and does not call provider APIs directly.
- AI tools call approved analytics/domain services, not arbitrary SQL.

---

# 4. Recommended Technology Baseline

Technology choices are provisional and must be recorded in Architecture Decision Records (ADRs).

| Concern | Initial choice | Notes |
|---|---|---|
| Language | TypeScript | Strict mode; shared contracts |
| Runtime | Current supported Node.js LTS | Pin runtime and package manager |
| Backend framework | NestJS | Modular application structure |
| API | REST, OpenAPI | WebSockets only when a real live-update use case exists |
| Database | PostgreSQL | Primary system of record |
| ORM/query layer | Prisma or Drizzle | Decide after a small migration/query evaluation; do not mix casually |
| Queue | BullMQ | Redis-backed background processing |
| Cache | Redis | Cache only where justified |
| Raw storage | PostgreSQL JSONB initially; S3-compatible adapter when required | Preserve raw data |
| Validation | Zod or class-validator | Choose a consistent boundary strategy |
| Testing | Vitest or Jest | Use Nest-compatible integration approach |
| API documentation | OpenAPI/Swagger | Generated and versioned |
| Observability | OpenTelemetry | Traces, metrics, logs |
| Local deployment | Docker Compose | Reproducible development |
| CI | GitHub Actions or equivalent | Lint, typecheck, test, build |
| AI orchestration | Deferred | Evaluate custom tool orchestration vs framework in later phase |
| Analytics database | Deferred | PostgreSQL first; evaluate ClickHouse when justified |

### Technology decision requirements

Before locking an ORM, queue topology, or raw-storage strategy, document:

- Operational complexity.
- Migration strategy.
- Transaction support.
- Type safety.
- Query flexibility.
- Testing support.
- Community and maintenance health.
- Licensing and deployment constraints.

Do not introduce a second database merely because it is popular.

---

# 5. Connector Platform Specification

## 5.1 Connector design goals

A connector should encapsulate provider-specific behavior:

- Authentication configuration and token lifecycle.
- API client construction.
- Provider resource operations.
- Pagination.
- Rate-limit interpretation.
- Retry classification.
- Webhook verification and event parsing.
- Provider-to-canonical mapping.
- Provider-specific capability declarations.
- Provider API version handling.

The core engine should orchestrate connectors without knowing their internal HTTP endpoints or payload shapes.

## 5.2 Connector contract

Design a versioned, typed contract. The following is conceptual pseudocode, not a final implementation mandate:

```ts
interface ConnectorDefinition {
  id: string;
  displayName: string;
  version: string;
  provider: string;

  capabilities: ConnectorCapabilities;

  authentication: AuthenticationDefinition;

  validateConnection(
    context: ConnectorContext
  ): Promise<ConnectionValidationResult>;

  getResources(
    context: ConnectorContext,
    request: ResourceRequest
  ): AsyncIterable<ProviderRecord>;

  verifyWebhook?(
    context: WebhookContext
  ): Promise<WebhookVerificationResult>;

  parseWebhook?(
    context: WebhookContext
  ): Promise<NormalizedWebhookEvent[]>;
}
```

The final contract must be designed carefully around actual use cases. Avoid a single generic `getResources` method if resource-specific typing, filters, or provider semantics become unclear.

### Contract requirements

- Typed input and output.
- Explicit provider and connector versions.
- Explicit capabilities.
- Typed authentication configuration.
- Tenant and connection context passed explicitly.
- Abort/cancellation support.
- Structured error types.
- Pagination abstraction.
- Rate-limit metadata.
- Source metadata and external IDs.
- Testability without real provider credentials.
- No dependency on NestJS controllers or application database entities.

## 5.3 Connector capability model

A connector may support different capabilities. Do not assume every provider supports every operation.

Example capability categories:

- `read`
- `write` (future; disabled by default)
- `historical_sync`
- `incremental_sync`
- `webhooks`
- `polling`
- `oauth`
- `api_key`
- `custom_auth`
- `rate_limit_metadata`
- `resource_discovery`

Capabilities should be declared per connector and, where necessary, per resource.

## 5.4 Connector package conventions

A connector package should include:

```text
connectors/
  shopify/
    src/
      index.ts
      manifest.ts
      auth/
      client/
      resources/
      pagination/
      webhooks/
      mapping/
      errors/
    tests/
      contract/
      fixtures/
      unit/
    README.md
    package.json
```

The actual package layout may differ if the repository uses a workspace convention, but each connector must remain independently testable and documented.

## 5.5 Connector manifest

Each connector manifest should declare:

- Stable connector ID.
- Display name and description.
- Package version.
- Provider API versions supported.
- Authentication methods.
- Required scopes/permissions.
- Supported resources.
- Supported sync modes.
- Webhook event types.
- Documentation URL.
- Configuration schema.
- Compatibility with the connector SDK version.

Never infer support based only on a provider's marketing page. Verify it from official API documentation.

## 5.6 Connector quality levels

Define connector maturity explicitly:

- **Experimental:** Limited testing; API behavior may change.
- **Beta:** Core resources work; known limitations documented.
- **Stable:** Contract tests, error handling, docs, and production use cases verified.
- **Deprecated:** No new use; migration path documented.

A connector must not be labelled stable without automated contract tests and verified authentication/sync behavior.

---

# 6. Authentication and Connection Management

## 6.1 Connection lifecycle

A connection represents a tenant-authorized relationship with a provider account, store, property, or ad account.

Suggested lifecycle:

```text
PENDING
  |
  v
AUTHORIZING
  |
  v
CONNECTED
  |
  +----> REAUTH_REQUIRED
  |
  +----> ERROR
  |
  +----> DISCONNECTED
```

Persist status transitions and meaningful error metadata. Do not persist secrets in status/error fields.

## 6.2 Authentication methods

Support authentication strategies only as required by selected providers:

- OAuth 2.0 authorization code flow.
- API key.
- Provider-issued access token.
- Provider-specific custom authentication.

For OAuth:

- Use state validation and one-time authorization transactions.
- Use PKCE where applicable and follow current OAuth security guidance.
- Use exact redirect URI matching.
- Validate issuer/audience where relevant.
- Encrypt access and refresh tokens at rest.
- Track token expiry and refresh state.
- Handle refresh-token rotation.
- Prevent concurrent refresh races.
- Never expose secrets through API responses or logs.
- Support revocation/disconnection.
- Request minimum required scopes.

Do not implement an authorization server unless the product actually needs to issue OAuth tokens to third-party clients. Connecting Commerce OS to provider accounts is an OAuth client use case.

## 6.3 Credential storage

Create a credential abstraction so the platform can support:

- Local development encryption key.
- Environment-provided master key.
- Production secret manager integration later.

Requirements:

- Envelope encryption or a well-reviewed authenticated encryption approach.
- Key version metadata and rotation plan.
- Never commit secrets or example real tokens.
- Never return decrypted credentials from ordinary connection APIs.
- Limit decryption to the connector execution boundary.
- Audit connection changes and reauthorization.
- Redact sensitive values from errors and traces.

## 6.4 Tenant isolation

Every tenant-owned row must be scoped by tenant identity.

Requirements:

- Tenant context derived from authenticated identity, not trusted from arbitrary request body fields.
- Repository methods require tenant scope.
- Unique constraints include tenant scope where appropriate.
- Background jobs carry tenant and connection IDs and revalidate ownership.
- Webhook routing resolves the connection safely.
- Tests prove cross-tenant reads and writes are rejected.
- Evaluate PostgreSQL Row-Level Security as defense in depth.
- Never assume ORM filtering alone is sufficient without tests.

---

# 7. Synchronization and Event Processing

## 7.1 Synchronization modes

Support these modes as provider capabilities permit:

1. **Initial sync:** Retrieve historical data from a configured start point.
2. **Incremental sync:** Retrieve changes since a stored cursor/checkpoint.
3. **Scheduled sync:** Periodic polling when webhooks are unavailable or insufficient.
4. **Webhook-triggered sync:** Process provider notifications and fetch authoritative resource data.
5. **Backfill:** Reprocess a historical date range or resource range.
6. **Manual sync:** Operator-triggered execution with authorization and audit history.

## 7.2 Sync lifecycle

Suggested states:

- `PENDING`
- `QUEUED`
- `RUNNING`
- `COMPLETED`
- `PARTIALLY_COMPLETED`
- `FAILED`
- `CANCELLED`

A sync run should record:

- Tenant ID.
- Connection ID.
- Connector ID and version.
- Resource type.
- Sync mode.
- Start/end time.
- Cursor/checkpoint before and after.
- Records discovered, accepted, updated, skipped, and rejected.
- Retry count.
- Error classification.
- Provider request/correlation metadata where safe.
- Trigger source.
- Data range covered.
- Final status.

## 7.3 Queue design

Use BullMQ for background execution. Queue names and job payloads should represent stable business operations, not arbitrary implementation details.

Potential initial queues:

- `connection-validation`
- `sync-request`
- `provider-sync`
- `webhook-processing`
- `normalization`
- `maintenance`

Do not create a queue per tenant or per connection by default. Use job metadata, controlled concurrency, and rate-limiting strategies.

### Job design requirements

- Jobs should contain identifiers and small metadata, not large provider payloads or credentials.
- Workers retrieve required state from persistence.
- Jobs must be idempotent.
- Retry only transient failures.
- Use exponential backoff with jitter where appropriate.
- Respect provider `Retry-After` and rate-limit headers.
- Apply concurrency limits at the correct scope: provider, account, connection, and/or resource.
- Support cancellation where safe.
- Record terminal failures in application persistence, not only Redis.
- Provide a replay/recovery workflow for dead-lettered work.

## 7.4 Failure classification

At minimum, distinguish:

| Failure class | Examples | Expected handling |
|---|---|---|
| Transient | Network timeout, provider 5xx | Retry with bounded backoff |
| Rate limited | HTTP 429 or provider throttle response | Respect retry metadata and throttle scope |
| Authentication | Expired/revoked token | Refresh if supported; otherwise mark reauthorization required |
| Permission | Missing scope or access denied | Do not endlessly retry; surface required action |
| Invalid request | Bad filter, unsupported resource | Terminal failure; fix connector/request |
| Data validation | Payload does not match expected schema | Quarantine/reject with safe diagnostics |
| Conflict/duplicate | Same event/resource delivered again | Idempotent handling |
| Unknown | Unexpected provider/client failure | Bounded retry, then terminal review |

## 7.5 Dead-letter handling

A dead-letter queue is for work that exhausted its retry policy or was classified as non-retryable and needs investigation.

It is not a place to store messages that should be sent to a different customer. Recipient routing and message validation are separate concerns.

For Commerce OS, a dead-lettered sync job should preserve:

- Original job ID and operation.
- Tenant and connection IDs.
- Connector and resource identifiers.
- Safe error classification.
- Attempt count.
- Timestamps.
- Correlation/trace ID.
- A reference to the original event or raw record, if applicable.

Never put credentials or sensitive payloads into a dead-letter job by default.

Operators should be able to inspect, retry, discard with reason, or route for manual review. Retrying must be explicit and audited.

## 7.6 Idempotency and deduplication

Do not assume exactly-once delivery. Design for at-least-once delivery and idempotent processing.

Potential uniqueness keys:

- Provider + connection + resource type + external resource ID.
- Provider + connection + webhook event ID.
- Tenant + idempotency key for client-initiated commands.
- Provider + connection + external ID + source version/update timestamp where supported.

Use database constraints to enforce deduplication. Application-level "check then insert" without a unique constraint is insufficient under concurrency.

## 7.7 Pagination and checkpointing

Connector pagination must support provider-specific styles:

- Cursor-based.
- Page/offset-based.
- Link-header-based.
- Time-window-based.
- Provider-specific continuation tokens.

Persist checkpoints only after the corresponding page/batch is safely committed. Define how to recover if persistence succeeds but checkpoint update fails, and vice versa.

Do not assume a provider's `updated_at` field is a perfect change cursor. Document provider limitations, overlap windows, and reconciliation strategies.

---

# 8. Webhook Engine

## 8.1 Ingress flow

```mermaid
sequenceDiagram
    participant P as Provider
    participant G as Webhook Gateway
    participant V as Signature Validator
    participant D as Database
    participant Q as BullMQ
    participant W as Worker

    P->>G: Webhook request
    G->>V: Verify raw body and signature
    V-->>G: Valid / Invalid
    alt Invalid
      G-->>P: Reject request
    else Valid
      G->>D: Persist event or inbox record
      G->>Q: Enqueue event reference
      G-->>P: Acknowledge quickly
      Q->>W: Process event
      W->>D: Deduplicate and update processing state
      W->>W: Fetch resource / normalize / persist
    end
```

## 8.2 Requirements

- Verify signatures using the exact provider-defined procedure.
- Preserve raw request bytes when signature verification requires them.
- Enforce request size limits.
- Validate content type and required headers.
- Use provider event IDs for deduplication when available.
- Persist accepted events before acknowledging when reliability requires it.
- Respond within provider-specific timeout constraints.
- Handle duplicate and out-of-order delivery.
- Do not assume event arrival order.
- Track event processing state and attempts.
- Keep raw webhook payloads under tenant access controls and retention policy.
- Provide safe replay tooling.

Webhook routes must be provider-specific where verification or request parsing differs.

---

# 9. Data Architecture and Canonical Commerce Model

## 9.1 Data layers

Use a Bronze/Silver/Gold conceptual model.

### Bronze: Raw source data

Preserve original provider payloads and metadata.

Suggested metadata:

- Tenant ID.
- Connection ID.
- Provider ID.
- Resource type.
- External record ID.
- Provider API version.
- Ingested timestamp.
- Provider updated timestamp if available.
- Payload hash.
- Source event ID.
- Storage location or JSONB payload.
- Schema/connector version.

Raw data is immutable by default. If a provider sends an updated representation, store a new version or an explicitly versioned snapshot rather than silently overwriting history.

### Silver: Canonical normalized data

Normalized entities with common fields and explicit provider provenance.

Normalization must be loss-aware. Keep provider-specific extensions or source references when the canonical model cannot represent all fields.

### Gold: Analytics-ready models

Aggregated facts, dimensions, metric definitions, attribution outputs, and analytical read models. This is a later phase.

## 9.2 Initial domain entities

### Platform and tenancy

- `Tenant`
- `Workspace`
- `User`
- `Membership`
- `Provider`
- `ConnectorInstallation`
- `Connection`
- `ConnectionCredential`
- `ConnectionStatusEvent`

### Ingestion and operations

- `SyncJob`
- `SyncRun`
- `SyncCheckpoint`
- `WebhookEvent`
- `IngestionRecord`
- `RawRecord`
- `NormalizationRun`
- `IngestionError`
- `AuditLog`

### Commerce

- `Product`
- `ProductVariant`
- `ProductIdentifier`
- `Order`
- `OrderItem`
- `OrderAdjustment`
- `Customer`
- `CustomerIdentity`
- `Address` (with privacy controls and minimization)
- `InventoryItem`
- `InventoryLevel`
- `InventoryMovement`
- `Fulfillment`
- `Shipment`
- `Return`
- `Refund`

### Payments and finance

- `Payment`
- `PaymentAttempt`
- `Transaction`
- `Payout`
- `Fee`
- `CurrencyRate` (only if conversion is implemented)

### Marketing and traffic (later phase)

- `AdAccount`
- `Campaign`
- `AdGroup`
- `Ad`
- `Creative`
- `CampaignMetric`
- `TrafficSession` (subject to provider data availability and privacy constraints)
- `TrafficSource`
- `AttributionTouchpoint`
- `Conversion`

Do not implement all entities at once. Start with only those required for the first provider/resource vertical slice.

## 9.3 Common source metadata

Every canonical entity should have a reliable way to identify its origin.

A conceptual source reference:

```ts
interface SourceReference {
  providerId: string;
  connectionId: string;
  externalId: string;
  resourceType: string;
  sourceUpdatedAt?: string;
  ingestedAt: string;
  connectorVersion: string;
  rawRecordId?: string;
}
```

An entity may have more than one source reference after identity resolution or reconciliation. Do not assume a canonical entity maps to exactly one external record.

## 9.4 Important data semantics

### Money

- Store amount in integer minor units where provider precision and currency rules permit.
- Store ISO 4217 currency code.
- Do not use floating-point arithmetic for financial values.
- Preserve provider's original amount representation.
- Do not combine currencies without an explicit conversion rate, timestamp, and methodology.
- Distinguish gross sales, discounts, taxes, shipping, refunds, fees, and net revenue.

### Time

- Store timestamps in UTC.
- Preserve original provider timestamps and timezone context where relevant.
- Use explicit date ranges and timezone in analytics requests.
- Handle daylight-saving transitions.
- Do not compare daily metrics across time zones without normalization rules.

### Statuses

Provider status values differ. Do not flatten them into a misleading universal enum.

Use a canonical status where a meaningful mapping exists, while preserving the original provider status and mapping confidence/limitations.

### Customers and identity

- Do not merge customer records solely because names match.
- Use verified identifiers and configurable matching rules.
- Treat email and phone as personal data.
- Keep identity resolution auditable and reversible.
- Support unresolved identities.
- Avoid collecting fields not required by product functionality.

### Products

- Product IDs are provider-scoped.
- SKU is not guaranteed globally unique.
- Variants must be represented explicitly.
- Cross-platform product matching should be a separate process, not an accidental consequence of normalization.

## 9.5 Schema evolution

- Version connector contracts.
- Version canonical schemas where breaking changes occur.
- Record the connector and mapping version used for each normalization.
- Make migrations forward-safe and tested.
- Define how historical raw records can be reprocessed after mapping changes.
- Never silently reinterpret historical data without recording the transformation version.

---

# 10. Unified API and Developer Experience

## 10.1 API design principles

- Version routes, initially `/v1`.
- Use consistent pagination and filtering.
- Use explicit tenant authorization.
- Return stable error structures.
- Validate inputs at boundaries.
- Document endpoints with OpenAPI.
- Use idempotency keys for relevant mutating commands.
- Avoid exposing provider credentials or internal storage details.
- Include source metadata and freshness information where appropriate.

## 10.2 Initial API resource groups

Conceptual endpoints; exact schemas and routes are to be designed during API sprint.

```text
/v1/tenants
/v1/workspaces

/v1/providers
/v1/connectors
/v1/connections
/v1/connections/:id/validate
/v1/connections/:id/disconnect

/v1/sync-runs
/v1/connections/:id/sync
/v1/sync-runs/:id
/v1/sync-runs/:id/retry

/v1/orders
/v1/products
/v1/customers
/v1/payments
/v1/refunds
/v1/inventory

/v1/webhooks/:provider
/v1/health
/v1/ready
```

Do not expose all resource endpoints before their underlying canonical model is implemented and tested.

## 10.3 API response conventions

Use a consistent envelope or consistent resource response convention. Decide once and document it.

Responses should support:

- `data`
- `meta`
- `pagination`
- `source`
- `freshness` where useful

Errors should include:

- Stable machine-readable code.
- Human-readable safe message.
- Request/correlation ID.
- Optional field-level validation details.
- No secrets or internal stack traces in production responses.

## 10.4 TypeScript SDK

The SDK should provide:

- Typed API client.
- Authentication configuration.
- Connection and sync operations.
- Pagination helpers.
- Typed canonical resource models.
- Consistent error types.
- Request timeout and cancellation support.
- Retry behavior only where safe and documented.

The SDK should not duplicate the backend's connector execution logic.

## 10.5 CLI

Initial CLI commands may include:

```bash
commerce-os dev
commerce-os providers list
commerce-os connectors inspect shopify
commerce-os connections list
commerce-os connections validate <connection-id>
commerce-os sync start <connection-id> --resource orders
commerce-os sync status <sync-run-id>
commerce-os doctor
```

Commands are illustrative. Final CLI syntax should be consistent and documented.

The CLI must not print secret values. Interactive secret entry should avoid shell history and process-list exposure.

---

# 11. Analytics and Semantic Layer (Future Phase)

## 11.1 Purpose

The analytics layer transforms normalized data into documented business metrics.

It should not be a collection of ad hoc SQL snippets generated by an LLM.

Build a semantic layer with:

- Metric definitions.
- Dimensions.
- Grain.
- Time semantics.
- Currency semantics.
- Attribution rules.
- Source coverage.
- Freshness requirements.
- Calculation version.
- Known limitations.

## 11.2 Initial metrics

| Area | Metric examples |
|---|---|
| Sales | Gross sales, net sales, order count, average order value |
| Products | Units sold, revenue by product, return rate, sell-through where data permits |
| Customers | New customers, repeat purchase rate, cohort retention, customer lifetime value |
| Payments | Successful payment rate, refunds, chargebacks where available |
| Traffic | Sessions, users, channel mix, conversion rate where definitions align |
| Marketing | Spend, impressions, clicks, attributed conversions, ROAS |
| Operations | Inventory availability, stockout duration, fulfillment latency where data exists |

Every metric needs an explicit formula and exclusions.

For example:

```text
ROAS = attributed revenue / advertising spend
```

This is incomplete until attribution source, window, currency, reporting timezone, and treatment of refunds are specified.

## 11.3 Cross-platform reconciliation

Different platforms may report different totals because of:

- Different time zones.
- Different attribution windows.
- Different conversion definitions.
- Delayed events.
- Refund timing.
- Gross versus net revenue.
- Taxes/shipping treatment.
- Deduplication differences.
- Reporting latency.

The system must display these differences rather than silently force totals to match.

## 11.4 Analytical storage

Start with PostgreSQL and measure workload.

Evaluate ClickHouse or another analytical database only when there is evidence of:

- High-volume time-series/fact data.
- Slow analytical queries affecting operational workloads.
- Large scan/aggregation costs.
- Clear retention and partitioning requirements.

If introduced, define ingestion consistency, backfill, deletion propagation, and source-of-truth ownership.

---

# 12. Commerce Intelligence and AI (Future Phase)

## 12.1 Objective

Allow a user to ask natural-language questions about business performance and receive evidence-backed analysis.

Examples:

- Why did sales drop this month?
- Which products contributed most to revenue growth?
- Which channel brings the highest converting traffic?
- Why did this campaign underperform?
- Did refunds increase after a price change?
- Which customer segments have declining repeat purchases?

## 12.2 Architecture

Use a controlled tool-oriented architecture.

```mermaid
flowchart TD
    User[User Question]
    Planner[Question Classifier / Investigation Planner]
    Tools[Approved Analytical Tools]
    Metrics[Metric and Semantic Layer]
    Data[Canonical Data / Read Models]
    Evidence[Evidence and Provenance Collector]
    Synth[LLM Evidence Synthesis]
    Answer[Answer with Sources, Confidence and Caveats]

    User --> Planner
    Planner --> Tools
    Tools --> Metrics
    Metrics --> Data
    Data --> Evidence
    Evidence --> Synth
    Synth --> Answer
```

Do not give an LLM unrestricted database credentials or arbitrary production SQL access.

## 12.3 Initial analytical tools

Potential tools:

- `get_metric`
- `compare_periods`
- `breakdown_metric`
- `get_top_products`
- `get_channel_performance`
- `get_campaign_performance`
- `get_inventory_history`
- `get_refund_trends`
- `get_customer_cohorts`
- `get_data_freshness`
- `get_source_coverage`

Tools must validate tenant scope, date ranges, dimensions, and permitted data access.

## 12.4 Investigation workflow: sales decline

For a question such as "Why did sales drop by 25%?":

1. Resolve the intended time range and comparison period.
2. Fetch the sales metric and definition.
3. Verify data freshness and source coverage.
4. Break down the change by sales channel.
5. Examine traffic and conversion where comparable data exists.
6. Examine product mix and stock availability.
7. Examine refunds, cancellations, and discounts.
8. Examine marketing spend and attributed outcomes.
9. Identify contributing observations.
10. Separate observed facts from hypotheses.
11. Produce an answer with evidence, comparisons, caveats, and recommended next investigations.

The system must not claim a causal relationship unless supported by a suitable causal design or explicit evidence. Use wording such as "contributed to", "coincided with", or "is a plausible explanation" when causality is not established.

## 12.5 Agent design

Start with a single orchestrator and well-defined analytical tools. Add specialized agent roles only when they provide measurable value.

Potential later roles:

- Sales analyst.
- Product analyst.
- Marketing analyst.
- Customer analyst.
- Traffic analyst.
- Market/competitor analyst.

Do not create multiple agents merely to make the architecture appear agentic.

## 12.6 AI quality and safety

- Every factual claim should be traceable to query results or an approved external source.
- Show metric definitions and comparison periods.
- Show source freshness.
- Disclose missing data and connector coverage.
- Do not fabricate unavailable competitor data.
- Do not expose one tenant's information to another.
- Restrict tool arguments and query cost.
- Apply timeouts and token budgets.
- Log tool execution metadata without logging sensitive payloads.
- Evaluate answers against a curated benchmark of business questions.
- Require explicit user approval for any future write/action tool.

---

# 13. Competitor and Market Intelligence (Future Phase)

## 13.1 Scope

A separate subsystem may collect legally and contractually accessible public market information:

- Public product listings.
- Public prices and promotions.
- Public search trends.
- Public advertising-library information.
- Public product launches.
- Publicly available market/category signals.

## 13.2 Requirements

- Use official APIs or licensed sources where available.
- Respect provider terms, robots policies where applicable, rate limits, and privacy obligations.
- Record source URL, observation time, collection method, and confidence.
- Distinguish observed facts from estimates and inferences.
- Track stale observations.
- Avoid presenting incomplete public data as a complete view of competitor performance.
- Do not attempt to access private customer, sales, or advertising data without authorization.

Competitor intelligence is not part of the initial integration-engine MVP.

---

# 14. Security, Privacy, and Compliance Requirements

Security must be implemented throughout the project, not added as a final sprint.

## 14.1 Minimum requirements

- Tenant isolation at API, service, job, and persistence layers.
- Strong authentication and authorization.
- Role/permission model with least privilege.
- Encrypted provider credentials.
- Secret redaction in logs, traces, errors, and CLI output.
- Webhook signature verification.
- Request validation and size limits.
- Rate limiting on public endpoints.
- Secure CORS and security headers.
- Dependency and container vulnerability scanning.
- Audit logs for sensitive operations.
- Configurable data retention.
- Secure deletion/disconnection workflows.
- Backup and restore procedures.
- No real customer data in fixtures or tests.
- No secrets committed to source control.

## 14.2 Privacy by design

- Collect only data needed for declared functionality.
- Document personal data categories.
- Define retention and deletion behavior.
- Support tenant data export/deletion workflows as requirements mature.
- Avoid using customer-level personal data in AI prompts unless necessary and authorized.
- Apply redaction or aggregation before AI processing where possible.
- Review external AI provider data retention and processing terms before sending tenant data.

## 14.3 Threat-model checkpoints

At minimum, threat-model:

- OAuth callback and state handling.
- Token storage and refresh.
- Cross-tenant access.
- Webhook spoofing/replay.
- Malicious connector packages.
- SSRF through provider URLs or user-configured endpoints.
- Queue payload tampering.
- Log and trace leakage.
- Unsafe AI tool execution.
- Public API abuse and denial of service.

---

# 15. Observability and Operations

## 15.1 Logging

Use structured logs with:

- Timestamp.
- Severity.
- Service/process.
- Environment.
- Request ID.
- Trace ID.
- Tenant ID where safe.
- Connection ID.
- Sync run ID.
- Connector ID/version.
- Operation.
- Error classification.

Do not log secrets, authorization headers, raw personal data, or full payloads by default.

## 15.2 Metrics

Initial operational metrics:

- API request count and latency.
- API error rate.
- Queue waiting/active/failed counts.
- Job duration and retry count.
- Sync success/failure rate.
- Records ingested/normalized/rejected.
- Provider request count and throttling.
- Webhook accepted/rejected/duplicate count.
- Token refresh failures.
- Data freshness by connection/resource.
- Dead-letter count and age.

## 15.3 Tracing

Propagate trace context across:

- API request.
- Job enqueue.
- Worker execution.
- Provider HTTP request.
- Raw persistence.
- Normalization.
- Downstream job creation.

Use OpenTelemetry-compatible instrumentation and avoid sensitive attributes.

## 15.4 Operational interfaces

Provide a way to inspect:

- Connection status.
- Last successful sync.
- Current sync run.
- Recent errors.
- Queue backlog.
- Dead-lettered jobs.
- Provider rate-limit state.
- Data freshness.

An operator should be able to diagnose an integration failure without reading raw production database tables.

---

# 16. Testing Strategy

## 16.1 Unit tests

Test:

- Domain invariants.
- Canonical mapping.
- Money/time conversion.
- Error classification.
- Pagination helpers.
- Checkpoint logic.
- Idempotency-key construction.
- Permission checks.
- Credential encryption/decryption boundaries.

## 16.2 Connector contract tests

Every connector must pass shared contract tests:

- Manifest validity.
- Authentication configuration validity.
- Connection validation behavior.
- Pagination correctness.
- Cancellation behavior.
- Error classification.
- Rate-limit metadata handling.
- Resource record shape.
- Webhook signature verification where supported.
- No credential leakage in errors/logs.

## 16.3 Integration tests

Use disposable PostgreSQL and Redis instances or equivalent isolated test services.

Test:

- Database migrations.
- Unique constraints and deduplication.
- Tenant isolation.
- Queue enqueue/worker processing.
- Retry behavior.
- Checkpoint persistence.
- Webhook event deduplication.
- Raw payload persistence.
- Normalization transaction boundaries.
- Failure recovery.

## 16.4 Provider tests

- Use sanitized fixtures captured from documented provider responses.
- Mock provider HTTP at the network boundary for deterministic tests.
- Add opt-in live smoke tests requiring explicit test credentials.
- Never make ordinary CI depend on external provider uptime.
- Keep fixtures versioned and labelled with provider API version and capture context.

## 16.5 End-to-end tests

The initial vertical slice should verify:

1. Start application dependencies.
2. Create tenant/workspace.
3. Register/enable connector.
4. Create test connection.
5. Trigger sync.
6. Process provider fixture pages.
7. Persist raw records.
8. Normalize canonical records.
9. Read records through API.
10. Verify sync status and provenance.
11. Replay duplicate input and verify no duplicate canonical record.

---

# 17. Repository and Package Organization

The following is a proposed monorepo layout. Adjust it to the package manager and workspace tooling selected during Phase 0.

```text
commerce-os/
├── apps/
│   ├── api/
│   ├── worker/
│   └── cli/
│
├── packages/
│   ├── config/
│   ├── contracts/
│   ├── domain/
│   ├── connector-sdk/
│   ├── connector-registry/
│   ├── connections/
│   ├── sync-engine/
│   ├── webhook-engine/
│   ├── ingestion/
│   ├── normalization/
│   ├── persistence/
│   ├── observability/
│   ├── api-client/
│   ├── analytics/              # Later phase
│   ├── intelligence/           # Later phase
│   └── connectors/
│       ├── shopify/
│       ├── woocommerce/
│       ├── stripe/
│       ├── google-analytics/
│       └── meta-ads/
│
├── infrastructure/
│   ├── docker/
│   ├── database/
│   └── scripts/
│
├── docs/
│   ├── architecture/
│   ├── adr/
│   ├── connectors/
│   ├── api/
│   ├── operations/
│   └── development/
│
├── tests/
│   ├── integration/
│   ├── e2e/
│   └── fixtures/
│
├── .github/
│   └── workflows/
│
├── docker-compose.yml
├── .env.example
├── package.json
├── README.md
├── CONTRIBUTING.md
├── SECURITY.md
├── LICENSE
└── ARCHITECTURE.md
```

Do not create empty packages solely to match this tree. Introduce packages when a real responsibility and dependency boundary exist.

---

# 18. Phased Delivery Plan

## Delivery model

Use one- to two-week sprints depending on team size. Sprint durations are planning estimates, not commitments. A sprint is complete only when its acceptance criteria pass.

The first release should prioritize a complete vertical slice over breadth.

### Phase 0 — Product and Architecture Foundation

**Objective:** Resolve foundational decisions and create a reproducible engineering environment.

#### Sprint 0.1 — Repository and engineering standards

Tasks:

- Inspect and initialize monorepo.
- Choose package manager and workspace tooling.
- Pin Node.js and package manager versions.
- Configure TypeScript strictness.
- Configure formatter and linter.
- Define naming and import conventions.
- Configure unit-test runner.
- Add CI workflow for install, lint, typecheck, test, and build.
- Create README and contributor instructions.

Acceptance criteria:

- A clean clone can install dependencies reproducibly.
- CI runs on pull requests.
- Lint, typecheck, tests, and build are executable through documented commands.
- Environment variables are documented in `.env.example`.
- No secrets are committed.

#### Sprint 0.2 — Architecture decisions and local infrastructure

Tasks:

- Record ADR for modular monolith.
- Record ADR for ORM/query layer.
- Record ADR for queue strategy.
- Record ADR for raw payload storage.
- Define module dependency rules.
- Add Docker Compose for PostgreSQL and Redis.
- Add health/readiness checks.
- Add database migration workflow.
- Add structured logging baseline.

Acceptance criteria:

- Local infrastructure starts with one documented command.
- Application can connect to PostgreSQL and Redis.
- Migrations run from a clean database.
- Health and readiness endpoints distinguish process health from dependency readiness.
- Architecture decisions are documented.

**Phase exit:** Reproducible repository, CI, local infrastructure, and approved initial architecture.

---

### Phase 1 — Core Platform and Tenancy

**Objective:** Build the application foundation and tenant boundaries.

#### Sprint 1.1 — Application foundation

Tasks:

- Create API and worker application entry points.
- Configure global validation and error handling.
- Configure environment validation.
- Create persistence module and database client lifecycle.
- Create shared domain/result/error conventions.
- Add request correlation IDs.
- Add OpenAPI generation.
- Add health and readiness endpoints.

Acceptance criteria:

- API and worker start independently.
- Invalid configuration fails fast with actionable errors.
- API errors use a consistent response structure.
- OpenAPI specification is generated.
- Database connections are closed gracefully.

#### Sprint 1.2 — Tenant and workspace foundation

Tasks:

- Define tenant/workspace/user/membership models.
- Implement tenant-scoped repositories.
- Implement authentication integration or a clearly isolated development auth adapter.
- Define authorization guards/policies.
- Add audit event abstraction.
- Add tenant isolation tests.
- Evaluate PostgreSQL RLS for defense in depth.

Acceptance criteria:

- Tenant-owned records cannot be accessed across tenants.
- Tenant context is derived from authenticated identity.
- Background service APIs require explicit tenant context.
- Cross-tenant access tests pass.
- Development authentication cannot be mistaken for production authentication.

**Phase exit:** Secure tenant-aware application foundation.

---

### Phase 2 — Connector SDK and Registry

**Objective:** Establish the open connector contract before implementing many integrations.

#### Sprint 2.1 — Connector contract

Tasks:

- Define connector manifest and versioning.
- Define capability declarations.
- Define authentication interfaces.
- Define connection validation contract.
- Define provider resource abstractions.
- Define pagination contract.
- Define typed provider errors.
- Define cancellation and timeout behavior.
- Write connector authoring guide.

Acceptance criteria:

- Contract is independent of NestJS and persistence implementation.
- A minimal test connector can implement the contract.
- Types distinguish provider records from canonical domain records.
- Unsupported capabilities are explicit.
- Contract has unit tests and documentation.

#### Sprint 2.2 — Registry and installation lifecycle

Tasks:

- Implement connector registry.
- Validate manifests at registration.
- Track connector package/version metadata.
- Expose provider and connector discovery APIs.
- Define allowlist/trust model for loading connector code.
- Add connector compatibility checks.
- Add connector lifecycle tests.

Acceptance criteria:

- Core can discover and inspect a connector.
- Invalid manifests are rejected.
- Incompatible SDK versions are detected.
- Untrusted packages are not dynamically executed without an explicit security design.
- Registry API is tenant-safe where applicable.

**Phase exit:** A stable connector contract and registry with a working test connector.

---

### Phase 3 — Connection and Credential Management

**Objective:** Safely establish and maintain provider account connections.

#### Sprint 3.1 — Connection lifecycle

Tasks:

- Define connection schema and lifecycle states.
- Implement create/list/get/update/disconnect operations.
- Implement connection validation orchestration.
- Add provider/account metadata.
- Add connection status history.
- Add authorization checks.
- Add audit events.

Acceptance criteria:

- Connections are tenant-scoped.
- State transitions are validated.
- Disconnect disables future sync operations.
- Connection APIs never return credentials.
- Connection changes are auditable.

#### Sprint 3.2 — Authentication and secret storage

Tasks:

- Define credential vault interface.
- Implement local authenticated encryption adapter.
- Add key configuration and version metadata.
- Implement OAuth transaction/state storage where needed.
- Implement token refresh abstraction.
- Add refresh concurrency protection.
- Add secret redaction.
- Document production secret-manager extension point.

Acceptance criteria:

- Credentials are encrypted at rest.
- Plaintext credentials are available only at the connector execution boundary.
- Token refresh races are handled safely.
- Secrets do not appear in API responses, logs, traces, or test output.
- Key rotation strategy is documented.

**Phase exit:** A secure connection lifecycle that can support the first provider.

---

### Phase 4 — Sync Engine and Queue Infrastructure

**Objective:** Reliably execute provider data synchronization.

#### Sprint 4.1 — Sync domain and job orchestration

Tasks:

- Define sync run and checkpoint models.
- Define sync modes and state transitions.
- Define queue/job contracts.
- Implement sync request service.
- Implement BullMQ queue registration.
- Implement worker processor skeleton.
- Add job correlation metadata.
- Add sync status APIs.

Acceptance criteria:

- A sync request creates a durable sync run.
- Job payloads contain IDs and small metadata, not secrets or large records.
- Worker validates tenant/connection ownership.
- Sync status is persisted independently of transient queue state.
- Duplicate sync commands are handled according to documented idempotency rules.

#### Sprint 4.2 — Pagination, checkpoints and incremental sync

Tasks:

- Implement shared pagination abstractions.
- Support connector-provided continuation tokens.
- Persist checkpoints safely.
- Implement initial and incremental sync orchestration.
- Define overlap/reconciliation strategy for timestamp-based cursors.
- Add cancellation support where safe.
- Add recovery tests.

Acceptance criteria:

- Multi-page sync completes without skipped pages.
- Checkpoints are committed only after durable processing.
- Restarting a worker does not corrupt progress.
- Replaying a page does not duplicate records.
- Cursor behavior is documented per connector.

#### Sprint 4.3 — Retries, rate limits and dead-letter workflow

Tasks:

- Implement error classification.
- Configure bounded exponential backoff with jitter.
- Respect provider retry metadata.
- Implement scoped throttling strategy.
- Add terminal failure persistence.
- Add dead-letter inspection and explicit replay workflow.
- Add queue metrics and failure tests.

Acceptance criteria:

- Transient errors retry within policy.
- Non-retryable errors do not retry indefinitely.
- Rate-limited jobs respect provider guidance.
- Terminal failures are visible outside Redis.
- Dead-letter replay is explicit and audited.
- No secret or sensitive payload is included in job failure logs.

**Phase exit:** A durable, observable synchronization engine with restart/retry behavior.

---

### Phase 5 — Webhook Engine

**Objective:** Ingest provider events safely and convert them into reliable processing work.

#### Sprint 5.1 — Webhook ingress and verification

Tasks:

- Define provider webhook route contract.
- Preserve raw request body where required.
- Implement provider-specific signature verification interface.
- Add request size and content-type validation.
- Add webhook event persistence/inbox model.
- Add event deduplication constraints.
- Add fast acknowledgement behavior.
- Add security tests.

Acceptance criteria:

- Invalid signatures are rejected.
- Valid events are durably recorded before acknowledgement where required.
- Duplicate provider event IDs are safely deduplicated.
- Webhook handlers do not run long provider syncs inline.
- Raw body handling is verified against provider documentation.

#### Sprint 5.2 — Event processing and replay

Tasks:

- Queue webhook event references.
- Implement event state transitions.
- Handle duplicate and out-of-order events.
- Fetch authoritative resources when appropriate.
- Add retry and terminal failure behavior.
- Add operator replay command/API.
- Add webhook observability.

Acceptance criteria:

- Event processing is idempotent.
- Failed events can be inspected and replayed.
- Event status is persisted.
- Tenant/connection routing is verified.
- Replay cannot bypass authorization or tenant boundaries.

**Phase exit:** Secure webhook ingestion and asynchronous processing.

---

### Phase 6 — Raw Ingestion and Canonical Data Model

**Objective:** Preserve source data and create trustworthy normalized commerce entities.

#### Sprint 6.1 — Raw ingestion

Tasks:

- Define raw record metadata.
- Implement raw payload persistence.
- Add payload hashing and deduplication strategy.
- Add source provenance.
- Define retention and access controls.
- Add large-payload storage abstraction if needed.
- Add raw ingestion integration tests.

Acceptance criteria:

- Original payload is preserved.
- Source connection/provider/resource metadata is queryable.
- Raw records are tenant-scoped.
- Duplicate delivery is handled predictably.
- Payload size and retention policies are documented.

#### Sprint 6.2 — Canonical commerce schema

Tasks:

- Define initial Product, Variant, Order, OrderItem, Customer, Payment, Refund models.
- Define source references.
- Define currency and timestamp conventions.
- Define provider status mapping strategy.
- Define nullable/unknown field behavior.
- Add schema versioning rules.
- Add migration and model tests.

Acceptance criteria:

- Canonical entities do not depend on provider-specific SDK types.
- Monetary values avoid floating-point arithmetic.
- Original provider status/value remains available.
- Source provenance is preserved.
- Cross-provider uniqueness and identity rules are documented.

#### Sprint 6.3 — Normalization pipeline

Tasks:

- Define provider-to-canonical mapping interface.
- Implement normalization execution.
- Track normalization version and status.
- Handle partial/invalid records.
- Support replay from raw records.
- Add mapping fixtures for each implemented resource.
- Add reconciliation tests.

Acceptance criteria:

- Raw and canonical records can be traced.
- Mapping errors are visible and recoverable.
- Reprocessing uses an explicit mapping version.
- Provider-only fields are not silently discarded.
- Normalization is idempotent.

**Phase exit:** A traceable raw-to-canonical ingestion pipeline.

---

### Phase 7 — First Provider Vertical Slice

**Objective:** Prove the complete platform with one real provider before expanding connector count.

#### Sprint 7.1 — First commerce connector

Recommended first candidate: Shopify, subject to API access and app configuration.

Tasks:

- Verify current official API version and authentication requirements.
- Document required scopes.
- Implement connector manifest.
- Implement authentication and connection validation.
- Implement one resource end-to-end, preferably orders.
- Implement pagination.
- Implement initial/incremental sync.
- Implement provider error/rate-limit handling.
- Add sanitized fixtures and contract tests.

Acceptance criteria:

- A developer can connect a test store.
- Real provider data can be synchronized in an opt-in integration test.
- Pagination and checkpoints work.
- Raw payloads are preserved.
- Canonical orders are created with provenance.
- Provider limitations are documented.

#### Sprint 7.2 — Expand first connector resources

Tasks:

- Add products and variants.
- Add customers only with required privacy controls.
- Add refunds or inventory if provider access and scope justify it.
- Add webhook event types for supported resources.
- Add sync status and diagnostics.

Acceptance criteria:

- Each resource passes connector contract tests.
- Resource relationships are consistent.
- Webhook and polling paths do not create duplicate canonical records.
- Missing permissions are reported clearly.

**Phase exit:** One production-oriented connector proving the complete integration lifecycle.

---

### Phase 8 — Unified API, SDK and CLI

**Objective:** Make the infrastructure independently useful to developers.

#### Sprint 8.1 — Unified resource API

Tasks:

- Implement tenant-scoped read APIs for completed canonical resources.
- Add filtering and pagination.
- Add source/freshness metadata.
- Add consistent errors.
- Generate OpenAPI documentation.
- Add API integration tests.

Acceptance criteria:

- API results are tenant-isolated.
- Pagination is stable and documented.
- Source provenance is accessible without exposing secrets.
- API responses are versioned and documented.

#### Sprint 8.2 — TypeScript SDK

Tasks:

- Implement typed API client.
- Add authentication configuration.
- Add pagination helpers.
- Add timeout/cancellation support.
- Define error types.
- Add package documentation and examples.
- Add SDK tests.

Acceptance criteria:

- A separate TypeScript application can use the SDK.
- Types are generated or maintained from a documented contract.
- SDK behavior is consistent with REST API behavior.
- No backend-only dependencies leak into the SDK.

#### Sprint 8.3 — CLI and developer onboarding

Tasks:

- Add CLI bootstrap and config handling.
- Add provider/connector inspection.
- Add connection listing and validation.
- Add sync start/status commands.
- Add `doctor` diagnostics.
- Add local Docker Compose setup.
- Write quickstart tutorial.

Acceptance criteria:

- A new developer can run the platform locally by following the quickstart.
- CLI does not expose secrets.
- Diagnostics explain common setup failures.
- At least one end-to-end example works.

**Phase exit:** An independently usable open-source integration engine.

---

### Phase 9 — Additional Initial Connectors

**Objective:** Prove the connector contract across different provider types.

Implement in this order, adjusting based on API access and product priority:

1. WooCommerce — second commerce source.
2. Stripe — payment/financial source.
3. Google Analytics 4 — traffic/analytics source.
4. Meta Marketing API — advertising source.

Each connector must complete the same lifecycle:

- Provider research and API version selection.
- Authentication and permission documentation.
- Manifest and capability declaration.
- Resource implementation.
- Pagination/rate limits.
- Sync/checkpoint integration.
- Webhook support where available.
- Normalization and provenance.
- Contract, unit, integration, and opt-in live tests.
- Connector README and known limitations.

Do not implement all connectors in parallel until the connector SDK and first vertical slice are stable.

**Phase exit:** A small but meaningful multi-source commerce dataset.

---

### Phase 10 — Analytics and Semantic Layer

**Objective:** Deliver deterministic business metrics.

#### Sprint 10.1 — Metric definitions and query model

Tasks:

- Define metric registry and metadata.
- Define dimensions and grain.
- Define timezone and currency behavior.
- Define metric versioning.
- Define source coverage/freshness metadata.
- Implement first sales metrics.
- Add deterministic tests.

Acceptance criteria:

- Every metric has a formula and documented exclusions.
- Same inputs produce reproducible results.
- Missing or stale sources are visible.
- Cross-currency aggregation is rejected unless conversion is explicitly configured.

#### Sprint 10.2 — Commerce analytics

Tasks:

- Sales and order analytics.
- Product performance.
- Refund/cancellation analysis.
- Customer cohort basics where identity quality permits.
- Inventory analytics where data is available.
- API endpoints for analytics queries.

Acceptance criteria:

- Results are explainable and reproducible.
- Metric definitions are visible to API consumers.
- Query limits prevent unbounded scans.
- Analytics queries do not compromise ingestion workloads.

#### Sprint 10.3 — Traffic and marketing analytics

Tasks:

- GA4 acquisition and traffic metrics.
- Meta spend/impression/click metrics.
- Campaign performance.
- Attribution caveats and definitions.
- Cross-source reconciliation.
- Data freshness indicators.

Acceptance criteria:

- Source-reported and internally calculated metrics are distinguished.
- Attribution model and window are explicit.
- Conflicting platform totals are explained, not silently reconciled.

**Phase exit:** Trustworthy deterministic analytics across the initial providers.

---

### Phase 11 — Commerce Intelligence

**Objective:** Answer business questions through controlled, evidence-backed investigations.

#### Sprint 11.1 — Tool layer and question planning

Tasks:

- Define approved analytical tools.
- Define structured tool input/output schemas.
- Implement tenant-scoped tool execution.
- Implement question classification and investigation planning.
- Add query/time/token budgets.
- Add tool execution audit metadata.

Acceptance criteria:

- AI cannot execute unrestricted SQL.
- Tool calls are validated and tenant-scoped.
- Tool output includes metric definitions and provenance.
- Tool failures are returned as structured errors.

#### Sprint 11.2 — Evidence-based answer generation

Tasks:

- Build evidence collector.
- Include source and freshness metadata.
- Generate structured answer sections: findings, evidence, caveats, next steps.
- Distinguish facts, correlations, hypotheses, and recommendations.
- Add citations/references to internal query results.
- Build evaluation dataset.

Acceptance criteria:

- Every factual statement can be traced to evidence.
- Missing data is disclosed.
- Causality is not asserted without support.
- Evaluation covers representative sales/product/traffic/campaign questions.

#### Sprint 11.3 — Investigation workflows

Tasks:

- Sales decline investigation.
- Top product investigation.
- Traffic channel comparison.
- Campaign underperformance investigation.
- Refund/cancellation investigation.
- Conversation history and investigation context if justified.

Acceptance criteria:

- Workflows execute multiple bounded analytical tools.
- Results are reproducible from stored query metadata.
- User can inspect evidence and comparison periods.
- Unsupported questions are handled honestly.

**Phase exit:** Initial Commerce Intelligence assistant.

---

### Phase 12 — Competitor and Market Intelligence

**Objective:** Add external market context with source attribution and confidence.

Tasks:

- Define approved external source registry.
- Evaluate official APIs and licensed providers.
- Add public product/pricing observation model.
- Add source timestamps and provenance.
- Add trend comparison workflows.
- Add confidence and freshness indicators.
- Add legal/terms review for each source.

Acceptance criteria:

- No private competitor data is accessed without authorization.
- Every observation has source and timestamp.
- Estimates are labelled as estimates.
- Stale observations are visible.
- Source terms and restrictions are documented.

---

### Phase 13 — Production Hardening and Ecosystem

**Objective:** Prepare the platform for broader self-hosted adoption.

Tasks:

- Backup/restore validation.
- Data export and deletion workflows.
- Key rotation.
- Performance and load tests.
- Dependency/container scanning.
- Security review and threat-model updates.
- Connector contribution workflow.
- Connector certification tests.
- Public documentation site.
- Release/versioning policy.
- Upgrade and migration guide.
- Operational runbooks.
- Community issue and contribution templates.

Acceptance criteria:

- A clean deployment and upgrade path is documented.
- Restore has been tested.
- Security checks run in CI.
- Connector contribution process is reproducible.
- Release artifacts and compatibility policy are documented.

---

# 19. Sprint Definition of Done

A sprint is not complete merely because code has been written.

Every sprint must satisfy the relevant items below:

- [ ] Requirements and acceptance criteria reviewed.
- [ ] Architecture boundaries preserved.
- [ ] TypeScript strict checks pass.
- [ ] Lint and formatting pass.
- [ ] Unit tests pass.
- [ ] Relevant integration/contract/E2E tests pass.
- [ ] Database migrations are tested if applicable.
- [ ] Tenant isolation and authorization are tested where relevant.
- [ ] Secrets and personal data are not exposed in logs or errors.
- [ ] API and connector contracts are documented.
- [ ] Environment configuration is documented.
- [ ] Known limitations are recorded.
- [ ] No unrelated scope has been added.
- [ ] Implementation summary and verification results are reported.

---

# 20. Initial Milestones and Release Gates

| Milestone | Required outcome |
|---|---|
| M0 — Foundation | Repository, CI, local infrastructure, ADRs |
| M1 — Core platform | Tenant-aware API and persistence |
| M2 — Connector SDK | Versioned contract and registry |
| M3 — Connections | Secure connection lifecycle |
| M4 — Sync engine | Durable background sync and recovery |
| M5 — Webhooks | Verified and replayable event processing |
| M6 — Data model | Raw and canonical data pipeline |
| M7 — First connector | End-to-end real provider integration |
| M8 — Developer release | REST API, SDK, CLI, self-hosting docs |
| M9 — Multi-provider | Initial commerce, payments, traffic, ads sources |
| M10 — Analytics | Deterministic metrics |
| M11 — Intelligence | Evidence-backed natural-language analysis |
| M12 — Market intelligence | External competitive context |
| M13 — Production readiness | Security, operations, release process |

**Release gate:** Do not begin broad connector development before M7 is stable. Do not begin AI root-cause analysis before metric definitions, data freshness, and source provenance are reliable.

---

# 21. Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Provider API changes | Connector failures | Version pinning, contract tests, monitoring, documented support matrix |
| Rate limits | Slow or incomplete sync | Scoped throttling, backoff, provider metadata |
| Webhook duplication/out-of-order events | Incorrect data | Idempotency, event inbox, reconciliation |
| Canonical schema too generic | Loss of useful provider detail | Raw preservation, source extensions, schema evolution |
| Canonical schema too provider-specific | Poor cross-platform analytics | Domain review and multiple-provider tests |
| Customer identity mismatch | Incorrect customer analytics | Conservative matching, audit, reversible merges |
| Currency/timezone inconsistency | Incorrect reporting | Explicit metric semantics and normalization |
| Tenant data leakage | Critical security incident | Tenant context, repository enforcement, RLS evaluation, tests |
| Connector package compromise | Code execution risk | Trust model, package review, avoid arbitrary dynamic loading |
| AI hallucinations | Bad business decisions | Approved tools, evidence, caveats, evaluations |
| Competitor data unavailable | Incomplete market analysis | Official/licensed source strategy and honest coverage |
| Scope expansion | Delayed MVP | Phase gates and explicit non-goals |
| Operational complexity | Slow development | Modular monolith and defer unnecessary infrastructure |

---

# 22. Open Questions and Decisions Requiring Product Owner Approval

These are intentionally not silently decided by the coding agent.

| Decision | Initial recommendation | Status |
|---|---|---|
| Primary audience | Developers and Commerce OS users | Proposed |
| Connector strategy | Native SDK with optional external adapters | Proposed |
| Deployment | Self-hosted first, cloud later | Proposed |
| Initial scope | Commerce first, then marketing/finance | Proposed |
| License | Apache-2.0 or MIT after review | Open |
| ORM | Prisma or Drizzle after evaluation | Open |
| Monorepo tooling | pnpm workspaces; evaluate Turborepo only if useful | Proposed |
| Authentication | Select a production-ready identity approach | Open |
| Secret management | Local encryption first, external vault adapter later | Proposed |
| Raw storage | PostgreSQL JSONB initially, object storage when justified | Proposed |
| Analytics database | PostgreSQL first; evaluate ClickHouse later | Proposed |
| Connector distribution | Built-in packages first; external plugin trust model later | Open |
| AI provider | Provider abstraction; select after AI phase begins | Open |
| Frontend | Not required for first integration-engine milestone | Proposed |

The coding agent must not make irreversible product decisions from this table without approval.

---

# 23. Official Documentation and Engineering References

The following links are starting points for implementation. Provider-specific documentation must be checked for the current API version, permission requirements, and account eligibility when each connector is built.

## 23.1 Core backend and runtime

- [NestJS Documentation](https://docs.nestjs.com/)
- [NestJS Modules](https://docs.nestjs.com/modules)
- [NestJS Queues](https://docs.nestjs.com/techniques/queues)
- [NestJS Configuration](https://docs.nestjs.com/techniques/configuration)
- [NestJS Validation](https://docs.nestjs.com/techniques/validation)
- [Node.js Documentation](https://nodejs.org/docs/latest/api/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [pnpm Workspaces](https://pnpm.io/workspaces)

## 23.2 Queues and background processing

- [BullMQ Documentation](https://docs.bullmq.io/)
- [BullMQ Introduction](https://docs.bullmq.io/guide/introduction)
- [BullMQ Retries](https://docs.bullmq.io/guide/retrying-failing-jobs)
- [BullMQ Rate Limiting](https://docs.bullmq.io/guide/rate-limiting)
- [BullMQ Idempotent Jobs](https://docs.bullmq.io/patterns/idempotent-jobs)
- [BullMQ Flows](https://docs.bullmq.io/guide/flows)
- [Redis Documentation](https://redis.io/docs/latest/)

## 23.3 Database and persistence

- [PostgreSQL Documentation](https://www.postgresql.org/docs/current/)
- [PostgreSQL JSON Types](https://www.postgresql.org/docs/current/datatype-json.html)
- [PostgreSQL Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
- [PostgreSQL Transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Drizzle ORM Documentation](https://orm.drizzle.team/docs/overview)
- [pgvector](https://github.com/pgvector/pgvector)

## 23.4 Connector and integration architecture research

- [Airbyte Documentation](https://docs.airbyte.com/)
- [Airbyte Connector Development](https://docs.airbyte.com/platform/connector-development/)
- [Airbyte GitHub](https://github.com/airbytehq/airbyte)
- [Nango Documentation](https://nango.dev/docs/)
- [Nango GitHub](https://github.com/NangoHQ/nango)
- [dlt Documentation](https://dlthub.com/docs)
- [Singer Specification](https://hub.meltano.com/singer/spec/)

These projects are references for architecture and developer experience, not dependencies that must be adopted.

## 23.5 Authentication and security

- [OAuth 2.0 Security Best Current Practice — RFC 9700](https://www.rfc-editor.org/rfc/rfc9700.html)
- [OAuth 2.0 Framework — RFC 6749](https://www.rfc-editor.org/rfc/rfc6749.html)
- [OWASP API Security Top 10](https://owasp.org/API-Security/)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
- [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)

## 23.6 Initial provider documentation

### Shopify

- [Shopify Dev Documentation](https://shopify.dev/docs)
- [Shopify Admin GraphQL API](https://shopify.dev/docs/api/admin-graphql)
- [Shopify Webhooks](https://shopify.dev/docs/apps/build/webhooks)
- [Shopify API Limits](https://shopify.dev/docs/api/usage/limits)

### WooCommerce

- [WooCommerce Developer Documentation](https://developer.woocommerce.com/docs/)
- [WooCommerce REST API](https://developer.woocommerce.com/docs/apis/rest-api/)
- [WooCommerce REST API Reference](https://woocommerce.github.io/woocommerce-rest-api-docs/)
- [WooCommerce Webhooks](https://woocommerce.com/document/webhooks/)

### Stripe

- [Stripe API Documentation](https://docs.stripe.com/api)
- [Stripe Pagination](https://docs.stripe.com/api/pagination)
- [Stripe Webhooks](https://docs.stripe.com/webhooks)
- [Stripe Idempotent Requests](https://docs.stripe.com/api/idempotent_requests)

### Google Analytics 4

- [Google Analytics Data API](https://developers.google.com/analytics/devguides/reporting/data/v1)
- [Data API Quickstart](https://developers.google.com/analytics/devguides/reporting/data/v1/quickstart)
- [Google Analytics Admin API](https://developers.google.com/analytics/devguides/config/admin/v1)
- [Google API OAuth 2.0](https://developers.google.com/identity/protocols/oauth2)

### Meta

- [Meta for Developers](https://developers.facebook.com/docs/)
- [Marketing API](https://developers.facebook.com/docs/marketing-apis/)
- [Marketing API Insights](https://developers.facebook.com/docs/marketing-api/insights/)
- [Graph API Rate Limiting](https://developers.facebook.com/docs/graph-api/overview/rate-limiting/)

## 23.7 Observability and deployment

- [OpenTelemetry Documentation](https://opentelemetry.io/docs/)
- [OpenTelemetry JavaScript](https://opentelemetry.io/docs/languages/js/)
- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose](https://docs.docker.com/compose/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Semantic Versioning](https://semver.org/)
- [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)

## 23.8 Future analytics and AI references

- [ClickHouse Documentation](https://clickhouse.com/docs)
- [Apache Superset Documentation](https://superset.apache.org/docs/intro)
- [LangGraph Documentation](https://docs.langchain.com/oss/javascript/langgraph/overview)
- [Model Context Protocol Specification](https://modelcontextprotocol.io/specification)
- [OpenAI API Documentation](https://platform.openai.com/docs/)

Do not adopt an AI framework or MCP as a requirement for the initial connector engine. Evaluate them when the intelligence or external-tool integration phase begins.

---

# 24. Initial Implementation Assignment

The first coding-agent assignment should be deliberately narrow.

## Assignment: Phase 0, Sprint 0.1

Implement only:

1. Inspect the repository and report its current state.
2. Propose the monorepo package manager/workspace structure.
3. Establish strict TypeScript configuration.
4. Configure formatter and linter.
5. Configure test runner.
6. Add CI for lint, typecheck, test, and build.
7. Add `.env.example`.
8. Write the initial README and contributor instructions.

### Do not implement yet

- Provider connectors.
- OAuth flows.
- Database domain schema.
- BullMQ workers.
- Webhook handlers.
- Analytics.
- AI agents.
- Frontend.

### Sprint 0.1 final report

The coding agent must return:

- Repository structure created or modified.
- Key architectural decisions.
- Commands to install and run the project.
- Commands to lint, typecheck, test, and build.
- Test and CI results.
- Remaining questions requiring owner approval.

Wait for explicit approval before proceeding to Sprint 0.2.

---

# 25. Final Product Direction

Commerce OS should evolve from a reliable integration foundation into a unified commerce intelligence and operating platform.

The long-term progression is:

```text
External Platforms
       |
       v
Integration OS
       |
       v
Unified Commerce Data
       |
       v
Analytics and Semantic Layer
       |
       v
Commerce Intelligence
       |
       v
Recommendations and Approved Automation
```

The quality of the intelligence layer will depend on the reliability, semantics, and provenance of the underlying data.

Therefore, the first engineering priority is not the AI assistant or the dashboard. It is a robust, extensible, secure, and developer-friendly integration and data platform.

**Build the foundation correctly. Prove it with one complete provider integration. Expand only after the vertical slice works.**
