# Frontend Technical Audit

Date: 2026-11-30  
Scope: read-only source, configuration, dependency and static-analysis review. No application source was changed.

## 1. Executive Summary

The repository is a Next.js 16.2.6 App Router dashboard written in React 19.2.4 and TypeScript 5.9.3. Its layered convention is generally sound: page/component → hook → service → Axios. The largest confirmed risks are incomplete client-side session handling, private TanStack Query data not being cleared on logout, and a lint gate that currently fails. There were no confirmed frontend XSS sinks that consume user-controlled HTML, and no tokens are stored in browser storage.

Finding counts: **Critical 0, High 0, Medium 4, Low 6**. These ratings deliberately do not assume a Backend authorization failure.

## 2. Project Overview

| Item | Evidence |
| --- | --- |
| Framework / router | Next.js `16.2.6`, App Router (`app/` route tree) |
| React / TypeScript | React `19.2.4`, TypeScript `5.9.3` |
| Build / deploy | `next build` with Turbopack; `output: "standalone"` in `next.config.ts` |
| Styling / UI | Tailwind CSS 4, shadcn-style primitives, Radix UI |
| State | Zustand for current user, TanStack Query 5 for server state |
| API transport | Axios, `withCredentials: true`, relative `/api` base URL proxied by Next rewrite |
| Forms | React Hook Form + Zod |
| Tests | No Frontend test script or test framework detected |
| Pages reviewed | 22 page files: auth, dashboard, doctors, appointments, users, departments, advertisements, bank accounts, settings, public pages |

The `.env` file is ignored by Git. Its public API setting is relative `/api`; `BACKEND_URL` is used server-side by `next.config.ts` rewrite, so no Backend URL is exposed by that mechanism. Secret values were not recorded in this report.

## 3. Architecture Assessment

The architecture follows the documented flow for most domains: pages use hooks, hooks use TanStack Query, and services use the shared Axios instance. Folder naming is inconsistent (`services/` is aliased as `@/api/*`), but this is a maintainability issue rather than a runtime defect. The dashboard contains 25 direct dependencies and 6 development dependencies at depth zero.

The written architecture document is stale: it claims `proxy.ts` validates JWT and admin role, while the actual proxy only checks whether a cookie value exists. Audit conclusions use source code rather than documentation.

## 4. Security Assessment

### Authentication and session handling

- Positive: Axios uses `withCredentials: true` (`lib/axios.ts:6`); no `localStorage` or `sessionStorage` use was found for tokens; the auth store is in-memory only.
- Positive: `.env*`, `.next/`, and Vercel configuration are ignored in `.gitignore`.
- Risk F-01 and F-02 below require remediation.

### Authorization

The dashboard is intended to be Admin-only. The UI hides Doctor role changes and limits generic role choices, but backend authorization remains the enforcement boundary. Direct Backend authorization was not tested in this audit.

### XSS and injection

One `dangerouslySetInnerHTML` was found in `components/ui/chart.tsx:83`. It produces CSS variables from in-repository chart configuration, not user-provided HTML. No confirmed XSS issue was established. It should remain constrained to trusted configuration; do not pass API/user strings into chart color or key fields.

### CSRF and browser security

The client uses cookie credentials for mutating requests. No CSP, `frame-ancestors`, referrer policy, or other response headers are configured in `next.config.ts`; CSRF protection, cookie `SameSite`, secure flags, CORS and Origin validation require Backend/hosting verification and were not inferred from the Frontend.

## 5. Dependency Security

`npm ls --depth=0` completed and listed 31 direct installed packages (including dev dependencies). Both `npm audit --json` and `npm audit --omit=dev --json` could not contact the npm advisory endpoint, so vulnerability counts, affected chains, and patched versions are **not measured**. `npm outdated --json` was attempted separately but produced no usable result in the audit environment; outdated-package counts are **not measured**. No package was updated.

## 6. Performance Assessment

