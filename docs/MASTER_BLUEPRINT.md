# UNIX PLUS — Phase 1 scope index

Approved scope, not yet implemented. Reconcile detailed historical acceptance criteria before implementing each module.

## Student platform
Top navigation: Home, Events, Courses, Search, Notifications, Messages, Bookmarks, Profile.
Sidebar: Welcome, What's New, Live Workshops, Resources, YouTube Videos, Pro Access, Workshop Recordings, Pro Community, Office Hours, AI Starter, My Courses, My Projects, Certifications, YouTube Channel, Support.
Community and Office Hours must be built but inactive at launch. AI support, AI assessment and AI sales integrations remain inactive. In-app and email notifications only at launch; WhatsApp and web push deferred.

## Administration
Executive management: overview, analytics, reports and KPIs.
Learning: Courses & Diplomas, Groups & Instructors, Workshops & Events, Recordings & Resources, Projects & Assessments, Certificates.
Sales: CRM & Leads, Orders & Payments, Memberships, Pricing & Discounts.
Marketing Campaigns, Financial Reports and detailed People & Operations and Platform Management pages are deferred; necessary operational controls remain in scope.
System Health & Maintenance concept approved: monitoring, errors, AI-assisted maintenance with human approval, backups, recovery, versioning, tests, emergency controls, documentation, usage and maintenance history.

## Invariants
- Shared versioned course content; independent groups, schedules, teachers, students, recordings, assessments and financials.
- Independent enrollment, purchase and membership grants; expiry of one grant cannot revoke another valid grant. Preserve progress and earned certificates.
- One shared event, pricing, commerce, entitlement, notification, search, messaging, asset, assessment and certificate infrastructure.
- Server-enforced permissions and feature gates; hidden navigation alone is insufficient.
- Confirmed orders retain price snapshots; verified payments grant access idempotently; refunds and adjustments audited.
- Certificate verification persists after expiry; external official authentication is not automatic.
- Google Drive video hosting is a pilot only; private playback and tracking require verification. Public YouTube for free content.
- ERPNext integration, gateway, final prices, commissions, hosting and costs require separate decisions.
- No production deployment, real customer data, paid services or Lovable prompts without approval.

## Implementation sequence
Foundation and synchronization test; detailed requirements; architecture and data model; authorization; shared engines; student platform; learning administration; sales; executive analytics; maintenance; integration and security tests; approved release.
