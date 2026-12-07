# Implementation Plan: Admin Phase 2 — High-Impact WhatsApp & Legal Office Tools

**Project:** `mona-website` — مكتب المحامية منى عبدالرحمن العلي للمحاماة والاستشارات القانونية  
**Prerequisites Completed:** Phase 1 Legal Document Studio (`064f3f5`), Mobile Auto-Scaling A4 Preview (`ScaledA4Preview`), Geeza Pro A4 Document Typography (`AGENT.md`).  
**Core Constraint:** 100% Arabic RTL UI, mobile-first (iPhone 393px tested), WhatsApp-first, **and 100% functional without Neon DB** (while automatically persisting to Neon Postgres whenever `DATABASE_URL` is configured).

---

## Scope Overview (5 Deliverables)

1. **Legal Fee Contract Generator (`عقد أتعاب محاماة`)** — 4th document type inside the existing Document Studio + one-tap `"تحويل إلى عقد أتعاب"` bridge from any Fee Proposal.
2. **Official Digital Stamp & Signature Toggle (`الختم والتوقيع الرقمي`)** — Unified stamp/signature rendering across all 4 A4 document types with one-tap toggle and graceful fallback.
3. **WhatsApp Quick-Reply & Najiz Agency Builder (`رسائل واتساب الجاهزة + تعليمات وكالة ناجز`)** — Dedicated `/admin/replies` page with customizable formal Arabic templates and case-specific Najiz agency clause guides.
4. **Branded Payment / IBAN Card (`بطاقة التحويل البنكي وفاتورة الأتعاب`)** — Professional branded payment summary card (printable/screenshot-ready + one-tap copy IBAN & WhatsApp payment text).
5. **Saudi Legal Quick Tools (`أدوات وحاسبات قانونية سريعة`)** — Dedicated `/admin/tools` page featuring:
   - Automatic Arabic amount-to-words (`تفقيط المبالغ`) — also wired directly into Receipts and Fee Contracts.
   - Statutory deadline calculator (`حاسبة مدد الاعتراض`) — 10 / 15 / 30 / custom days in Hijri & Gregorian.
   - End-of-service calculator (`حاسبة مكافأة نهاية الخدمة`) — Saudi Labor Law Articles 84 & 85.

---

## Detailed Architecture & Technical Design

### Module 1: Legal Fee Contract Generator (`عقد أتعاب محاماة`)

#### 1.1 Schema & Numbering Updates
- **`prisma/schema.prisma`**:
  - Add `FEE_CONTRACT` to `enum DocumentType`:
    ```prisma
    enum DocumentType {
      FEE_PROPOSAL
      FEE_CONTRACT
      LETTERHEAD
      RECEIPT
    }
    ```
- **`src/lib/document-schemas.ts`**:
  - Add `feeContractPayloadSchema`:
    - `clientTitle` (default `"السيد / السيدة"`)
    - `clientIdNumber` (optional string — الهوية الوطنية / السجل التجاري)
    - `clientAddress` (optional string — العنوان الوطني / المدينة)
    - `najizAgencyNumber` (optional string — رقم الوكالة الشرعية)
    - `caseSummary` (string — موضوع القضية / التمهيد)
    - `scopeItems` (`string[]` — نطاق الالتزامات والخدمات)
    - `baseAmount` (`number`), `includeVat` (`boolean`), `vatRate` (`number`, default `15`)
    - `amountInWords` (optional string — المبلغ كتابةً، يدعم التفقيط التلقائي)
    - `milestones` (`PaymentMilestone[]` — جدول الدفعات)
    - `lawyerObligations` (`string[]` — التزامات الطرف الأول / المكتب)
    - `clientObligations` (`string[]` — التزامات الطرف الثاني / العميل)
    - `confidentialityClause` (`string` — بند السرية وحفظ المعلومات)
    - `terminationClause` (`string` — بند الإنهاء والانسحاب)
    - `jurisdictionClause` (`string` — الاختصاص المكاني: محاكم مدينة الرياض)
    - `showSignature` (`boolean`, default `true`)
    - `includeStamp` (`boolean`, default `false`)
    - `includeSignatureImage` (`boolean`, default `false`)
  - Extend `DOC_TYPE_LABELS` with `FEE_CONTRACT: "عقد أتعاب"`.
  - Extend `generateDocNumber` & `src/lib/document-numbering.ts` with prefix `CNT` (`CNT-2026-001`).
