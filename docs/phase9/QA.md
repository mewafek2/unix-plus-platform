# UNIX PLUS · Phase 9 release review
15 December 2026 · **Not Ready for Launch** · Draft PR #26

## Dashboard
**41/46 executed checks passed or passed retest (89.1%).** 56 registered checks. This is a sample, not a percentage of product readiness. Blocked, deferred and untested checks excluded from the denominator. Prior failures remain open until retested on the target version.

Area | Passed | Fixed and passed | Failed | Blocked | Not tested | Deferred
---|---:|---:|---:|---:|---:|---:
Security|3|0|1|1|2|0
Roles|7|0|0|0|0|0
Integration|4|0|0|0|0|0
Finance|12|0|0|1|1|0
UX|10|0|2|0|0|0
Performance|1|1|1|0|1|0
Build|3|0|1|0|0|0
Maintenance|0|0|0|2|0|0
Acceptance|0|0|0|1|0|1
Total|40|1|5|5|4|1

## QA and release
Baseline f1a33d6 from PR #25. [CI on 68ab343](https://github.com/mewafek2/unix-plus-platform/actions/runs/49528464764) completed install, type checking, unit tests and production build. Lovable received the earlier GitHub updates but flagged #25 as unsuccessful. Its Details panel showed no changes. Root cause unresolved. Browser observations cover existing live and static previews only. Branch is unmerged. Require a fresh matching preview, independent test mailboxes and all eight end-to-end journeys before pilot approval. No public deployment. No WhatsApp or ERPNext validation.

## Security
All public tables had row security enabled. SQL role fixtures tested the manager and finance helper decisions and notification reads. Owner and admin saw all seven seeded alerts, a scope requiring business review. Five non-manager roles read only their own fixture. No blanket assurance of column, storage, route or session isolation. Both public certificate warnings concern the same restricted lookup with empty search path, exact code comparison and revoked rows excluded. Preserve public verification. Leaked-password protection remains disabled.

## Financial validation
Synthetic fixtures only. SQL transactions ended in rollback. Independent arithmetic and observed amounts appear below. Finance exercise repeated with identical results. Database trigger checks used privileged fixture setup, so cashier and approver screens remain unverified. A partial refund removed course access. Confirm whether that is intended before rollout. A rejected payment returned null for the net aggregate. Check zero presentation in reports. Commission calculation covers the stored basis only. Renewal covers consecutive periods, not actual expiry. Test concurrent approvals, refunds and independent product rights in staging.

## UX and performance
Resources measurements compare client width with scroll width in CSS pixels. Screenshot capture timed out. Visual overlap, keyboard navigation and screen-reader behavior remain open. Route changes reuse events and resources. A dedicated recording classification and verified channel URL remain outstanding. Admin search now targets management sections. The branch defers management modules and avoids lesson fetches outside search and bookmarks in StudentWorkspace. No speed gain quantified. FK advisor findings fell from 29 to zero. 29 unused-index findings on recheck are retained. No health findings.

## Maintenance
Only the index migration was applied. The maintenance prototype is rollback-only and excluded from deployment. Automatic approval review rejected the live transaction because it would introduce access policies and triggers controlling orders and payment verification. Validate on a disposable database first. The proposed client disables controls without the log service. It covers manual diagnostic results only. Automatic runtime error capture, CI ingestion, backup monitoring, costs, AI review and continuous monitoring remain open. No paid integration enabled.

## Register
Evidence files are under tests/qa9. Review returned rows against the expected column. SQL exercises are separate from the CI unit suite. The learning exercise switches the fixture student to admin for feedback, so instructor grading remains unverified. Additional unexecuted scope includes branch management, attendance, version publishing, question banks, rubrics, resource uploads, detailed analytics and complete form validation.

