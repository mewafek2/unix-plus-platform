# First release 2026-12-15
PR #26 merged 9756a92 after CI 49530895376 passed. Editor confirms Published at https://unix-horizon-platform.lovable.app. Earlier build warning persisted in history.
ID | Module | Role | Scenario | Expected | Actual | Status | Severity | Evidence | Required fix | Commit | Retest
---|---|---|---|---|---|---|---|---|---|---|---
R1 | Deployment | Guest | Visit home | New title | Learning Space | Passed | Critical | Public browser | None | 60b8288 | Passed
R2 | Auth | Guest | Login, signup, recovery | Forms render | All 3 rendered | Passed | High | Production, no submission | None | 60b8288 | Passed
R3 | Education | Student view | Recording and course shortcuts | Empty guidance | Both visible | Fixed | High | Preview only | Dedicated video list | 60b8288 | Passed empty only
R4 | Education | Separate trainee | Login, play, complete | Assigned data only | Zero programs, lessons, enrollments and resources | Blocked | Critical | Supabase counts | Supply cohort and isolated identity | - | Pending
R5 | Finance | Owner | Partial course refund | Retain until full refund | Live function revokes access | Blocked | High | Live test rejected by automatic review | Validate qa/course-refund-policy in isolation | 53b2261 | Pending