- **`src/lib/document-presets.ts`**:
  - Add `createDefaultFeeContract(fromProposal?)` pre-populated with formal Saudi legal contract boilerplate (obligations, confidentiality, termination, Riyadh jurisdiction).

#### 1.2 Official A4 Preview Component
- **New file: `src/components/admin/fee-contract-preview.tsx`**
  - Wraps content in `A4LetterheadSheet` (`docLabel="عقد أتعاب محاماة"`).
  - Renders formal contract layout in **Geeza Pro**:
    - Title banner (`عقد أتعاب وتقديم خدمات قانونية`)
    - Parties block (`الطرف الأول: مكتب المحامية منى عبدالرحمن العلي...` + `الطرف الثاني: العميل، رقم الهوية، الجوال، رقم الوكالة`)
    - Numbered formal articles (`البند الأول: التمهيد`, `البند الثاني: نطاق العمل`, `البند الثالث: الأتعاب وآلية السداد` with `amountInWords`, `البند الرابع: التزامات الطرف الأول`, `البند الخامس: التزامات الطرف الثاني`, `البند السادس: السرية والإنهاء والاختصاص المكاني`)
    - Two-column signature & stamp block (`الطرف الأول` + `الطرف الثاني`).

#### 1.3 One-Tap "تحويل إلى عقد أتعاب" Bridge (Works With & Without DB)
- Inside `DocumentStudio` when `docType === "FEE_PROPOSAL"`:
  - Add a compact button **"تحويل إلى عقد أتعاب"** in the action bar / proposal tools.
  - **Without DB**: Serializes current proposal state (`clientName`, `clientPhone`, `subject`, `scopeItems`, `baseAmount`, `includeVat`, `milestones`) into `sessionStorage` under key `mona_studio_transfer_contract` and navigates to `/admin/documents/new?type=FEE_CONTRACT&transfer=1` (or switches directly in-studio if unsaved).
  - **With DB**: Supports `/admin/documents/new?type=FEE_CONTRACT&fromProposalId=<id>` on the server page (`src/app/admin/documents/new/page.tsx`) AND adds a `"عقد أتعاب"` quick action button next to `"سند قبض"` on `FEE_PROPOSAL` rows in `DocumentsArchive`.

---

### Module 2: Official Digital Stamp & Signature Toggle (`الختم والتوقيع الرقمي`)

#### 2.1 Asset Convention & Shared Component
- **Asset slots in `public/images/`**:
  - `public/images/firm-stamp.png` (optional transparent PNG of official firm stamp)
  - `public/images/lawyer-signature.png` (optional transparent PNG of lawyer signature)
- **New file: `src/components/admin/official-signature-block.tsx`**:
  - Shared signature & stamp footer component used across all 4 A4 previews (`FeeProposalPreview`, `FeeContractPreview`, `LetterheadPreview`, `ReceiptPreview`).
  - Props: `showSignature`, `includeStamp`, `includeSignatureImage`, `variant` (`"dual"` for proposals/contracts, `"single"` for letters, `"receipt"` for receipts).
  - **Smart Stamp/Signature Rendering**:
    - Checks for bundled static PNGs (`/images/firm-stamp.png`, `/images/lawyer-signature.png`) OR browser-stored data URLs (`localStorage` keys `mona_stamp_data_url` / `mona_sig_data_url` uploaded once from `/admin/tools` or Studio settings — works 100% offline/DB-less on her iPhone/Mac!).
    - If `includeStamp` is toggled ON and no custom PNG is uploaded yet, renders a crisp, minimal **CSS vector official seal ring** (`مكتب المحامية منى عبدالرحمن العلي — ترخيص 472351`) styled in Royal Navy ink (`opacity-80`) so the toggle is immediately useful on Day 1 and seamlessly upgrades when she uploads her real PNG stamp!
- **Schema & Studio Updates**:
  - Add `includeStamp: z.boolean().default(false)` and `includeSignatureImage: z.boolean().default(false)` to all 4 payload schemas.
  - Expose two crisp checkboxes in `DocumentStudio` right next to `إظهار خانة التوقيع`:
    - `إدراج الختم الرسمي`
    - `إدراج التوقيع الرقمي`
  - Add a compact **"إعداد صورة الختم والتوقيع"** collapsible panel (in `/admin/tools`) allowing one-time local PNG upload with instant preview and clear button.