- Query defaults use a five-minute `staleTime` and disable focus refetching (`components/providers/QueryProvider.tsx:13-14`). This reduces refetches but worsens freshness for appointment/admin data; choose per-resource values rather than one global policy.
- Every reviewed `useQuery` uses `queryFn: () => service(...)`; no query function consumes TanStack Query's `AbortSignal`. Fast filter changes therefore do not cancel Axios requests. Query keys prevent an older response from replacing a different current key, but bandwidth/server work is still wasted.
- Remote list searches on Users, Doctors, Appointments and Departments use shared `useDebounce` with the default 400 ms delay (`hooks/shared/useDebounce.ts:8`, `hooks/shared/useTableFilters.ts:16`). Input state is separate from URL/API state; clearing is immediate. Advertisements' search input is disabled; Bank Accounts has no server search. Runtime request counts were not measured.
- `URL.createObjectURL` is created during render in Doctor, Department, Advertisement and Bank Account forms without a corresponding `URL.revokeObjectURL`. See F-07.
- Browser Core Web Vitals and bundle-size measurements are **not measured**: no Lighthouse/browser profiling was run, and the production build did not complete because this environment could not retrieve the Google Cairo font.

## 7. Network and API Efficiency

The Axios client uses a same-origin `/api` rewrite to the Backend and credentials are included. Services consistently pass list filters via Axios `params`. Response typing varies by domain and some hooks use `any` for error payloads. No shared Axios response interceptor handles 401/403, so expired-session navigation depends on individual views and `AuthProvider` behavior.

## 8. TanStack Query Assessment

Query keys generally include the resource and filters. Mutations commonly invalidate corresponding queries. `useLogout` only clears Zustand state and navigates; it does not clear the QueryClient (F-02). `useChangePassword` and `useVerifyChangePhone` do call `queryClient.clear()`, proving an established pattern exists.

## 9. Forms and Validation

Major forms use React Hook Form and Zod. The Doctor wizard explicitly prevents native submit and submits only from its final action. Its schedule data is carried across steps in form state. Static review cannot prove that all backend validation and RPC behavior holds at runtime.

Confirmed form/runtime-quality concern: `EditBankAccountDialog` synchronously sets state from an effect and is rejected by current lint rules (`app/(dashboard)/dashboard/bankAccounts/components/EditBankAccountDialog.tsx:61`).

## 10. TypeScript and Code Quality

TypeScript passed: `npx tsc --noEmit` exit code 0. ESLint failed with 3 errors and 15 warnings. `@typescript-eslint/no-explicit-any` is disabled in `eslint.config.mjs`, and `any` appears in API error handling, chart code, booking dialog, and appointment detail components. This weakens response-contract checks but is not automatically a security issue.

## 11. Accessibility and RTL

Static review found use of shadcn/Radix dialog primitives, explicit labels on reviewed form controls, Arabic root language and RTL direction (`app/layout.tsx`). Remaining work requires manual keyboard/screen-reader testing: dialog focus return, icon-only action names, error announcement, and mixed RTL/LTR phone/date entry were not measured. No accessibility scanner was available.

## 12. Responsive Design

Recent Tailwind responsive classes exist in Doctors, Appointments, Bank Accounts and Doctor Form pages. Actual testing at 375/430/768/1024/1440 px was not performed in this audit, so mobile conclusions are code-review observations only. Tables remain a likely horizontal-overflow area and should be tested with real long Arabic content.

## 13. Build and Test Results

| Check | Result |
| --- | --- |
| `npm run` | Completed; scripts are dev, build, start, lint |
| `npx tsc --noEmit` | Pass |
| `npm run lint` | Fail: 3 errors, 15 warnings |
| Frontend tests | Not available (no test script/framework detected) |
| `npm run build` | Fail in this environment: `next/font` could not fetch Cairo from Google Fonts; no app compilation error was shown before that network failure |
| `npm audit` / production-only audit | Not measured: npm advisory endpoint unavailable |
| `npm outdated` | Not measured: separate command produced no usable result |

