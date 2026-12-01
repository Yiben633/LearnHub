# LearnHub requirements traceability

Requirements come from the project brief and the [workspace prompt material](../LearnHub_Vibe_Coding_Prompts.md). Phase numbers identify the expected implementation or evidence phase. The sections below distinguish verified foundation work from planned product requirements. Use stable IDs when adding evidence.

## Phase 12 handoff evidence

- **AUTH-02, PUB-01–02, STU-01–03, INS-01–03, ADM-02.** The [Phase 12 Must matrix](TEST_REPORT.md#user-stories-must) records 10/11 locally verified stories and links live API results and UI evidence. **AUTH-01** fresh signup with email confirmation remains **NOT RUN** end to end in this phase. The historical Phase 05 result sits below. Should features are excluded from the P0 denominator.
- **SEC-01–04, UX-02, QA-01, T17–T19.** Local Supabase RLS/grading and three-role Chrome E2E passed. The [route matrix](TEST_REPORT.md#rà-từng-route-và-ranh-giới-dữ-liệu) separates guard checks from server checks. The [production smoke and three screenshots](TEST_REPORT.md#production-smoke-và-ảnh-chụp) cover guest routes, offline screen, static cache, reflow and keyboard. Live authenticated production smoke, screen-reader coverage, and cache inspection after a production account switch remain **NOT RUN**.
- **PERF-01, QA-02, OPS-01, DOC-01.** All five release gates passed, including 101 tests in 18 files. The [performance handoff](PERFORMANCE_REPORT.md) keeps historical lab metrics and the current build sizes separate. [Setup](../README.md), [role guide](USER_GUIDE.md), [demo](DEMO_SCRIPT.md) and [report and architecture](FINAL_REPORT_OUTLINE.md) separate production code, local lab fixtures and research. Hosted deployment remains **BLOCKED**.

## Phase 11 audit evidence

- **SEC-04, QA-01, OPS-01, T19.** Two [regressions](../src/test/service-worker.test.ts) reproduced asset and navigation failures when Cache Storage rejected a read. The [worker fix](../build/service-worker.js) preserves the online asset request and a public 503 fallback. Chrome rechecked public precache entries, synthetic private traffic, offline navigation and update. Authenticated cache inspection and live permission/grading tests are **NOT RUN**. [Audit log](PROGRESS.md#2026-12-01--phase-11-audit)
- **AUTH-01, UX-02, T18.** Chrome confirmed the production guest profile redirect, Login reflow and the offline document’s reflow, landmark and keyboard focus. Screen-reader testing is **NOT RUN**. [Audit log](PROGRESS.md#2026-12-01--phase-11-audit)
- **QA-02, OPS-01.** All five npm gates passed, with 101 tests in 18 files. Local assertions passed for [CI](../.github/workflows/ci.yml) and [Vercel](../vercel.json). Docker rebuild and container retest, hosted CI and Vercel smoke are **NOT RUN**. The previous Docker smoke is recorded in [Phase 11 delivery evidence](PROGRESS.md#2026-12-01--phase-11-pwa-and-delivery).

## Phase 11 PWA and delivery evidence

- **SEC-04, QA-01.** The [Service Worker](../build/service-worker.js) only precaches public build files with credentials omitted. [Worker tests](../src/test/service-worker.test.ts) exercise the cache boundary, network failures and version cleanup. The [query provider test](../src/app/providers/app-providers.test.tsx) verifies writes are attempted once and are not deferred until reconnect. Chrome reached synthetic quiz and signed-media endpoints through the network, kept them outside Cache Storage, and displayed the offline document when a protected deep link lost its connection. Inspection after hosted Auth and role switching is **NOT RUN**.
- **OPS-01, T19.** Chrome validated the [manifest](../public/manifest.webmanifest) and exercised installation of a worker, offline navigation and activation of the next build. The [Dockerfile](../Dockerfile) and [Nginx configuration](../docker/nginx.conf) passed a local container smoke, including non-root operation, deep links, cache headers and missing-asset responses. The [Vercel configuration](../vercel.json) passed local route-pattern checks. Hosted routing and post-deploy smoke are **NOT RUN**. Deployment is **BLOCKED** pending explicit approval and target environment.
- **QA-02, DOC-01.** All five npm gates passed locally, with 99 tests in 18 files. [CI](../.github/workflows/ci.yml) passed local actionlint validation. The hosted workflow is **NOT RUN**. See [Phase 11 progress](PROGRESS.md#2026-12-01--phase-11-pwa-and-delivery) and [deployment and rollback instructions](DEPLOYMENT.md).

## Phase 10 LCP follow-up audit evidence

- **PUB-01, QA-01, PERF-01, T19.** The [build regression](../src/test/home-first-paint.test.ts) reproduced both missing insertion markers. The [production HTML hook](../build/home-first-paint.ts) now stops before removing the entry when a marker is missing or duplicated. Six archived Lighthouse runs still support the baseline and the 1,560 ms reference result. [Audit log](PROGRESS.md#2026-12-01--audit-of-the-phase-10-lcp-follow-up)
- **AUTH-01, SEC-01, UX-02, T01, T18.** A fresh production Chrome smoke confirmed anonymous profile denial, no hero request on Login, empty Cache Storage, stable focus and image bounds at 375 CSS px, and app startup with the WebP request held. The production HTML hash matched the measured artifact. [Audit log](PROGRESS.md#2026-12-01--audit-of-the-phase-10-lcp-follow-up)

## Phase 10 LCP follow-up evidence

- **PUB-01, PERF-01, T19.** The configured [production build](../build/home-first-paint.ts) uses shared public markup and responsive preload for the first home paint. Three new Lighthouse runs recorded 1,560 ms LCP and CLS 0. The deep-link run confirmed no hero request on Login. [Performance report](PERFORMANCE_REPORT.md)
- **UX-02, QA-01, T18.** Chrome verified stable hero bounds, focus and catalog navigation across startup. The isolated Vitest run passed 92 tests. [Test report](TEST_REPORT.md)

## Phase 10 audit evidence

- **STU-03, UX-02, T07, T18.** The [quiz page](../src/features/lessons/pages/quiz-page.tsx) focuses the new question heading after the update on question navigation. The [RTL regression](../src/features/lessons/learning-flow.test.tsx) checks the heading text at the instant focus arrives.
- **SEC-02, SEC-03, T05–T11.** The [local integration suite](../supabase/scripts/local-demo.js) passed again for RLS, role and owner checks, grading, replay, progress and signed Storage.
- **AUTH-01, PUB-01, SEC-01, UX-02, QA-01, T01, T17–T18.** Chrome reran the [author-to-result E2E](../supabase/scripts/local-browser-e2e.mjs), the selected axe checks, and Home, Login and Register reflow at four widths. An anonymous profile deep link redirected to Login with empty Cache Storage. [Audit log](PROGRESS.md#2026-12-01--phase-10-audit)
- **PERF-01, T19.** All six raw Lighthouse results matched the [performance report](PERFORMANCE_REPORT.md), including one successful call per home RPC and the 768 px WebP selection. The audit did not collect additional lab or field samples. [Audit log](PROGRESS.md#2026-12-01--phase-10-audit)

## Phase 10 product verification evidence

- **AUTH-01/02, PUB-01/02, QA-01, T01–T04.** The [test report](TEST_REPORT.md) covers account validation and guards, loading, search, filters, server pagination, conflict and error states, and browser metadata. A deferred catalog test verifies one request through the loading transition.
- **STU-01–03, INS-01–03, ADM-02, SEC-02, SEC-03, T05–T11, T17.** The [browser E2E](../supabase/scripts/local-browser-e2e.mjs) exercises authoring, approval, enrollment, learning and grading. It reloads progress and the saved result. The [backend suite](../supabase/scripts/local-demo.js) independently checks 50% progress, permission boundaries, scoring and replay. The [quiz reducer tests](../src/features/lessons/quiz-reducer.test.ts) protect the frozen submission state.
- **UX-02, PERF-01, T18–T19.** Chrome checked reflow and keyboard focus, and ran selected axe rules on protected lesson and quiz views. [Production lab measurements](PERFORMANCE_REPORT.md) record all six Lighthouse runs, transfer sizes, SPA SEO and unmeasured field INP.

## Phase 09 audit evidence

- **ADM-02, SEC-01, UX-02, T11, T18.** [Review preview](../src/features/admin/admin-review-page.tsx) detaches the player when its lesson closes. The [Admin regression suite](../src/features/admin/admin-flow.test.tsx) checks removal of the mounted video.
- **ADM-02, SEC-02, T11.** The [review RPC migration](../supabase/migrations/20261201000100_trim_review_rejection_reason.sql) trims surrounding whitespace on the server. Local integration reproduced acceptance of a blank reason before migration. After applying it, the RPC rejected the blank reason and persisted the normalized text for a valid rejection.
- **ADM-03, UX-02, T14, T18.** [Category editing](../src/features/admin/admin-lists.tsx) focuses the name field and returns focus to the invoking row when possible. Regression coverage verifies the edit and cancel sequence.
- **ADM-01–04, PUB-01, PUB-02, SEC-02, SEC-03, T11, T13–T16.** The [Supabase local suite](../supabase/scripts/local-demo.js) passed again with role and ownership checks, catalog publication, category constraints, grading and signed Storage. See [audit results](PROGRESS.md#2026-12-01--phase-09-audit) for scope and environment limitations.
- **AUTH-01, SEC-01, UX-02, QA-01, T01, T18.** Chrome verified category keyboard focus, all five Admin views at the three target widths, account switching and local Cache Storage. The full Vitest run passed 86 tests. [Phase 09 audit results](PROGRESS.md#2026-12-01--phase-09-audit)

## Phase 09 Admin evidence

- **ADM-01, SEC-02, T13.** [User management](../src/features/admin/admin-lists.tsx) searches and filters server-paginated data and confirms grant/revoke of Instructor access. Chrome verified both transitions against Supabase local. The [local integration test](../supabase/scripts/local-demo.js) exercised authenticated role changes, self-change denial and protection of another Admin.
- **ADM-02, PUB-01, PUB-02, SEC-02, SEC-03, T11, T16.** The [moderation preview](../src/features/admin/admin-review-page.tsx) presents the submitted course and quiz, sends the active review round and requires a rejection reason. Chrome verified approved catalog visibility and saved rejection reasons. The local integration test verifies forbidden API calls, stale decisions, archival and published visibility.
- **ADM-03, T14.** Chrome exercised category creation, duplicate feedback, rename and deletion of an unused category. Local RPC checks covered the normalized duplicate rule and rejection of referenced-category deletion.
- **ADM-04, UX-01, UX-02, T15, T18.** The [dashboard](../src/features/admin/admin-dashboard.tsx) displays five accessible textual aggregates and a chart based on the same service response. Chrome matched those totals against the RPC, rendered the chart and exercised the five Admin views at 375, 768 and 1440 CSS px. The local integration test denied non-Admin requests.
- **ARC-02, SEC-01, QA-01.** [Admin queries](../src/features/admin/admin-queries.ts) use account-scoped keys and invalidate the public catalog after successful moderation or category changes. [Admin tests](../src/features/admin/admin-flow.test.tsx) exercise role guards, confirmations, the active review round, required rejection reasons and duplicate feedback. See [Phase 09 verification](PROGRESS.md#2026-12-01--phase-09-admin-portal).

## Phase 08 audit evidence

- **INS-01, INS-03, UX-02, T08, T10.** [Instructor regression tests](../src/features/instructor/instructor-flow.test.tsx) cover preventing duplicate draft submissions, locking fields while saving and moving focus to the new status after review submission.
- **INS-02, SEC-01, SEC-03, T09.** The [authoring service](../src/features/courses/services/authoring-service.ts) passes the editable-quiz query’s abort signal to PostgREST. A regression case closes the tab while the lookup is pending and verifies cancellation. See [audit results](PROGRESS.md#2026-12-01--phase-08-audit).
- **INS-01–04, SEC-02, UX-02, T08–T10, T12, T18.** Chrome reran the local Instructor A/B workflow, focus and reflow at three viewport widths, and older Auth/Student/catalog routes. The [local backend test](../supabase/scripts/local-demo.js) independently passed. Hosted, screen-reader and Service Worker verification remain **NOT RUN**.

## Phase 08 instructor evidence

- **INS-01, INS-04, T08, T12.** [Instructor pages](../src/features/instructor/instructor-pages.tsx) serve the owned dashboard, filtered course list and per-course learners and results. The [dashboard migration](../supabase/migrations/20261130000700_instructor_enrollment_count.sql) adds the owner-scoped enrollment total.
- **INS-02, INS-03, SEC-02, SEC-03, T09–T10.** The [editor](../src/features/instructor/course-editor-page.tsx) enables updates for draft and rejected courses and sends persisted content to the existing review RPC. The [workflow tests](../src/features/instructor/instructor-flow.test.tsx) exercise form validation, ownership denial and the pending read-only transition. The editable quiz query has zero inactive retention and is removed after submission.
- **INS-01–04, UX-02, T08–T10, T12, T18.** Chrome with Supabase local verified creation, lesson ordering, quiz validation and review submission. Instructor B was denied in direct URLs and RPCs. A locally approved fixture verified owned enrollment counts and scored learner reports. [Backend integration](../supabase/scripts/local-demo.js) independently checked scoped totals, draft deletion, role restrictions and archive. See the [phase log](PROGRESS.md#2026-12-01--phase-08-instructor-portal).

## Phase 07 audit evidence

- **AUTH-01, STU-02, SEC-01, T01, T06, T18.** [Learning regressions](../src/features/lessons/learning-flow.test.tsx) cover trailing-slash login return, cancellation of a signed-media read on logout, renewal with an identical source, and keyboard focus after completion. [The player](../src/features/lessons/lesson-video.tsx) recreates the video element after renewal.
- **STU-03, SEC-02, SEC-03, T07.** Quiz retries still preserve the confirmed submission ID and payload. [Quiz mutations](../src/features/lessons/pages/quiz-page.tsx) have zero inactive retention. The local API and browser evidence is recorded in the [audit log](PROGRESS.md#2026-12-01--phase-07-audit).
- **STU-01, STU-02, STU-03, UX-02, T05–T07, T18.** Chrome reran the full Student flow, cross-Student and anonymous denials, three viewport widths and old Auth/catalog routes. [Local integration](../supabase/scripts/local-demo.js) verified an expired signed resource is denied and a renewed link works with HTTP caching bypassed. Hosted, screen-reader and Service Worker verification remain **NOT RUN**.

## Phase 07 student evidence

- **STU-01, T05.** The [enrollment hook](../src/features/courses/hooks/use-course-enrollment.ts) guards repeat clicks and invalidates account learning and course detail queries. The [Student pages](../src/features/lessons/pages/student-pages.tsx) render the enrolled library, server progress and recent results. Local integration verifies uniqueness and cross-Student isolation.
- **STU-02, SEC-02, T06.** The [lesson page](../src/features/lessons/pages/lesson-page.tsx) renders plain text, a protected HTML5 player, curriculum and explicit completion. [Signed URL validation](../src/features/lessons/signed-media.ts) restricts origin, bucket and resource type. The [local API suite](../supabase/scripts/local-demo.js) verifies completion and read permissions.
- **STU-03, SEC-03, T07.** The [quiz page](../src/features/lessons/pages/quiz-page.tsx) freezes the confirmed submission for safe retry. The backend verifies grading, replay, answer-key exclusion and result ownership. [Student workflow tests](../src/features/lessons/learning-flow.test.tsx) exercise guards, plain lesson text, completion, unanswered and empty quizzes, and the retry payload.
- **STU-01, STU-02, STU-03, T18.** Chrome ran the real Student enrollment-to-result workflow with signed video, captions, mobile drawer navigation and refresh persistence for progress and score. A second Student and an anonymous browser state verified the route and data denials. See the [phase log](PROGRESS.md#2026-12-01--phase-07-student-learning).

## Phase 06 audit evidence

- **PUB-01, UX-02, T03, T18.** [Catalog regressions](../src/features/courses/catalog-flow.test.tsx) verify Unicode-safe keyword parsing and focus after keyboard retry. Chrome rechecked server pagination, image fallback, long label reflow at three widths, filter URLs and the empty state.
- **PUB-02, STU-01, SEC-01, SEC-02, T04.** The [enrollment hook](../src/features/courses/hooks/use-course-enrollment.ts) revalidates public catalog reads after an unavailable-course response. Chrome verified the actual archive race and the existing login and enrollment path. The catalog test covers aborting an old account’s lookup, and the [local integration runner](../supabase/scripts/local-demo.js) verifies role and cross-Student denial.
- **ARC-02, QA-01, DOC-01, OPS-01.** Auth and public route regressions were rerun. The Vercel rewrite remains prepared, and hosted verification, screen-reader coverage and Service Worker behavior remain **NOT RUN**. See the [audit log](PROGRESS.md#2026-12-01--phase-06-audit).

## Phase 06 public catalog evidence

- **PUB-01, T03.** [Catalog filters](../src/features/courses/hooks/use-course-filters.ts), [UI cases](../src/features/courses/catalog-flow.test.tsx) and [local API verification](../supabase/scripts/local-demo.js) cover URL sync, search debounce, filters, sorting, stable pagination, and empty results. Chrome exercised a real two-page result set and keyboard pagination.
- **PUB-02, STU-01, SEC-02, T04.** [Published detail](../src/features/courses/pages/course-detail-page.tsx) renders course and outline metadata. Local browser and API checks covered draft denial, private lesson exclusion, login return, and persistence of a real enrollment. The complete learning workflow remains part of Phase 07.
- **UX-02, PERF-01, OPS-01, T18.** Local Chrome checked three breakpoints and the image fallback. [SPA metadata and SEO limitations](../README.md#url-trực-tiếp-và-seo) and the [Vercel rewrite](../vercel.json) are documented. Hosted metadata and deep-link smoke remain **NOT RUN**.

## Phase 05 audit evidence

- **AUTH-01, AUTH-02, SEC-01, T01, T02.** [Auth regression tests](../src/features/auth/auth-flow.test.tsx) cover same-role refresh while editing, a stale save after a server role change, recovery entry with the current account, a direct callback without Auth configuration, and keyboard focus on dashboard navigation. The [provider](../src/features/auth/auth-provider.tsx) rejects stale save results and clears scoped private cache at the access transition.
- **UX-01, UX-02, T18.** Chrome covered existing and Phase 05 routes at 375/768/1440 CSS px. The keyboard smoke verified the skip link, invalid field focus, the error association and focus after mobile menu navigation. Screen-reader verification remains **NOT RUN**.
- **SEC-02, QA-01.** The audit reran [local Auth and RLS integration](../supabase/scripts/local-demo.js) for anonymous callers, Students and Instructors with distinct accounts, and Admin. Protected profile writes and role changes stayed server-controlled. Hosted Auth and Service Worker evidence remain **NOT RUN**. See the [audit log](PROGRESS.md#2026-12-01--phase-05-audit).

## Phase 05 Auth evidence

- **AUTH-01, ARC-02, ARC-03.** [Auth service](../src/features/auth/services/auth-service.ts), [route guards](../src/features/auth/auth-guards.tsx) and [account flow tests](../src/features/auth/auth-flow.test.tsx) cover signup, sign-in, restore, logout, recognized routes for three roles, valid return destinations, and recovery callback handling. Chrome against local Supabase and Mailpit verified signup, email confirmation, password recovery, and role routes. Hosted Auth remains **NOT RUN**.
- **AUTH-02, SEC-02.** The [profile screen](../src/features/auth/pages/profile-page.tsx) edits only display name through the profile RPC. Chrome verified persistence after refresh. The [separate local API run](../supabase/scripts/local-demo.js) verified permission denials and fresh server authorization after role changes.
- **SEC-01, UX-02, QA-01, DOC-01.** The [Auth provider](../src/features/auth/auth-provider.tsx) scopes Query data to the account. RTL covers private query cancellation on logout and ignores a stale response after account switch. Vietnamese forms use associated labels and errors. See [verification and environment details](PROGRESS.md#2026-12-01--phase-05-auth-and-role-routes).

## Phase 04 audit evidence

- **INS-01, SEC-02.** The [audit migration](../supabase/migrations/20261130000600_learnhub_audit_hardening.sql) rejects malformed JSON types and server-managed fields in course patches. The [local integration](../supabase/scripts/local-demo.js) verified rejection and unchanged data. The same run rechecked ownership, role revocation, review, grading and replay.
- **SEC-01, SEC-04, STU-02.** Local signed access passed and the unsigned public media URL was denied. The production bundle excluded preview fixtures, and the Chrome smoke produced no app Cache Storage entries. Authenticated cache invalidation, Service Worker behavior and media expiry remain **NOT RUN**.
- **ARC-03, UX-02, QA-01, QA-02, DOC-01.** Typed catalog, profile and learning calls passed against local PostgREST. Chrome covered the existing routes plus 375/768/1440 px and the keyboard skip link. See the [audit log](PROGRESS.md) for commands, SQL warnings and the exact scope.

## Phase 04 backend evidence

- **ARC-03, SEC-01.** [Generated public types](../src/types/database.types.ts), [typed client](../src/services/supabase-client.ts) and [RPC boundary](../src/services/rpc-result.ts). [Axios lab tests](../labs/axios-rest/client.test.ts) cover token attachment, removal of stale authorization, rejection of other origins and 401/403 handling without replay.
- **AUTH-01, SEC-02.** The [versioned SQL](../supabase/migrations) provisions Student profiles from actual Auth accounts, regardless of supplied role metadata. [Local API integration](../supabase/scripts/local-demo.js) checks anon, two Students, two Instructors, Admin, direct mutation denial, same-session entitlement revocation and Storage signing isolation. Browser auth is planned.
- **PUB-01, PUB-02, STU-01, STU-02, STU-03, SEC-03.** Local PostgREST integration confirms published-only projection, enrollment and completion replay, course isolation, answer-key projection, invalid quiz payload rejection, atomic grading, and concurrent submission replay. Product UI verification remains planned.
- **INS-01–04, ADM-01–04.** The local scenario checks owner-only edits and reports, retry-safe review rounds, Admin-only moderation and user changes, history-preserving archive, category FK protection, and dashboard reads. [API contract](API_CONTRACT.md) records endpoint shapes and [progress](PROGRESS.md) records the test outcomes.

## Phase 03 audit evidence

- **UX-01, UX-02, QA-01.** Chrome rechecked all six Phase 02 routes and the dev UI kit at 375/768/1440 CSS px. [Catalog regression](../src/features/dev-ui/course-browser.test.tsx) covers focus at the pagination boundary and [UI kit regression](../src/features/dev-ui/ui-kit-page.test.tsx) covers focus after retry and reset. Chrome also verified focus when switching from an open mobile drawer to desktop.
- **SEC-01, SEC-02, SEC-04.** The production artifact excluded the dev route, fixture and atlas. Preview role selection created no local/session storage or Cache Storage entries in the clean Chrome profile. Auth, server authorization, private-data caching, and Service Worker checks remain **NOT RUN**.
- **QA-02, DOC-01.** All five npm checks passed and 24 tests passed. See the [audit log](PROGRESS.md) for the command results and verification limits.

## Phase 03 design system evidence

- **UX-01, UX-02.** The [UI inventory](UI_SPEC.md) links implemented tokens, layout and reusable controls. The dev-only [UI kit](../src/features/dev-ui/ui-kit-page.tsx) was verified in Chrome at 375/768/1440 CSS px. Chrome keyboard checks covered the mobile drawer, modal focus return, tabs and accordion. Product-wide T18 remains planned.
- **ARC-02, QA-01.** [Course browser tests](../src/features/dev-ui/course-browser.test.tsx), [dialog tests](../src/components/common/confirm-dialog.test.tsx), [course card tests](../src/features/courses/components/course-card.test.tsx) and [UI kit tests](../src/features/dev-ui/ui-kit-page.test.tsx) cover controls, labelled validation, fixture role menus, the generic table and interaction states. The mock form and catalog exercise the components before product integration.
- **SEC-01, SEC-02.** The [route flag](../vite.config.ts) excludes the demo route and assets from production. Role selection affects presentation inside the UI kit. Server authorization and RLS scenarios remain **NOT RUN**.

## Phase 02 audit evidence

- **UX-01, UX-02, QA-01.** [Shell tests](../src/app/app.test.tsx) assert route titles, keyboard activation, focus after navigation and main landmarks in error states. Chrome checked all six shell routes at 320/375/768/1440 CSS px and the missing-config screen at 320 CSS px. These are shell checks. T18 remains planned as a product-wide audit.
- **SEC-01.** The production preview and built-entry checks verified that missing and invalid settings produce a visible error and that synthetic configuration values stay out of the entry chunk. Auth, authorization and private cache checks remain **NOT RUN**.
- **ARC-01, QA-02, DOC-01.** The Node engine declared in the manifest and lockfile accounts for Vitest’s supported range. All five npm checks and an isolated staged-file hook check passed. See the [audit log](PROGRESS.md).

## Phase 02 setup evidence

- **ARC-01, ARC-02.** The [Vite config](../vite.config.ts), [strict TypeScript config](../tsconfig.json), [router](../src/app/router/app-routes.tsx), and [Query provider](../src/app/providers/app-providers.tsx) are implemented. Zustand, React Hook Form and the Zod resolver are available in the [manifest](../package.json). Feature-level forms, stores and role guards remain planned.
- **SEC-01.** The [environment example](../.env.example) contains blank values. [Validation tests](../src/config/environment.test.ts) cover local, missing and invalid settings. The built entry shows the configuration error without embedding supplied settings. Auth session and account-cache tests remain planned.
- **UX-01, QA-01.** The [public layout](../src/layouts/public-layout.tsx) and [Button](../src/components/ui/button.tsx) provide the initial shell. [Smoke tests](../src/app/app.test.tsx) verify its route, navigation, error and configuration states. Product scenarios T01–T19 remain **NOT RUN**.
- **QA-02, DOC-01.** Lint, format check, typecheck, tests and build passed. [Husky](../.husky/pre-commit) and [lint-staged](../lint-staged.config.js) are configured. [Progress](PROGRESS.md) records the commands, versions, and verification limits. CI remains planned.

## Phase 01 design evidence

- [SRS and backlog](SRS.md) defines the 11 Must stories and testable acceptance scenarios, with Should and Could work listed separately.
- [Routes](ROUTES.md), [UI specification](UI_SPEC.md), [API contract](API_CONTRACT.md), and [ERD](ERD.md) give the screen, interaction, permission, and data boundaries.
- [Test plan](TEST_PLAN.md) assigns T01–T11 in order to AUTH-01, AUTH-02, PUB-01, PUB-02, STU-01, STU-02, STU-03, INS-01, INS-02, INS-03, and ADM-02. T12–T16 cover INS-04, ADM-01, ADM-03, ADM-04, and the optional archive behavior in ADM-02. T17–T19 cover end-to-end, accessibility/responsive, performance, and delivery. These scenarios are defined and **NOT RUN**.

## Phase 01 audit evidence

- **PUB-02, STU-01, ADM-02.** T04 and T05 verify published visibility and enrollment without archive support. T16 owns archived course visibility, enrollment races, and continued access for existing learners.
- **SEC-01, SEC-02, INS-03.** T01 covers a stale private response after a session switch. T10 covers the approved version of private video and captions, including rejection of overwrite and deletion by the provisioning workflow.
- **STU-03, SEC-03.** T07 covers a lost response after grading commits, replay of the same submission and answers, and rejection of a different payload under the same ID.
- **UX-02.** T18 includes reflow at 320 CSS px and checking that fixed UI does not fully obscure the focused control.
- **DOC-01, QA-01, QA-02.** Phase 01 passed the documentation checks recorded in [PROGRESS.md](PROGRESS.md). The five npm commands stopped at missing `package.json`. Runtime evidence and product tests remain **NOT RUN**.

## Product requirements

- **PUB-01 · Browse and discover courses · P06.** Home and catalog show published courses. Search, category, level, sort, and pagination share through URL state. Evidence: component and integration scenarios for filters, no results, and anon visibility.
- **PUB-02 · Read course details · P06.** Detailed metadata, curriculum outline, and an eligibility-aware CTA. Evidence: direct-link and published/draft/private-data access checks.
- **AUTH-01 · Register and sign in · P04–05.** Supabase Auth creates Students, supports sign-in, session restore, and sign-out. Evidence: form and route guard tests, real registration and account-switch checks, and a database assertion for the signup role.
- **AUTH-02 · Manage own profile · P05.** Signed-in users can edit allowed personal fields. Evidence: validation and authorized save tests, with protected fields and other accounts denied by the API.
- **STU-01 · Enroll and find enrolled courses · P07.** Only eligible Students enroll in published free courses. Evidence: enrollment UI, replay and concurrent duplicate checks, and account-scoped results.
- **STU-02 · Learn and record completion · P07.** Authorized Students can watch video or read lesson content, navigate lessons, mark completion and see progress. Evidence: player and completion flows, persistence after reload, empty denominator case, and direct access denial for outsiders.
- **STU-03 · Take quizzes and view results · P04/P07.** Single-choice questions, server-graded submissions, score and pass/fail, and attempt history. Evidence: API response field checks, known-score cases, invalid question/option checks, duplicate submission checks, and result ownership checks.
- **INS-01 · Instructor dashboard and owned courses · P08.** Scoped aggregates plus create/update/manage course operations. Evidence: Instructor A’s dashboard and editor, with Instructor B denied the same private reads and writes.
- **INS-02 · Author curriculum and quizzes · P08.** Manage sections, lesson content and order, quizzes, question text, options and answer keys. Evidence: persisted editor changes, one-correct-answer validation, ownership checks, and protected answer editing.
- **INS-03 · Submit for review · P04/P08.** Validate submission and enforce lifecycle on the server. Evidence: a valid draft enters review and invalid or unauthorized transitions are denied.
- **INS-04 · Inspect enrolled students and learning results · P08.** Limit learner visibility and results to owned courses. Evidence: seeded scoped results and cross-owner read denial.
- **ADM-01 · Manage users and role permissions · P04/P09.** Search/filter users and grant or revoke Instructor access through an Admin operation. Evidence: grant/revoke cases, blocked self-escalation, and fresh permissions for a session issued before a role change.
- **ADM-02 · Approve or reject courses · P04/P09.** Moderate pending courses with a reason on rejection. Evidence: role-sensitive approval and rejection tests, concurrent transition checks, and published catalog visibility.
- **ADM-03 · Manage categories · P09.** Create and edit categories and apply dependency rules on delete. Evidence: CRUD, duplicate-name, and referenced-category checks.
- **ADM-04 · View system statistics · P09.** Use authorized counts and Recharts for the Admin dashboard. Evidence: compare displayed totals with seeded records, check empty aggregates and deny non-Admin requests.

## Architecture, security, and delivery

- **ARC-01 · React, strict TypeScript, Vite, and feature modules · P02–08.** Evidence: app structure, scripts, typed services, validation, feature hooks, and documented import boundaries.
- **ARC-02 · Router, Query, Zustand, React Hook Form, and Zod · P02/P05–09.** Evidence: nested routes and guards, scoped query keys/mutations, UI store, and validated form interaction tests.
- **ARC-03 · Supabase Auth, PostgreSQL, and Axios · P04–05.** Evidence: SDK setup, versioned migrations, generated database types when available, and isolated REST lab tests for the Axios instance and interceptor.
- **SEC-01 · Secrets and sessions · P02/P05/P11.** Evidence: env example with placeholders, ignored local env, browser configuration review, session-safe cache cleanup, and artifact/log checks for privileged credentials.
- **SEC-02 · RLS and server-side authorization · P04–09.** Evidence: migrations with grants and policies plus local anon, Student A/B, Instructor A/B and Admin tests for allowed and denied reads, writes, and RPC calls. Compare catalog projection with private lesson access. Check private video authorization and expiry.
- **SEC-03 · Server-only grading and answer-key isolation · P04/P07/P08.** Evidence: unexposed key storage, pre-submit payload assertions, invalid references rejected, blocked score writes, owner-scoped editing, and safe retry behavior.
- **SEC-04 · Private data excluded from Service Worker caches · P11.** Evidence: static allowlist and browser cache inspection after auth, protected media and quiz activity, offline, and account switching.
- **UX-01 · Tailwind CSS, shadcn/ui, Lucide, and Vietnamese UX · P03/P06–10.** Evidence: Indigo `#4F46E5` tokens, responsive layouts tested at 375/768/1440 px, reusable components, loading skeletons, empty/error views, toast and confirmations. Source identifiers are English.
- **UX-02 · Accessibility · P03/P10.** Evidence: form labels and error associations, keyboard navigation, focus order/restoration, reduced motion, chart summaries, and contrast checks on key screens.
- **QA-01 · Vitest, RTL, and backend verification · P02/P04–10/P12.** Evidence: unit and component tests, local integration output, the full author-to-result flow, and actual check results with environment details.
- **QA-02 · ESLint, Prettier, Husky, lint-staged, and CI · P02/P11.** Evidence: npm scripts, pre-commit setup, lockfile install and GitHub Actions quality checks. Record actual workflow results when available.
- **PERF-01 · Web performance and public SEO · P06/P10.** Evidence: title/description metadata, route splitting, profiling and comparable before/after measurements, bundle sizes, and explicit metric limitations.
- **OPS-01 · Docker, Vercel, and PWA · P11.** Evidence: container build/run, SPA deep-link refresh, manifest and Service Worker lifecycle, offline shell, hosting config and rollback runbook. Record live smoke evidence only after an authorized deployment.
- **DOC-01 · Phase discipline and handoff · P01–12.** Evidence: requirements and design docs, phase verification logs, technical decisions, final user and reviewer documentation, and real test/performance reports.

## Internship learning coverage

These themes are mapped from the repository prompt material. Record study, lab, and product evidence separately and report quiz scores only when supplied or measured. The referenced internship PDF was not present in the workspace.

- **LRN-01 · Week 1 fundamentals.** JSX, components, props, state, events, conditions, keys and lists through catalog and reusable UI. TypeScript basics, generics and utility types through forms, DTOs and data tables. StrictMode, fragments and portals through app composition and dialogs. Compare CSS Modules/Tailwind and shadcn/ui/Ant Design/MUI in study notes.
- **LRN-02 · Week 2 hooks, routing, and APIs.** Local state, effects and cleanup, refs, context, custom hooks, reducers, nested routes and params through app code and targeted labs. Study compound components and compare Render Props and HOCs through isolated examples. Use labs for layout effects, imperative handles and ref API differences where the product has no use for them. Cover Axios/Fetch, interceptors, React Hook Form, and Zod/Yup comparisons.
- **LRN-03 · Week 3 state, verification, and delivery.** Trace Query cache and invalidation, Supabase sessions, route guards and RLS, feature organization, and client state. Compare Context/Zustand/Redux Toolkit/Jotai, Vitest/Jest, Vite/Next.js SSR/SSG and Vercel/Netlify. Link profiling, memoization decisions, lazy routes, Suspense and error boundaries, CI, env, code formatting, hooks, Docker, PWA, SEO, and Web Vitals to actual evidence. When requested, add study notes, quizzes targeting at least 80%, and the Week 3 mind map.