---

### Module 3: WhatsApp Quick-Reply & Najiz Agency Builder (`/admin/replies`)

#### 3.1 Data & Presets (`src/lib/whatsapp-templates.ts`)
- Structured, 100% Arabic formal WhatsApp templates grouped into 2 tabs:
  1. **رسائل المتابعة والاستقبال (Quick Replies):**
     - تأكيد موعد استشارة (client name, date/time, fee or free note)
     - طلب مستندات القضية (client name, missing documents list)
     - إرسال عرض الأتعاب ومتابعته (client name, doc number, validity days)
     - إرسال بيانات التحويل البنكي (client name, amount, IBAN from `FIRM`)
     - استلام الدفعة وتأكيد بدء العمل (client name, amount, next step)
     - اعتذار مهني عن قضية خارج النطاق (client name)
  2. **منشئ تعليمات وكالة ناجز (`وكالة إلكترونية عبر ناجز`):**
     - Case-type selector:
       - `قضايا عمالية`
       - `محكمة التنفيذ`
       - `قضايا تجارية وشركات`
       - `الأحوال الشخصية والتركات`
       - `صياغة ومراجعة عقود ومطالبات عامة`
     - Automatically builds a crystal-clear step-by-step Arabic message containing:
       - Lawyer Name (`منى عبدالرحمن العلي`) & License No. (`472351`)
       - Recommended agency duration (e.g., `6 أشهر` / `سنة`)
       - Exact checklist of **بنود الوكالة المطلوبة في ناجز** for the selected case type (e.g., `المطالبة وإقامة الدعاوى، المرافعة والمدافعة، سماع الدعاوى والرد عليها، الإقرار/الصلح حسب الاتفاق، تقديم اللوائح والاعتراض، مراجعة محكمة التنفيذ`).
     - One-tap **"نسخ الرسالة"** (with visual `"تم النسخ ✓"` toast) and **"إرسال عبر واتساب"** (optional client phone input → `wa.me/966...` or generic `wa.me/?text=...`).

#### 3.2 Page & UI
- **New route: `src/app/admin/replies/page.tsx`** + **`src/components/admin/whatsapp-replies-hub.tsx`**
- Mobile-first cards with live editable preview textarea so she can tweak any word before tapping Copy or WhatsApp.

---

### Module 4: Branded Payment / IBAN Card (`بطاقة التحويل البنكي`)

#### 4.1 Firm Banking Configuration (`src/data/firm.ts`)
- Add env-overridable banking fields to `FIRM`:
  - `bankName`: `process.env.NEXT_PUBLIC_FIRM_BANK_NAME || "مصرف الراجحي"` (editable inline in UI)
  - `accountHolder`: `process.env.NEXT_PUBLIC_FIRM_ACCOUNT_NAME || "مكتب المحامية منى عبدالرحمن العلي للمحاماة"`
  - `iban`: `process.env.NEXT_PUBLIC_FIRM_IBAN || ""` (saved to `localStorage` if edited in `/admin/tools` so she sets it once on her phone without touching `.env`!)
- Update `.env.example` with optional `NEXT_PUBLIC_FIRM_BANK_NAME`, `NEXT_PUBLIC_FIRM_ACCOUNT_NAME`, `NEXT_PUBLIC_FIRM_IBAN`.

#### 4.2 Interactive Payment Card Component (`src/components/admin/payment-card-builder.tsx`)
- Accessible as a dedicated tab inside `/admin/tools` (and linked from `/admin` dashboard).
- Inputs: Client Name, Reference (`QT-2026-...`), Amount (SAR), Payment Purpose (`الدفعة الأولى — أتعاب...`), Bank Name, IBAN.
- Live branded card preview (Royal Navy header, Warm Sand accents, firm logo, monospace `LTR` IBAN grouped in 4-character blocks for zero-error reading, auto-tafqeet amount in words).
- Actions:
  - **نسخ الآيبان فقط**
  - **نسخ بطاقة السداد نصياً لواتساب**
  - **إرسال عبر واتساب**
  - **طباعة / حفظ PDF** (uses clean print CSS)

---