## 14. Detailed Findings

### F-01 — Client dashboard access gate is only cookie-presence based

- Category: Security / authentication
- Severity: Medium
- Locations: `proxy.ts:4-25`; `app/(dashboard)/dashboard/AuthGuard.tsx:11-34`; `components/providers/AuthProvider.tsx:17-28`
- Evidence: `proxy.ts` redirects only when cookie `token` is absent and otherwise returns `NextResponse.next()`. `AuthGuard` contains commented-out authorization logic and always renders children. On `/auth/me` error, `AuthProvider` clears Zustand but continues rendering children.
- Impact: A stale or arbitrary non-empty cookie can reach the dashboard shell/client route code. This does **not** prove access to protected data: Backend endpoints must still enforce authorization. It can cause unauthorized UI exposure and confusing expired-session behavior.
- Recommendation: make a deliberate boundary: validate JWT/role in the proxy if key material and runtime support are appropriate, or redirect to login on failed `/auth/me` and remove the no-op guard. Keep Backend authorization mandatory.
- Complexity: Medium. Verification: test no cookie, malformed cookie, expired cookie, non-admin cookie, and valid Admin session.

### F-02 — Logout does not clear private TanStack Query cache

- Category: Security / data confidentiality
- Severity: Medium
- Locations: `hooks/auth/useLogout.ts:12-18`; `components/providers/QueryProvider.tsx:10-19`
- Evidence: logout calls `clearUser()` only. The QueryClient has five-minute stale data and is not cleared. Other account-sensitive hooks already use `queryClient.clear()`.
- Impact: After logout and a later login in the same tab, cached dashboard/appointment/user results can be rendered before refetch, risking cross-session data display.
- Recommendation: clear/remove the QueryClient only after confirmed logout and also on an unrecoverable current-user session failure.
- Complexity: Low. Verification: load a private list, logout, sign in as a different permitted user, and confirm no old list renders.

### F-03 — Cookie-authenticated mutations lack frontend-visible CSRF/header hardening evidence

- Category: Security hardening
- Severity: Medium
- Locations: `lib/axios.ts:3-7`; `next.config.ts:6-24`
- Evidence: all Axios requests carry cookies; no CSRF token/header mechanism or response security headers are configured in the Frontend.
- Impact: Actual exploitability depends on cookie SameSite policy, Backend CORS/Origin checks, and hosting headers, none of which were verified here.
- Recommendation: verify Backend cookie flags and Origin/CSRF policy; set CSP, clickjacking protection, referrer policy and other headers at Next/hosting layer.
- Complexity: Medium. Verification: backend integration and browser cross-origin tests.

### F-04 — Lint gate currently fails

- Category: Quality / reliability
- Severity: Medium
- Locations: `app/(dashboard)/dashboard/bankAccounts/components/EditBankAccountDialog.tsx:61`; `components/ui/sidebar.tsx:611`; `hooks/ui/use-mobile.ts:16`
- Evidence: `npm run lint` reports 3 errors: synchronous state update in effects (two locations) and `Math.random()` during render.
- Impact: CI quality gate cannot pass; effect timing and non-deterministic rendering can cause avoidable UI behavior.
- Recommendation: resolve each rule violation and make lint a required CI check.
- Complexity: Low. Verification: `npm run lint` exits 0.

### F-05 — No Frontend automated test capability is configured

- Category: Quality / regression risk
- Severity: Medium
- Locations: `package.json:5-10`
- Evidence: package scripts have no `test` command; no Jest, Vitest, Playwright, Cypress, Testing Library, or test files were detected.
- Impact: authentication, filters/debounce, wizard behavior and role UI regressions are not automatically detected.
- Recommendation: introduce a minimal approved test stack, beginning with unit tests for `useDebounce`, `useTableFilters`, auth logout cache clearing and Doctor wizard submission boundaries.
- Complexity: Medium. Verification: CI executes unit tests with fake timers.

### F-06 — Requests are not cancelled when query inputs change

