# Frontend Audit Remediation

## Fixed

- F-01: Dashboard content now waits for `/auth/me`. Confirmed 401/403 clears Zustand and QueryClient, cancels active queries, and redirects to login. Network errors show retry UI without invalidating the session. `AuthGuard` prevents non-Admin dashboard rendering, and `proxy.ts` no longer causes stale-cookie login loops.
- F-02: `useLogout` cancels and clears QueryClient before clearing Zustand and navigating.
- F-03 (Frontend-owned): `next.config.ts` now provides CSP without `unsafe-eval`, anti-framing, referrer, MIME-sniffing and permissions headers.
- F-04: All prior ESLint errors were fixed. Remaining warnings are compiler-compatibility warnings from React Hook Form/TanStack Table plus legacy unused imports.
- F-06: Users, Doctors, Appointments and Departments list queries pass TanStack Query AbortSignal to Axios.

## Partially fixed / remaining

- F-03 CSRF: Backend must still enforce Origin/CSRF checks and cookie `HttpOnly`, `Secure`, and `SameSite` flags.
- F-05: A Frontend test runner was not installed because npm registry connectivity is unavailable in this environment.
- F-07: Object URL lifecycle cleanup remains pending across upload previews.
- F-08: `lib/api-error.ts` provides typed API error narrowing, used in the logout path; legacy `any` remains an incremental task.
- F-09: Cairo still depends on `next/font/google`; a verified licensed local font or CI egress/cache is required for offline builds.
- F-10: Documentation update remains pending verification against the current docs wording.

## Verification

- `npx tsc --noEmit`: passed after auth/cancellation changes.
- `npm run lint`: 0 errors, 10 warnings before safe unused-import cleanup.
- Tests and dependency audit: not verified because registry connectivity is unavailable.
- Production build: not rerun after these code changes; previous build stopped on external Cairo font retrieval.

No Backend code, database schema, or production data was changed.
