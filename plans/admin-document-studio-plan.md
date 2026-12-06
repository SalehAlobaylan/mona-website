# Implementation Plan: `/admin` Legal Document Studio & Leads Hub

**Project**: `mona-website` — مكتب المحامية منى عبدالرحمن العلي للمحاماة والاستشارات القانونية  
**Target User**: Practicing Saudi lawyer (non-technical, mobile-heavy, WhatsApp-first daily workflow — see `AGENT.md`)  
**Stack**: Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · ShadCN / Base UI (`@base-ui/react`) · Neon Postgres + Prisma ORM · Zod

---

## 1. Strategic Objective & Product Principles

Instead of a conventional CMS dashboard that requires daily upkeep, `/admin` is designed as a **WhatsApp-ready Legal Document Studio (أدوات المكتب الرقمية)** that saves time on tasks the lawyer already performs every week:

1. **60-Second Branded PDFs on Mobile & Desktop**: Generate pixel-perfect Arabic A4 documents on the firm's official letterhead (`#0E2750` navy, `#C5A87A` gold divider, scales logo, license `#472351`, Riyadh contact footer) without touching Word/Pages formatting.
2. **WhatsApp-First Handoff**: Every document and incoming website lead connects directly to WhatsApp (`+966503270327` / client's phone) with pre-filled Arabic messages.
3. **100% Arabic, Zero Technical Jargon**: All `/admin` labels, status badges, buttons, and error messages are written in clear, formal Arabic suited to a Saudi law office.
4. **Automatic Archiving & Reuse**: Every generated fee proposal or official letter is persisted in Neon Postgres with sequential reference numbers (`QT-2026-001`, `REF-2026-001`), searchable by client name and duplicable in one tap.

---

## 2. Core Modules & Feature Specification

### Module A: Authentication & Security Layer
Because legal proposals and letters contain confidential client data:
- **Single-Owner Session Auth**:
  - `ADMIN_PASSWORD_HASH` (scrypt/bcrypt hash) and `ADMIN_SESSION_SECRET` (32+ byte random string) stored in `.env` / Vercel Environment Variables.
  - Login page at `/admin/login` (clean Arabic RTL card with firm logo + password/PIN input + "تذكرني لمدة 30 يوماً" option).
  - Signed `HttpOnly`, `Secure`, `SameSite=Lax` session cookie verified in `src/middleware.ts` on all `/admin/*` pages (except `/admin/login`) and all `/api/admin/*` routes.
- **Privacy & Hardening**:
  - `robots: { index: false, follow: false }` in `src/app/admin/layout.tsx`.
  - Basic login attempt throttling to prevent brute-force attempts.
  - Strict Zod input validation on every API route.

### Module B: Fee Proposal Builder (`منشئ عروض الأتعاب`) — Phase 1 (Highest ROI)
Directly modeled on the firm's real fee proposal (`عرض الأتعاب.txt`):

| Section | Fields & Behavior |
| :--- | :--- |
| **Document Meta** | Auto reference number (`QT-2026-XXX`), Gregorian + Hijri date (auto-formatted in Arabic), validity period (default `7 أيام` from issue date) |
| **Client & Subject** | Client name (`السيد / السيدة / السادة`), optional client WhatsApp phone, case/service title (e.g., *متابعة وتنفيذ محضر تسوية ودية عمالية*) |
| **Introduction (`مقدمة`)** | Pre-filled formal Arabic intro paragraph (editable) |
| **Scope of Work (`نطاق الخدمات المشمولة`)** | One-tap **Preset Templates** (قضايا عمالية وتنفيذ، صياغة ومراجعة عقد، تقاضي وتمثيل قضائي، استشارة شركات) + add/remove/reorder custom bullet items |
| **Fees & Payment Schedule (`الأتعاب وآلية السداد`)** | Total amount in SAR + quick split selector (`50% / 50%`، `100% مقدماً`، `3 دفعات`، أو مخصص) with automatic SAR calculation + optional Saudi VAT toggle (`غير شامل ضريبة القيمة المضافة` / `شامل ضريبة 15%`) + milestone descriptions |
| **Exclusions & Legal Safeguards** | Pre-filled toggleable checkboxes: الرسوم الحكومية والمحاكم غير مشمولة، الدعاوى المستقلة/الاعتراضات الإضافية، التزام المحامي ببذل العناية المهنية لا ضمان النتيجة، صلاحية العرض |
| **Sign-Off & Stamp** | Lawyer name & title (`المحامية منى عبدالرحمن العلي — ترخيص رقم 472351`) + optional toggle to display digital signature/stamp PNG |
| **Live Preview & Actions** | Real-time A4 preview on official letterhead, **حفظ كمسودة**, **طباعة / حفظ PDF**, and **إرسال ملخص للعميل عبر واتساب** |

### Module C: Official Letterhead Composer (`محرر الورق الرسمي`) — Phase 1
For formal letters, legal notices (`إنذار قانوني`), formal responses, and client memos:
- **Fields**:
  - Auto reference number (`REF-2026-XXX`) + auto Gregorian & Hijri date
  - Letter type preset (`خطاب رسمي` / `إنذار قانوني` / `مذكرة إيضاحية` / `تأكيد استلام`)
  - Recipient block (`السادة / ...` + optional title/organization)
  - Subject line (`الموضوع: ...`)
  - Body editor (clean structured paragraphs + bullet list support, no messy Word paste artifacts)
  - Optional attachments note (`المرفقات: ...`)
  - Closing greeting (`وتفضلوا بقبول فائق الاحترام والتقدير،`) + signature/stamp toggle
- **Output**: Automatically framed inside the firm's exact official A4 letterhead with safe margins and multi-page pagination support.

### Module D: Document Archive & Quick Reuse (`أرشيف المستندات`) — Phase 1
- Searchable list of all saved `LegalDocument` records by client name, subject, or document number.
- Filter pills by type (`الكل` / `عروض الأتعاب` / `الورق الرسمي` / `سندات القبض`) and status (`مسودة` / `مُرسل` / `مقبول` / `مدفوع`).
- Per-document 1-tap actions:
  - **فتح / تعديل**
  - **طباعة / PDF**
  - **تكرار لعميل جديد** (duplicates all clauses/settings with a fresh doc number and date)
  - **تحديث الحالة** (1-tap status dropdown)

### Module E: Website Leads Inbox & Lead-to-Quote Bridge (`طلبات الموقع`) — Phase 1
- Displays incoming `ConsultationRequest` and `ContactMessage` rows stored in Neon Postgres from the public website forms.
- Status management (`جديد` → `قيد المراجعة` → `تم تحديد موعد` → `مكتمل` → `مؤرشف`).
- Two high-value 1-tap actions on every lead:
  1. **رد عبر واتساب**: Opens `https://wa.me/<clientPhone>?text=...` with a polite Arabic greeting referencing their request number (`MA-XXXXXX`).
  2. **إنشاء عرض أتعاب لهذا العميل**: Navigates to `/admin/documents/new?type=FEE_PROPOSAL&consultationId=<id>` with the client's name, phone, and service type pre-populated.

### Module F: Phase 2 Enhancements (After Daily Adoption)
- **Payment Receipts (`سندات القبض`)**: 1-tap "إصدار سند قبض" from any accepted Fee Proposal, auto-filling the milestone amount (e.g., Payment 1 — 50%) and client info.
- **Server-Side Binary PDF Export**: `/api/admin/documents/[id]/pdf` rendering the print route via headless Chromium / PDF API so mobile Safari can attach the `.pdf` directly to WhatsApp via `navigator.share({ files: [pdfFile] })`.
- **Clause Preset Manager**: Simple UI to add/edit reusable legal scope clauses stored in `ClausePreset`.
- **Instant Email Alerts**: Optional Resend email notification to `i.am-m@hotmail.com` when a new public consultation request arrives, with a direct link to `/admin/leads` and a 1-tap WhatsApp reply button.

---

## 3. Database Schema Additions (`prisma/schema.prisma`)

Add the following enums and models to Neon Postgres while keeping existing `ConsultationRequest`, `ContactMessage`, and `Article` models intact:

```prisma
enum DocumentType {
  FEE_PROPOSAL
  LETTERHEAD
  RECEIPT
}

enum DocumentStatus {
  DRAFT
  SENT
  ACCEPTED
  PAID
  ARCHIVED
}

model LegalDocument {
  id              String         @id @default(cuid())
  docNumber       String         @unique // e.g. QT-2026-001, REF-2026-001, REC-2026-001
  type            DocumentType
  status          DocumentStatus @default(DRAFT)
  clientName      String
  clientPhone     String?
  subject         String
  totalAmount     Decimal?       @db.Decimal(12, 2)
  currency        String         @default("SAR")
  payload         Json           // Structured sections, scope bullets, payment split, body text, toggles
  consultationId  String?
  consultation    ConsultationRequest? @relation(fields: [consultationId], references: [id], onDelete: SetNull)
  issuedAt        DateTime       @default(now())
  createdAt       DateTime       @default(now())
  updatedAt       DateTime       @updatedAt

  @@index([type, status, createdAt])
  @@index([clientName])
}

model ClausePreset {
  id          String       @id @default(cuid())
  title       String       // e.g. "تنفيذ محضر تسوية ودية عمالية"
  category    String       // e.g. "labor", "contracts", "litigation", "corporate"
  docType     DocumentType @default(FEE_PROPOSAL)
  items       Json         // string[] of scope bullets or disclaimer clauses
  isDefault   Boolean      @default(false)
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt
}
```

> Also add `documents LegalDocument[]` relation field on `ConsultationRequest`.

---

## 4. Application Routes & File Structure

```text
src/
├── middleware.ts                          # Protects /admin/* and /api/admin/* via signed session cookie
├── lib/
│   ├── admin-auth.ts                      # Session signing/verification + password hash check
│   ├── document-schemas.ts                # Zod schemas & TS types for FeeProposalPayload, LetterheadPayload
│   ├── document-presets.ts                # Default Saudi legal clause presets (seeded from عرض الأتعاب.txt)
│   └── date-utils.ts                      # Arabic Gregorian & Hijri date formatters (Intl.DateTimeFormat ar-SA)
├── app/
│   ├── admin/
│   │   ├── layout.tsx                     # Admin shell (RTL, noindex, clean top nav: المستندات / الطلبات / خروج)
│   │   ├── login/page.tsx                 # Single-owner Arabic login page
│   │   ├── page.tsx                       # Admin Home: Quick actions ("عرض أتعاب جديد", "ورق رسمي جديد") + recent docs & new leads count
│   │   ├── documents/
│   │   │   ├── page.tsx                   # Searchable Document Archive with type/status filters & duplicate
│   │   │   ├── new/page.tsx               # New document studio (?type=FEE_PROPOSAL|LETTERHEAD&consultationId=...)
│   │   │   └── [id]/
│   │   │       ├── page.tsx               # Edit existing document + live A4 preview
│   │   │       └── print/page.tsx         # Clean full-bleed A4 print/PDF route (no admin chrome)
│   │   └── leads/page.tsx                 # Website consultation & contact inbox + WhatsApp reply + Create Quote bridge
│   └── api/admin/
│       ├── auth/login/route.ts            # POST: verify password, set HttpOnly session cookie
│       ├── auth/logout/route.ts           # POST: clear session cookie
│       ├── documents/route.ts             # GET (list/filter) + POST (create with auto docNumber)
│       ├── documents/[id]/route.ts        # GET + PATCH + DELETE
│       ├── documents/[id]/duplicate/route.ts # POST: clone document with new docNumber
│       └── leads/route.ts & [id]/route.ts # GET leads + PATCH status
└── components/admin/
    ├── a4-letterhead-sheet.tsx            # Pixel-perfect A4 official letterhead wrapper (header, gold rule, watermark, footer)
    ├── fee-proposal-preview.tsx           # Renders FeeProposalPayload inside A4LetterheadSheet
    ├── letterhead-preview.tsx             # Renders LetterheadPayload inside A4LetterheadSheet
    ├── fee-proposal-editor.tsx            # Interactive mobile-friendly form + preset picker + split calculator
    ├── letterhead-editor.tsx              # Interactive official letter composer
    └── leads-table.tsx                    # Mobile cards / desktop table with 1-tap WhatsApp & Create Quote
```

---

## 5. Arabic RTL A4 Print & PDF Architecture

### Why Browser-Native A4 Print First (V1)
- Avoids Arabic shaping bugs common in `jsPDF` / `pdf-lib` (broken ligatures, reversed RTL runs, misordered numbers).
- Renders exact `IBM Plex Sans Arabic` / `DIN Next LT Arabic` typography, exact CSS gradients/borders, and high-resolution `/images/logo-navy.png`.
- Zero server cost, instant rendering, works offline/online on macOS, Windows, and iOS Safari ("Print → Pinch to PDF → Share to WhatsApp").

### Print CSS Specification (`globals.css` / print route)
- `@page { size: A4 portrait; margin: 0; }`
- `print-color-adjust: exact; -webkit-print-color-adjust: exact;` so `#0E2750` navy bands and `#C5A87A` gold rules never wash out in PDF export.
- Dedicated `210mm × 297mm` sheet container with safe internal padding (`18mm` sides, fixed branded header band, subtle `emblem-navy.png` watermark at `0.035` opacity, and fixed branded footer bar with Riyadh address, license `472351`, `050 327 0327`, and `i.am-m@hotmail.com`).
- `break-inside: avoid` on payment summary boxes, exclusion blocks, and signature blocks so sections never split awkwardly across pages.

### V2 Binary PDF Upgrade Path
- Because `/admin/documents/[id]/print` is a pure server-renderable A4 HTML page, adding 1-tap binary PDF download later requires **zero template rewrite**: a single `/api/admin/documents/[id]/pdf` route simply points headless Chromium (or a PDF API) at the print view and streams `application/pdf` with `Content-Disposition: attachment; filename="QT-2026-001.pdf"`.

---

## 6. Mobile-First UX Guidelines for a Non-Technical User

- **Split-View on Desktop, Tabbed Toggle on Mobile**: On desktop, editor on the right (50%) and live A4 preview on the left (50%). On phone screens, a sticky top toggle switches cleanly between **`تعديل البيانات`** and **`معاينة الورقة (A4)`**.
- **Smart Defaults Everywhere**: Dates (Hijri + Gregorian), intro text, exclusions, validity (`7 أيام`), and standard `50% / 50%` split are pre-filled so she only types what changes per client.
- **Large Touch Targets & Clear Actions**: Sticky bottom action bar on mobile with two unmistakable buttons: **`حفظ`** and **`تصدير PDF`**.
- **Safe Editing**: Auto-confirm before leaving with unsaved changes; deleting a document archives it (`ARCHIVED`) by default rather than hard-deleting legal records.

---

## 7. Phased Execution Roadmap

### Phase 1A — Security & Database Foundation
1. Add `LegalDocument`, `DocumentType`, `DocumentStatus`, and `ClausePreset` to `prisma/schema.prisma`; push schema to Neon.
2. Implement `src/lib/admin-auth.ts`, `src/middleware.ts`, `/admin/login`, and `/api/admin/auth/*`.
3. Add `ADMIN_PASSWORD_HASH` and `ADMIN_SESSION_SECRET` to `.env.example`.

### Phase 1B — Official A4 Letterhead Engine & Fee Proposal Builder
4. Build `A4LetterheadSheet` matching `Artboard 1.png` geometry and print CSS rules.
5. Seed built-in clause presets (`src/lib/document-presets.ts`) based on `عرض الأتعاب.txt` and core practice areas.
6. Build `FeeProposalEditor`, `FeeProposalPreview`, `/admin/documents/new`, `/admin/documents/[id]`, and `/admin/documents/[id]/print`.
7. Wire `/api/admin/documents` CRUD + sequential `QT-YYYY-NNN` numbering.

### Phase 1C — Official Letterhead Composer, Archive & Leads Bridge
8. Build `LetterheadEditor` and `LetterheadPreview` with `REF-YYYY-NNN` numbering.
9. Build `/admin` dashboard home and `/admin/documents` searchable archive with 1-tap duplicate.
10. Build `/admin/leads` inbox with status updates, 1-tap WhatsApp reply, and 1-tap **"إنشاء عرض أتعاب لهذا العميل"** pre-fill bridge.

### Phase 2 — Post-Launch Upgrades
11. Add **Payment Receipt (`سند قبض`)** generator linked to Fee Proposals.
12. Add optional **Digital Signature / Office Stamp** toggle.
13. Add **Server-Side Binary PDF** route for 1-tap iOS Share Sheet → WhatsApp attachment.
14. Add optional **Resend Email Alerts** on public form submissions.

---

## 8. Verification & QA Checklist

- [ ] Unauthenticated requests to `/admin` and `/api/admin/*` redirect to `/admin/login` or return `401`.
- [ ] `npm run build` passes with zero TypeScript or ESLint errors.
- [ ] Fee Proposal `50% / 50%` and custom payment splits calculate exact SAR totals (with and without 15% VAT).
- [ ] Printing/Saving PDF from `/admin/documents/[id]/print` renders crisp Arabic ligatures, exact `#0E2750` navy and `#C5A87A` gold colors, and clean A4 margins on macOS Chrome, Safari, and iOS Safari.
- [ ] Creating a Fee Proposal from a `/admin/leads` entry pre-fills client name, phone, and service type and links `consultationId` in Neon Postgres.
- [ ] Duplicating an existing document creates a new record with an incremented `docNumber` and today's Hijri/Gregorian date without mutating the original.
