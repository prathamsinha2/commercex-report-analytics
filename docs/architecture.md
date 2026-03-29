# CommerceX Analytics Portal — Architecture & Implementation Plan

## Constraints

1. **All data arrives via Gmail** — Increff reports, internal files, marketplace exports — all emailed as ZIP/CSV attachments
2. **No automated jobs** — everything triggered manually from UI
3. **Invite-only** — Clerk auth, admin invites users
4. **11 reports, 5 brands, wipe & replace strategy**

---

## Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| **Framework** | Next.js 15 (App Router) | Full-stack, server components, API routes, Vercel-native |
| **Auth** | Clerk | Invite-only RBAC out of the box, middleware protection |
| **UI** | Tailwind CSS + shadcn/ui | Production-quality components (tables, dialogs, charts, tabs) |
| **Charts** | Recharts | Lightweight, composable, works with shadcn |
| **Database** | NeonDB (serverless Postgres) | Serverless, scales to zero, branching for dev |
| **ORM** | Drizzle | Type-safe, SQL-like, great migrations, works with Neon |
| **Email** | Gmail API (server-side) | OAuth2, search, attachment download |
| **CSV/ZIP** | PapaParse + JSZip | Parse CSVs + extract ZIPs — all in JS, no Python needed |
| **Deploy** | Vercel | Zero-config Next.js hosting, edge functions |

---

## Data Flow

```
Gmail Inbox
  │
  │  User clicks "Sync Emails" in UI
  ▼
┌─────────────────────────────┐
│  Next.js Server Action      │
│  1. Gmail API search        │
│  2. List matching emails    │
│  3. Show in UI with status  │
└──────────────┬──────────────┘
               │  User selects emails → clicks "Import"
               ▼
┌─────────────────────────────┐
│  Next.js Server Action      │
│  1. Download ZIP attachment  │
│  2. Extract CSV (JSZip)     │
│  3. Parse CSV (PapaParse)   │
│  4. Classify by filename    │
│  5. Wipe & replace table    │
│  6. Mark email processed    │
└──────────────┬──────────────┘
               │
               ▼
┌─────────────────────────────┐
│  NeonDB (PostgreSQL)        │
│  Raw tables → Report views  │
└─────────────────────────────┘
```

Users see the emails first, select which ones to import, then trigger import. Not a blind "run pipeline" button. This gives visibility and control.

---

## System Architecture

```
┌──────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js 15)                  │
│                  Clerk Auth (invite-only)                 │
├──────────┬───────────┬──────────┬────────────────────────┤
│ Dashboard│  Reports  │  Import  │      Settings          │
│   Home   │  (1-11)   │   UI     │   (Admin: Users)       │
└────┬─────┴─────┬─────┴────┬─────┴──────────┬─────────────┘
     │           │          │                │
     └───────────┴──────────┴────────────────┘
                         │ Server Actions / API Routes
                         ▼
┌──────────────────────────────────────────────────────────┐
│                  BACKEND (Next.js API)                    │
├──────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────────┐ │
│  │ Gmail       │  │ Upload       │  │ Report Engine   │ │
│  │ Pipeline    │  │ Processor    │  │ (SQL views +    │ │
│  │ (Increff)   │  │ (CSV upload) │  │  Drizzle)       │ │
│  └──────┬──────┘  └──────┬───────┘  └────────┬────────┘ │
│         │               │                    │          │
│         ▼               ▼                    ▼          │
│  ┌──────────────────────────────────────────────────┐   │
│  │              NeonDB (PostgreSQL)                  │   │
│  ├──────────────────────────────────────────────────┤   │
│  │ RAW TABLES          │ REPORT VIEWS               │   │
│  │ ─────────           │ ────────────               │   │
│  │ raw_b2c_outward     │ rpt_bcbr                   │   │
│  │ raw_return_order    │ rpt_sales_mis              │   │
│  │ raw_channel_inv     │ rpt_sales_returns          │   │
│  │ raw_order_status    │ rpt_returns_type_city      │   │
│  │ raw_vms_inventory   │ rpt_state_returns          │   │
│  │ raw_category_master │ rpt_return_reasons         │   │
│  │ raw_discount_price  │ rpt_net_sales              │   │
│  │ raw_buy_plans       │ rpt_catalog_status         │   │
│  │ raw_mkt_catalog     │ rpt_discount_pricing       │   │
│  │                     │ rpt_buy_plans              │   │
│  │ SYSTEM TABLES       │ rpt_velocity_matrix        │   │
│  │ ─────────────       │                            │   │
│  │ processed_emails    │                            │   │
│  │ import_log          │                            │   │
│  └──────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────┘
```

---

## Report Inventory

### Reports