### Module 5: Saudi Legal Quick Tools (`/admin/tools`)

#### 5.1 Arabic Tafqeet Utility (`src/lib/arabic-tafqeet.ts`)
- Pure TypeScript, zero-dependency, thoroughly tested Arabic number-to-words converter for SAR (`numberToArabicWordsSar(amount: number)`):
  - Handles integers and halalas accurately (`0` to `999,999,999.99`), proper Arabic singular/dual/plural grammar (`ريال`, `ريالان`, `ريالات`, `ريالاً`, `هللة`, `هللات`), ending with `فقط لا غير`.
  - Example: `1500` → `ألف وخمسمائة ريال سعودي فقط لا غير`.
- **Direct Studio Integration**:
  - Inside `DocumentStudio` (`RECEIPT` and `FEE_CONTRACT`), add a 1-tap **"تفقيط تلقائي"** button next to the `المبلغ كتابةً` input (and auto-suggest when amount changes if the field is empty).

#### 5.2 Statutory Deadline Calculator (`حاسبة مدد الاعتراض والمواعيد النظامية`)
- Pure client-side utility (`src/lib/saudi-legal-calculators.ts`):
  - Preset buttons: `10 أيام (اعتراض مستعجل)` | `15 يوماً (إخطار تجاري — م19)` | `30 يوماً (اعتراض اعتيادي / استئناف)` | `مخصص`.
  - Inputs: Start date (defaults to today) + duration.
  - Outputs:
    - Exact deadline in **Hijri (`ar-SA-u-ca-islamic-umalqura`)** and **Gregorian (`ar-SA`)**.
    - Days remaining from today (`متبقي X يوماً` / `انتهت المهلة`).
    - Automatic **Saudi weekend rollover alert**: if the final day lands on **Friday (`الجمعة`)** or **Saturday (`السبت`)**, explicitly highlights the statutory rollover to **Sunday (`الأحد`)** (per Saudi Law of Civil Procedure).
    - 1-tap **"نسخ الملخص"** for WhatsApp or case notes.

#### 5.3 End-of-Service Calculator (`حاسبة مكافأة نهاية الخدمة`)
- Pure client-side utility (`src/lib/saudi-legal-calculators.ts`) implementing **Articles 84 & 85 of the Saudi Labor Law**:
  - Inputs: Monthly wage (`الأجر الشهري الأخير`), service duration (years + months, or start/end dates), termination reason:
    - **إنهاء من صاحب العمل / انتهاء العقد (المادة 84)**: Full award (`0.5 × wage` per year for first 5 years + `1.0 × wage` per year beyond 5 years, pro-rated for partial years).
    - **استقالة العامل (المادة 85)**:
      - Less than 2 years: `0`
      - 2 to <5 years: `1/3` of Article 84 award
      - 5 to <10 years: `2/3` of Article 84 award
      - 10+ years: Full Article 84 award
  - Displays clear breakdown (`الاستحقاق عن أول 5 سنوات`, `الاستحقاق عما زاد عن 5 سنوات`, `نسبة الاستحقاق`, `الإجمالي التقديري` + `المبلغ كتابةً` via Tafqeet) with a brief legal disclaimer (`حساب استرشادي وفق المادتين 84 و85 من نظام العمل السعودي`) and 1-tap **"نسخ لواتساب"**.

#### 5.4 Navigation & Dashboard Integration
- **`src/components/admin/admin-nav.tsx`**:
  - Update `ADMIN_LINKS` to include the new high-frequency hubs cleanly:
    - `الرئيسية` (`/admin`)
    - `المستندات` (`/admin/documents`)
    - `ردود واتساب` (`/admin/replies`)
    - `أدوات وحاسبات` (`/admin/tools`)
    - `الطلبات` (`/admin/leads`)
  - On mobile (`< md`), render a sleek horizontal scrollable pill bar (`overflow-x-auto no-scrollbar`) or compact 5-item icon+label bar so all 5 tabs fit cleanly on a 393px iPhone screen with zero text wrapping!
- **`src/app/admin/page.tsx`**:
  - Add Phase 2 quick-action cards right on the `/admin` home grid:
    - `إنشاء عقد أتعاب` (`/admin/documents/new?type=FEE_CONTRACT`)
    - `رسائل واتساب ووكالة ناجز` (`/admin/replies`)
    - `بطاقة الآيبان والحاسبات القانونية` (`/admin/tools`)