- Category: Performance / network efficiency
- Severity: Low
- Locations: `hooks/doctors/useDoctors.ts:8-11`, `hooks/appointments/useAppointments.ts:10-13`, `hooks/users/useUsers.ts:6-9`, `hooks/departments/useDepartments.ts:7-10`
- Evidence: query functions ignore the supplied TanStack Query context/signal; services do not receive an Axios signal.
- Impact: debounce reduces requests but rapid filter/page changes can leave unnecessary in-flight calls.
- Recommendation: pass `signal` from query context to Axios services and test cancellation. Query-key isolation already limits stale-display risk.
- Complexity: Medium. Verification: inspect cancelled network requests under rapid filter changes.

### F-07 — Object URLs are created without revocation

- Category: Performance / memory
- Severity: Low
- Locations: `DoctorForm.tsx:62`, `DepartmentForm.tsx:57`, `AdvertisementForm.tsx:52`, `bankAccounts/page.tsx:56`, `EditBankAccountDialog.tsx:66`
- Evidence: each calls `URL.createObjectURL`; no matching `URL.revokeObjectURL` was found.
- Impact: repeated image selection can retain browser memory until document disposal.
- Recommendation: own preview URLs in an effect and revoke the prior URL during cleanup/change.
- Complexity: Low. Verification: repeat file selection and inspect browser memory/object URLs.

### F-08 — Weak error/data typing and disabled `no-explicit-any`

- Category: Maintainability / API integration
- Severity: Low
- Locations: `eslint.config.mjs:9`; `hooks/users/useEditUser.ts:27`, `components/ui/chart.tsx:183-184`, `hooks/shared/useTableFilters.ts:7,61,70`
- Evidence: rule disabled and multiple `any` values/unsafe casts found.
- Impact: backend response changes can escape compile-time checks; error handling is inconsistent.
- Recommendation: define a common Axios error envelope and replace high-traffic `any` usages incrementally.
- Complexity: Medium. Verification: TypeScript checks and contract tests.

### F-09 — Production build depends on live Google font retrieval

- Category: Build resilience / performance
- Severity: Low
- Location: `app/layout.tsx:2-10`
- Evidence: `npm run build` failed because `next/font/google` could not fetch Cairo in the audit environment.
- Impact: isolated/offline build environments fail. This does not prove production builds fail when outbound network is available.
- Recommendation: decide whether build-time external font access is acceptable; otherwise bundle a licensed local font or ensure controlled build egress/cache.
- Complexity: Low-Medium. Verification: build in the target CI environment.

### F-10 — Architecture documentation does not match implementation

- Category: Maintainability / operational risk
- Severity: Low
- Locations: `docs/architecture.md` (proxy claims) vs `proxy.ts:4-25`; documentation names `api/` while repository uses `services/`
- Evidence: documented JWT/role verification is absent from proxy implementation.
- Impact: reviewers and operators can make incorrect security assumptions.
- Recommendation: update documentation alongside the agreed authentication boundary and actual folder naming.
- Complexity: Low. Verification: documentation review.

## 15. Recommended Improvements

1. Define and test expired/malformed-session behavior; redirect and clear data consistently.
2. Clear QueryClient on confirmed logout and invalid-session transitions.
3. Restore a passing lint baseline, then enforce it in CI.
4. Verify CSRF/cookie/security-header controls with Backend and deployment owners.
5. Add a small Frontend test suite for auth, search debounce and Doctor wizard behavior.

## 16. Remaining Risks

Backend authorization, CSRF policy, database/RPC authorization, response security headers, production CORS, cookie flags, live API response contracts, Core Web Vitals, and viewport behavior were not runtime-verified. No destructive API operation or production appointment/booking test was performed.

## 17. Final Assessment

The project has a usable architecture and good reusable UI/query foundations, but it needs session-boundary hardening, a green lint gate, and automated regression coverage before it should be considered production-hardened. No Critical or confirmed Backend security vulnerability was identified from this Frontend-only audit.