| # | Report | Input Files | Date Range | Frequency | Complexity |
|---|--------|------------|------------|-----------|------------|
| 1 | **BCBR** | Channel Inventory Exposure (CIMS) + Order Status Detail (OMS) | - / 1 day | Daily | Low |
| 2 | **Sales MIS + Brand Overview** | B2C Outward SKU Wise + Return Order + Category Master | MTD | Weekly | Low |
| 3 | **Sales/Returns** | B2C Outward SKU Wise + Return Order + Category Master | 7 Days | Weekly | Medium |
| 4 | **Returns Type/City** | Return Order | MTD | Monthly | Low |
| 5 | **State-wise Return Summary** | Return Order | MTD | Monthly | Low |
| 6 | **Return Reasons** | Return Order | MTD | Monthly | Low |
| 7 | **Net Sales Summary** | B2C Outward SKU Wise + Return Order | MTD + YTD | Weekly | Low |
| 8 | **Catalog Status** | VMS Vendor Inventory + marketplace data | - | Weekly | Low |
| 9 | **Discount/Pricing Files** | Internal format + marketplace data | - | Irregular | High |
| 10 | **Buy Plans** | Internal format + Category Master | - | Irregular | High |
| 11 | **Velocity Matrix** | B2C Outward SKU Wise + Return Order | 3 Months | Weekly | Low |

### Unique Input Files (All via Email)

| # | File | Source | Used By Reports |
|---|------|--------|----------------|
| 1 | B2C Outward SKU Wise Report - OMS | Increff | 2, 3, 7, 11 |
| 2 | Return Order Report - OMS | Increff | 2, 3, 4, 5, 6, 7, 11 |
| 3 | Channel Inventory Exposure Summary - CIMS | Increff | 1 |
| 4 | Order Status Report Detail - OMS | Increff | 1 |
| 5 | VMS: Vendor Inventory Available for Sales | Increff | 8 |
| 6 | Category Master | Internal | 2, 3, 10 |
| 7 | Internal Format (Discount/Pricing) | Internal | 9 |
| 8 | Internal Format (Buy Plans) | Internal | 10 |
| 9 | Marketplace Catalog/Pricing exports | Marketplaces | 8, 9 |

### Brands
GAP, Reliance Trends, John Players, Lee Cooper, Performax

---

## Database Schema

### Raw Tables (9 — one per input file type)

```
raw_b2c_outward          ← B2C Outward SKU Wise Report (OMS)
raw_return_order         ← Return Order Report (OMS)
raw_channel_inventory    ← Channel Inventory Exposure Summary (CIMS)
raw_order_status         ← Order Status Report Detail (OMS)
raw_vms_vendor_inventory ← VMS Vendor Inventory (OMS)
raw_category_master      ← Internal category mapping
raw_discount_pricing     ← Internal discount/pricing files
raw_buy_plans            ← Internal buy plans
raw_marketplace_catalog  ← Marketplace exports (Myntra, FK, Amazon, etc.)
```

Each raw table:
- Columns match CSV headers exactly (TEXT type — cast in report queries)
- Additional metadata columns: `_brand`, `_marketplace`, `_imported_at`, `_source_email_id`

### System Tables

```
processed_emails         ← Dedup: email ID, subject, imported_at, file_type
import_log               ← Every import action: who, when, what, rows affected
```

### Report Views (SQL views over raw tables)

Each report is a **SQL view**. Benefits:
- Always up-to-date after any import
- No separate "compute" step
- Drizzle can query views like tables
- Easy to iterate on report logic

---

## Frontend Pages & Navigation

```
/                              → Dashboard (KPIs + recent imports + quick links)
/import                        → Email sync + manual upload
/import/emails                 → Gmail email list → select → import
/import/upload                 → Manual CSV upload with type/brand/marketplace selector
/import/history                → Log of all imports
/reports                       → Report index (11 cards)
/reports/bcbr                  → BCBR
/reports/sales-mis             → Sales MIS + Brand Overview
/reports/sales-returns         → Sales/Returns (7-day)
/reports/returns-type-city     → Returns by Type/City
/reports/state-returns         → State-wise Return Summary
/reports/return-reasons        → Return Reasons
/reports/net-sales             → Net Sales Summary
/reports/catalog-status        → Catalog Status
/reports/discount-pricing      → Discount/Pricing
/reports/buy-plans             → Buy Plans
/reports/velocity-matrix       → Velocity Matrix
/settings                      → Admin: invite users, manage roles
```

### Shared Report Layout

Every report page follows the same structure:

```
┌──────────────────────────────────────────────────────┐
│ [Brand ▾] [Date Range ▾] [Category ▾] [Channel ▾]   │  ← Filter bar
├──────────────────────────────────────────────────────┤
│ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐                 │
│ │ KPI  │ │ KPI  │ │ KPI  │ │ KPI  │                 │  ← Summary cards
│ └──────┘ └──────┘ └──────┘ └──────┘                 │
├──────────────────────────────────────────────────────┤
│                                                      │
│  [Chart area — bar/line/pie depending on report]     │  ← Visualization
│                                                      │
├──────────────────────────────────────────────────────┤
│  Sortable | Searchable | Data Table      [Export ↓]  │  ← Detail table
│  ─────────────────────────────────────────────────   │
│  col1  │ col2  │ col3  │ col4  │ col5  │ ...        │
└──────────────────────────────────────────────────────┘
```