---

## File Map

### New Files
1. `src/lib/arabic-tafqeet.ts` — Pure Arabic currency-to-words (`تفقيط`) engine.
2. `src/lib/saudi-legal-calculators.ts` — Statutory deadline + Saudi Labor Law Art. 84/85 EOSB calculators.
3. `src/lib/whatsapp-templates.ts` — Formal Arabic WhatsApp quick replies + Najiz agency clause presets.
4. `src/components/admin/official-signature-block.tsx` — Unified stamp + signature renderer (supports bundled PNG, local upload, or vector seal).
5. `src/components/admin/fee-contract-preview.tsx` — Official A4 Geeza Pro Legal Fee Contract preview.
6. `src/components/admin/whatsapp-replies-hub.tsx` — Interactive WhatsApp & Najiz Agency Builder UI.
7. `src/components/admin/payment-card-builder.tsx` — Branded IBAN / Payment Summary card + WhatsApp copy.
8. `src/components/admin/legal-tools-hub.tsx` — Tabbed `/admin/tools` UI (Payment Card, Tafqeet, Deadlines, EOSB, Stamp/Signature Setup).
9. `src/app/admin/replies/page.tsx` — `/admin/replies` page.
10. `src/app/admin/tools/page.tsx` — `/admin/tools` page.

### Modified Files
1. `prisma/schema.prisma` — Add `FEE_CONTRACT` to `DocumentType`.
2. `src/data/firm.ts` & `.env.example` — Add optional banking fields (`bankName`, `accountHolder`, `iban`).
3. `src/lib/document-schemas.ts` — Add `feeContractPayloadSchema`, `FEE_CONTRACT` labels, `includeStamp`/`includeSignatureImage` fields.
4. `src/lib/document-numbering.ts` — Support `FEE_CONTRACT` (`CNT-YYYY-NNN`).
5. `src/lib/document-presets.ts` — Add `createDefaultFeeContract`.
6. `src/components/admin/fee-proposal-preview.tsx`, `letterhead-preview.tsx`, `receipt-preview.tsx` — Wire `OfficialSignatureBlock`.
7. `src/components/admin/document-studio.tsx` — Support `FEE_CONTRACT`, `"تحويل إلى عقد أتعاب"` bridge, stamp/signature toggles, and 1-tap auto-tafqeet.
8. `src/components/admin/documents-archive.tsx` — Add `عقود الأتعاب` filter tab and `"عقد أتعاب"` quick conversion button on proposals.
9. `src/app/admin/documents/new/page.tsx`, `[id]/page.tsx`, `[id]/print/page.tsx` — Support `FEE_CONTRACT` type & `fromProposalId` prefill.
10. `src/components/admin/admin-nav.tsx` & `src/app/admin/page.tsx` — Add `/admin/replies` and `/admin/tools` navigation & quick cards.

---

## Phased Execution Order

1. **Step 1 — Core Utilities & Schemas**: Build `arabic-tafqeet.ts`, `saudi-legal-calculators.ts`, `whatsapp-templates.ts`, update `prisma/schema.prisma`, `firm.ts`, `document-schemas.ts`, `document-numbering.ts`, `document-presets.ts`.
2. **Step 2 — Digital Stamp/Signature & Fee Contract**: Build `official-signature-block.tsx` and `fee-contract-preview.tsx`, wire into all 4 previews, `document-studio.tsx` (with Proposal→Contract bridge & auto-tafqeet), `documents-archive.tsx`, and document routes.
3. **Step 3 — WhatsApp Replies & Legal Tools Hubs**: Build `whatsapp-replies-hub.tsx`, `payment-card-builder.tsx`, `legal-tools-hub.tsx`, `/admin/replies`, `/admin/tools`, and update `admin-nav.tsx` + `/admin/page.tsx`.
4. **Step 4 — Verification & Mobile Polish**:
   - Run `npx prisma generate && npx tsc --noEmit && npm run lint && npm run build`.
   - Verify all 5 tools work cleanly with **no `DATABASE_URL` configured**.
   - Verify 393px mobile layout (zero horizontal clipping on nav, tabs, calculators, and scaled A4 contract preview) and Geeza Pro A4 print output.