Test ID|Module|User role|Scenario|Expected|Actual|Status|Severity|Evidence|Required fix|Fix commit|Retest
---|---|---|---|---|---|---|---|---|---|---|---
P9-01|Security|DB|All public tables protected|RLS enabled|36 of 36|Passed|—|pg_tables|—|—|—
P9-02|Security|Guest|Unknown certificate|Zero rows|0 and Arabic not found|Passed|—|anon SQL + preview|—|—|—
P9-03|Security|Guest|Valid certificate|One result with title and date only|1, two declared output fields|Passed|—|integration.sql + function signature|—|—|—
P9-04|Security|Auth|Leaked password protection|Enabled|Disabled|Failed|High|Security advisor|Enable after plan check|—|—
P9-05|Security|DB|Public RPC review|Document privilege review|2 warnings for intentional public verification|Blocked|High|Security advisor|Review privileged function without removing lookup|—|—
P9-06|Roles|Owner|Global management and finance|Both true|Both true, 7 fixture alerts|Passed|—|integration.sql|—|—|—
P9-07|Roles|Admin|Global management and finance|Both true|Both true, 7 fixture alerts|Passed|—|integration.sql|—|—|—
P9-08|Roles|Instructor|Manager and finance flags off, own alert|false false 1|false false 1|Passed|—|integration.sql|—|—|—
P9-09|Roles|Sales|Manager and finance flags off, own alert|false false 1|false false 1|Passed|—|integration.sql|—|—|—
P9-10|Roles|Finance|Finance only, own alert|false true 1|false true 1|Passed|—|integration.sql|—|—|—
P9-11|Roles|Student|Own notification only|1 of 7|1 own, management and finance false|Passed|—|integration.sql|—|—|—
P9-12|Roles|Pro|Own notification only|1 of 7|1 own, management and finance false|Passed|—|integration.sql|—|—|—
P9-13|Integration|Guest|Published program|Visible|1 fixture visible|Passed|—|integration.sql|—|—|—
P9-14|Integration|Student|Group enrollment|Lesson visible|1 lesson|Passed|—|integration.sql|—|—|—
P9-15|Integration|Student|Complete lesson|Persist timestamp|1 completed row|Passed|—|integration.sql|—|—|—
P9-16|Integration|Admin|Feedback on submitted project|Feedback saved|1 matching row after role switch|Passed|—|integration.sql|—|—|—
P9-17|Finance|DB|1200 less 15%|1020|1020|Passed|—|finance.sql|—|—|—
P9-18|Finance|DB|Verify 400|0 grants|0|Passed|—|finance.sql|—|—|—
P9-19|Finance|DB|Repeated reference|Rejected|Unique violation|Passed|—|finance.sql|—|—|—
P9-20|Finance|DB|Verify additional 621|Rejected|Overpayment|Passed|—|finance.sql|—|—|—
P9-21|Finance|DB|Verify additional 620|1 grant|1|Passed|—|finance.sql|—|—|—
P9-22|Finance|DB|Refund 120|900 net|900|Passed|—|finance.sql|—|—|—
P9-23|Finance|Owner|Partial refund entitlement|Policy decision required|0 active grants|Blocked|High|finance.sql|Approve revocation rule|—|—
P9-24|Finance|DB|Refund remaining 900|Zero net|0|Passed|—|finance.sql|—|—|—
P9-25|Finance|DB|Two 30 day purchases|60 days, 1 active|60 days, 1 active|Passed|—|integration.sql|—|—|—
P9-26|Finance|DB|Opportunity won|1 won|1 won|Passed|—|sales.sql|—|—|—
P9-27|Finance|DB|Two installments|510 + 510 = 1020|1020|Passed|—|sales.sql|—|—|—
P9-28|Finance|DB|Rejected payment|No grant|0 grants, no net amount|Passed|—|sales.sql|—|—|—
P9-29|Finance|DB|Commission basis|1200 × 5% = 60|60 calculated from stored fields|Passed|—|sales.sql|—|—|—
P9-30|UX|Guest|Open login|Email and password|Both visible|Passed|—|Static preview|—|—|—
P9-31|UX|Guest|Open recovery|Email only|Email only|Passed|—|Static preview|—|—|—
P9-32|UX|Guest|Open signup|Email and password|Both visible|Passed|—|Static preview|—|—|—
P9-33|UX|Student view|My courses|Group and lesson state|Groups, programs, 0 lessons|Passed|—|Live preview|—|—|—
P9-34|UX|Student view|Support|Subject and message|Both and send visible|Passed|—|Live preview|—|—|—
P9-35|UX|Student view|Certificates|Empty state|Filter and no records|Passed|—|Live preview|—|—|—
P9-36|UX|Student view|Live workshops|Event list or empty state|Heading and back only|Failed|High|Live preview|Connect events|43a3f5f|Await preview
P9-37|UX|Student view|Recordings|Recording list or empty state|Heading and back only|Failed|High|Live preview|Shared resources pending recording metadata|43a3f5f|Await preview
P9-38|UX|Student view|Language direction|LTR English and RTL Arabic|Both measured|Passed|—|Resources main|—|—|—
P9-39|UX|Student view|Desktop content|No horizontal overflow|1022 client and scroll|Passed|—|Resources main|—|—|—
P9-40|UX|Student view|Tablet content|No horizontal overflow|563 client and scroll in 819 frame|Passed|—|Resources main|—|—|—
P9-41|UX|Student view|Mobile content|No horizontal overflow|393 client and scroll in 393 frame|Passed|—|Resources main|—|—|—
P9-42|Performance|DB|FK coverage|0 missing|29 missing then 0|Fixed|Medium|Advisor + pg_index|Add indexes|ebcb23d|Passed
P9-43|Performance|DB|Overlapping policies|0 overlaps|20 findings|Failed|Medium|Advisor|Review equivalence before consolidation|—|—
P9-44|Performance|DB|Health|0 findings|0 findings|Passed|—|Advisor|—|—|—
P9-45|Build|CI|TypeScript|Successful|Success|Passed|—|49528464764|—|—|—
P9-46|Build|CI|Unit suite|Successful|Success|Passed|—|49528464764|—|—|—
P9-47|Build|CI|Production build|Successful|Success|Passed|—|49528464764|—|—|—
P9-48|Build|Editor|Current preview|Latest build|PR 25 unsuccessful, preview out of date|Failed|Critical|Lovable history|Restore successful preview|—|—
P9-49|Maintenance|Admin|Persistent history and emergency controls|Audit and pause resume|Live test rejected|Blocked|High|isolated-maintenance.sql|Disposable DB and approval|50b3112|Pending
P9-50|Maintenance|Admin|AI recommendations, backup and usage monitors|Verified provider data|Provider integration unverified|Blocked|High|SystemMaintenance|Configure provider access|—|—
P9-51|Acceptance|All|Full browser journeys|Authorised test identities|Only SQL personas available|Blocked|Critical|Preview|Isolated preview accounts|—|—
P9-52|Security|Auth|Full login recovery refresh logout|Complete lifecycle|Forms only|Not Tested|High|Preview|Test mailbox|—|—
P9-53|Security|Student|Private media expiry and renewal|Valid then expired|No media fixture|Not Tested|High|Preview|Isolated files|—|—
P9-54|Finance|Finance|Settlement and payout|Ledger reconciliation|Basis only|Not Tested|High|sales.sql|Validate settlement workflow|—|—
P9-55|Performance|All|Scaled data latency|Measured timings|No representative dataset|Not Tested|Medium|Preview|Isolated load run|—|—
P9-56|Acceptance|Owner|Launch sign off|Explicit approval|Pending|Deferred|Critical|Owner|Owner decision|—|—