### Import Page — Email Sync Flow

```
┌──────────────────────────────────────────────────────┐
│  [Sync Emails]  [Upload CSV]  [Import History]       │  ← Tabs
├──────────────────────────────────────────────────────┤
│                                                      │
│  ☐  B2C Outward SKU Wise Report - OMS                │
│     From: prarthana.vasanth@piqit.in                 │
│     Date: Mar 20, 2026  │  1 attachment  │  ● New    │
│                                                      │
│  ☐  Return Order Report - OMS                        │
│     From: prarthana.vasanth@piqit.in                 │
│     Date: Mar 20, 2026  │  1 attachment  │  ● New    │
│                                                      │
│  ☑  B2C Outward SKU Wise Report - OMS                │
│     From: prarthana.vasanth@piqit.in                 │
│     Date: Mar 13, 2026  │  1 attachment  │ ✓ Imported│
│                                                      │
│  [Import Selected (2)]                               │
└──────────────────────────────────────────────────────┘
```

---

## Implementation Plan

### Phase 0 — MVP Pipeline (Python/FastAPI) `DONE`

- [x] Flask → FastAPI backend with Gmail OAuth
- [x] Gmail pipeline: find Increff emails → download ZIP → extract CSV → store in PostgreSQL
- [x] B2C Outward SKU Wise + Return Order Report ingestion
- [x] Dedup via processed_emails table
- [x] React + Tailwind frontend (Vite) with dashboard, pipeline trigger, data preview
- [x] NaN/JSON serialization fix
- [x] Separate frontend/backend structure

### Phase 1 — Foundation (Week 1) `DONE`

- [x] Scaffold Next.js 15 + Tailwind + shadcn/ui
- [x] Clerk integration (invite-only, protect all routes via middleware)
- [x] PostgreSQL + Drizzle setup (schema, config, db:studio/push/generate/migrate scripts)
- [x] Layout: sidebar nav with all 11 reports, auth wrapper, shared report shell
- [x] Port Gmail OAuth to Next.js server-side (done in Phase 2)

### Phase 2 — Import System (Week 2) `DONE`

- [x] Gmail OAuth flow ported to Next.js (API routes + tokens stored in DB)
- [x] Email sync page: list Gmail emails, show status (new/imported), select & import
- [x] Import flow: download ZIP/CSV → parse with PapaParse/JSZip → classify → wipe & replace into JSONB tables
- [x] Manual CSV upload page: file type selector, brand/marketplace dropdowns, drag-drop
- [x] Import history log (import_log table + history tab with table row counts)
- [x] Dedup (processed_emails table, emails shown as "Imported" after processing)
- [x] Email matching for all 9 file types (B2C Outward, Return Order, Channel Inventory, Order Status, VMS Vendor Inventory, Category Master, Discount/Pricing, Buy Plans, Marketplace Catalog)

### Phase 3 — Returns Reports (Week 2-3) `DONE`

Reports 4, 5, 6 — single input file (Return Order only):

- [x] SQL queries over raw_return_order JSONB (src/lib/reports/queries.ts)
- [x] Shared components: ReportFilters, ReportTable (sortable, searchable, paginated), ReportKPI
- [x] Report 4: Returns Type/City — bar chart by city, table with type×city breakdown
- [x] Report 5: State-wise Returns — horizontal bar chart by state, table with % of total
- [x] Report 6: Return Reasons — pie chart by reason, bar chart by QC reason, detail table
- [x] All reports: brand/date/channel filters, CSV export, KPI cards
- [x] Recharts integration for all visualizations

### Phase 4 — Sales Reports (Week 3) `DONE`

Reports 2, 3, 7, 11 — B2C Outward + Returns:

- [x] B2C Outward query layer (buildB2cWhere, getSalesMIS, getSalesReturnsTrend, getNetSalesSummary, getVelocityMatrix, getSalesTotals)
- [x] Report 2: Sales MIS — bar chart by category, table with brand/category/orders/units/sales/discount
- [x] Report 3: Sales/Returns — dual-axis line chart (sales vs returns by date), daily trend table
- [x] Report 7: Net Sales — bar chart by channel, table with gross/return/net per channel
- [x] Report 11: Velocity Matrix — top 200 SKUs by units sold, fast/medium/slow/dead classification
- [x] All reports: brand/date/channel filters, CSV export, KPI cards
- [ ] Category Master upload support (deferred — not blocking reports)

### Phase 5 — BCBR + Catalog (Week 4)

- [ ] Report 1 (BCBR) — needs Channel Inventory + Order Status Detail
- [ ] Report 8 (Catalog Status) — needs VMS + marketplace catalog uploads

### Phase 6 — Complex Reports + Polish (Week 4-5)

- [ ] Report 9 (Discount/Pricing) — multi-source, high complexity
- [ ] Report 10 (Buy Plans) — internal format
- [ ] Admin settings page (invite users, manage roles)
- [ ] Polish: loading states, error handling, mobile responsive
- [ ] Deploy to Vercel
