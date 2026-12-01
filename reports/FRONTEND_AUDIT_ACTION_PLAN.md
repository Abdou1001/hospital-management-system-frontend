# Frontend Audit Action Plan

## Immediate

### AP-01 — Enforce a safe invalid-session boundary

- Priority: Immediate
- Affected files: `proxy.ts`, `components/providers/AuthProvider.tsx`, `app/(dashboard)/dashboard/AuthGuard.tsx`
- Change: choose one explicit route-protection strategy; redirect on failed `/auth/me`, remove/replace the no-op guard, and preserve Backend authorization.
- Why: resolves F-01 dashboard-shell access with stale/malformed cookie values.
- Change risk: Medium; can cause redirect loops if login/current-user routes are not excluded.
- Dependencies: confirmed JWT verification design and Backend auth behavior.
- Test: no cookie, invalid/expired cookie, valid Admin, valid non-Admin.
- Completion: unauthenticated and unauthorized users never retain dashboard UI after session validation fails.

### AP-02 — Clear sensitive query data at logout

- Priority: Immediate
- Affected files: `hooks/auth/useLogout.ts`, `components/providers/AuthProvider.tsx`
- Change: call `queryClient.clear()` after successful logout and on confirmed invalid session.
- Why: prevents stale private data crossing sessions (F-02).
- Change risk: Low.
- Dependencies: none.
- Test: cache a patient/user list, logout, login again, assert no old rows render before refetch.
- Completion: QueryClient has no private resource entries after logout.

### AP-03 — Restore lint baseline

- Priority: Immediate
- Affected files: `EditBankAccountDialog.tsx`, `components/ui/sidebar.tsx`, `hooks/ui/use-mobile.ts`
- Change: remove synchronous effect state updates where avoidable and make skeleton width deterministic.
- Why: current lint command fails (F-04).
- Change risk: Low.
- Dependencies: none.
- Test: `npm run lint` exits 0.
- Completion: zero ESLint errors; warnings triaged separately.

## High priority

### AP-04 — Verify CSRF and deploy security headers end-to-end

- Priority: High
- Affected files: `lib/axios.ts`, `next.config.ts`, Backend/hosting configuration
- Change: document and verify SameSite/Secure/HttpOnly cookie settings plus Origin/CSRF protections; deploy CSP, clickjacking and referrer controls.
- Why: cookies are attached to all mutations (F-03).
- Change risk: Medium; CSP can block valid assets and strict CSRF can affect integrations.
- Dependencies: Backend and hosting owners.
- Test: cross-origin mutation attempt, app smoke test under CSP, header scanner.
- Completion: documented and tested policy protects state-changing requests.

### AP-05 — Add a Frontend test foundation

- Priority: High
- Affected files: `package.json`, test setup, `hooks/shared/useDebounce.ts`, `hooks/shared/useTableFilters.ts`, auth hooks, Doctor wizard
- Change: approve and add one minimal test runner plus React test utilities; no production dependencies required.
- Why: F-05 leaves key flows unprotected.
- Change risk: Low-Medium.
- Dependencies: team decision on Vitest/Jest and CI runner.
- Test: fake-timer debounce tests, logout cache test, wizard Enter/final-submit regression test.
- Completion: `npm test` runs in CI with meaningful coverage for these flows.

### AP-06 — Add request cancellation to high-churn lists

- Priority: High
- Affected files: list query hooks and corresponding services for Doctors, Users, Appointments, Departments
- Change: accept TanStack Query's `signal` and pass it to Axios.
- Why: reduces redundant network work after rapid filter changes (F-06).
- Change risk: Low.
- Dependencies: Axios signal support already exists in installed Axios.
- Test: rapidly alter filters and observe cancelled requests.
- Completion: obsolete list requests terminate when query key changes.

## Medium priority

### AP-07 — Manage upload preview URL lifetimes

- Priority: Medium
- Affected files: Doctor/Department/Advertisement forms and Bank Account form/dialog
- Change: replace render-time `URL.createObjectURL` with lifecycle-managed preview URLs and cleanup.
- Why: resolves F-07 browser-memory accumulation.
- Change risk: Low.
- Dependencies: none.
- Test: choose/remove/replace a file repeatedly; verify revocation in browser tooling.
- Completion: each temporary object URL is revoked on replacement and unmount.

### AP-08 — Strengthen common API error types

- Priority: Medium
- Affected files: `eslint.config.mjs`, API services and mutation hooks
- Change: introduce a shared typed API error envelope; replace `any` in security-critical/high-traffic paths first.
- Why: F-08 hides contract drift.
- Change risk: Medium.
- Dependencies: validated Backend response envelopes.
- Test: TypeScript check and API error fixtures.
- Completion: no new `any` in hooks/services; common error display uses typed fields.

### AP-09 — Align documentation with runtime behavior

- Priority: Medium
- Affected files: `docs/architecture.md`, API/reference documents
- Change: document the actual `services/` alias, auth guard behavior, cache policy, and chosen route protection design.
- Why: resolves F-10 operational confusion.
- Change risk: Low.
- Dependencies: AP-01 decision.
- Test: peer review against source.
- Completion: docs and source agree on session/authorization architecture.

## Optional optimization

### AP-10 — Make font builds resilient

- Priority: Optional
- Affected files: `app/layout.tsx`, font assets/build environment
- Change: choose local font packaging or guarantee build-network/cache access.
- Why: audit build failed on external font retrieval (F-09).
- Change risk: Low-Medium.
- Dependencies: font licensing and CI/CD policy.
- Test: build with outbound network disabled.
- Completion: production build is reliable in the supported CI environment.

### AP-11 — Measure actual mobile and Web Vitals behavior

- Priority: Optional
- Affected files: no code changes initially
- Change: run Lighthouse and manual keyboard/viewport checks at 375, 430, 768, 1024 and 1440 px.
- Why: current responsive/accessibility conclusions are static-only.
- Change risk: None for measurement.
- Dependencies: accessible staging environment.
- Test: record environment, device emulation, LCP/CLS/INP/FCP/TTFB and overflow results.
- Completion: baseline measurements exist and regressions can be tracked.
