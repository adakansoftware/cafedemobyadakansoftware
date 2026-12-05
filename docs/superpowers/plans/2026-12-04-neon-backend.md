# Neon Cafe Backend Implementation Plan

**Goal:** Preserve the existing cafe UI while adding database-backed menu management, authenticated administration, pickup orders, reservation requests, and disabled payment integration boundaries.

**Architecture:** Existing Next.js server owns authorization and database access. Neon Postgres stores cafe data; Managed Neon Auth provides administrator sessions. Public order and reservation forms live on separate routes. Prices are always calculated on the server. Payment provider integration stays disabled until explicitly configured.

**Constraints:** Keep current public CSS and layout unchanged. Use a separate project in the Adakan organization and an isolated development database branch. No changes to other projects. Never commit secrets. All times use Europe/Istanbul. Monetary amounts use integer kuruş. Do not send messages or activate payment collection.

## 1. Database and menu
- [x] Add pg, Drizzle schema and versioned migrations; use direct connections for migrations and pooled connections at runtime.
- [x] Model categories, products, orders, order items, reservations, payment attempts, audit records and request limits with constraints and indexes.
- [x] Seed the existing 26 products idempotently. Load the public menu on the server, retaining a clearly documented fixture mode for isolated UI tests.
- [x] Verify migration, seed repeatability, database constraints and existing UI tests.

## 2. Authentication and administration
- [x] Enable Managed Neon Auth on the development branch; keep SDK credentials server-only.
- [x] Add sign-in/out and session checks inside every protected handler, with administrator access based on an explicit user-ID allowlist.
- [x] Bootstrap a temporary reserved-domain admin account; store its generated credentials only in ignored local files.
- [x] Add a separate admin panel for product/category edits, order status changes and reservation decisions. Validate inputs, reject stale updates and record changes.
- [x] Test unauthorized/forbidden requests and successful management flows.

## 3. Customer operations
- [x] Add separate pickup-order and reservation-request pages matching the site's visual language.
- [x] Validate payload size, quantities, contact details, time windows and idempotency keys. Apply database-backed request limits and same-origin checks to mutations.
- [x] Compute order lines from current active database products and store immutable price/name snapshots within one transaction.
- [x] Reservations start pending; acceptance is manual. Do not claim a guaranteed table before acceptance.
- [x] Never expose customer records to unauthenticated list/read endpoints.

## 4. Payment boundary
- [x] Define provider-neutral payment interfaces and persistence without selecting or contacting a provider.
- [x] Return a clear unavailable response for online payment initialization and webhook requests while disabled. Never mark an order paid from browser input.
- [x] Keep on-premises payment as the functional checkout option.

## 5. Verification and handover
- [x] Run unit/integration tests for validation, permissions, totals, duplicate requests, state transitions and disabled payments.
- [x] Run browser tests for public flows and administration, plus all existing cross-browser tests.
- [x] Verify original-page geometry/appearance; document setup, migrations, local fixtures, temporary account replacement and remaining live-provider requirements.
- [x] Report tested vs untested operations accurately. Do not deploy or enable online payments.
