# Study Case: Advanced Admin Features for Legal Practice Automation

**Project:** مكتب المحامية منى عبدالرحمن العلي للمحاماة والاستشارات القانونية (`mona-website`)  
**Target User:** Practicing Saudi lawyer managing client communication primarily via WhatsApp on mobile (zero software/tech management background — see `AGENT.md`).  
**Document Typography Standard:** Geeza Pro + Helvetica on official A4 letterhead (`دليل الهوية البصرية (محدث).pdf`).

---

## Executive Summary

Following Phase 1 (the WhatsApp-ready Legal Document Studio for Fee Proposals, Official Letterheads, and Receipts) and Phase 2 (Fee Contracts, Digital Stamp/Signature, WhatsApp & Najiz Quick Replies, IBAN Payment Card, and Saudi Legal Calculators), this study case documents **six advanced legal-tech capabilities** designed specifically for Saudi legal practice (Najiz, Commercial Courts Law, Labor & Execution Courts) while remaining phone-first and effortless to operate.

---

## Feature Breakdown

### 1. Pre-Litigation Legal Notice Builder (`منشئ الإخطار والإنذار القانوني`)
- **Legal Context:** Under **Article 19 of the Saudi Commercial Courts Law (`نظام المحاكم التجارية`)**, sending a formal written notice at least **15 days** before filing is legally mandatory in most commercial lawsuits.
- **Core Capabilities:**
  - Ready-made Saudi statutory presets:
    - إخطار قبل رفع الدعوى التجارية (المادة 19 — مهلة 15 يوماً)
    - مطالبة بمستحقات عمالية
    - إنذار سداد أجرة / إخلاء عقار
    - إنذار إخلال بالتزام تعاقدي
  - Automatic calculation of the exact **15-day (or custom) deadline** in both **Hijri** and **Gregorian** calendars.
  - Formal legal escalation and reservation-of-rights clauses formatted in **Geeza Pro** on the firm's official A4 letterhead.
  - Exports a clean, Najiz-ready proof-of-notice PDF ready to attach to lawsuits or send via WhatsApp/email.
- **Database Requirement:** **Works without DB** (optional archiving once Neon Postgres is connected).

---

### 2. Najiz Court Pleading & Legal Memo Studio (`منشئ اللوائح والمذكرات القضائية`)
- **Legal Context:** Saudi judicial submissions uploaded to **Najiz** (`المحكمة العمالية`, `المحكمة التجارية`, `المحكمة العامة`, `محكمة الأحوال الشخصية`, `محكمة الاستئناف`) follow a formal judicial structure that is tedious to format cleanly on mobile or Word.
- **Core Capabilities:**
  - **Formal Court Header:** `فضيلة رئيس وأعضاء الدائرة (...) بالمحكمة (...) بالرياض — حفظهم الله`.
  - **Case Metadata Box:** Case number (`رقم القضية`), party role (`المدعي / المدعى عليه`), ID/CR number, and hearing date.
  - **Structured Legal Sections:**
    1. `أولاً: الوقائع`
    2. `ثانياً: الأسانيد الشرعية والنظامية`
    3. `ثالثاً: الدفوع والردود`
    4. `رابعاً: الطلبات`
  - **Auto-Numbered Exhibits Table (`جدول المرفقات والمستندات`):** Structured list (`مستند رقم (1)`, description, evidentiary relevance) ensuring every uploaded Najiz memo is executive, readable, and consistent.
- **Database Requirement:** **Works without DB** (optional archiving with Neon Postgres).

---

### 3. AI Legal Drafting Assistant inside the Studio (`مساعد الصياغة القانونية`)
- **Legal Context:** Practicing lawyers frequently receive long, unstructured voice notes or WhatsApp messages from clients and jot down quick bullet points between hearings.
- **Core Capabilities:**
  - Single-tap AI button directly inside the Document Studio backed by a server route (`POST /api/admin/ai/draft`) powered by Gemini:
    - **Rough Notes → Formal Saudi Legal Arabic:** Paste informal notes or a voice-note transcript (e.g., *"فصل تعسفي بعد 3 سنوات، راتب 8000، بدون إجازات"*) and transform it into formal Saudi legal phrasing for a letter, pre-litigation notice, or fee proposal scope.
    - **Messy Client Message → Structured Case Brief:** Paste a long WhatsApp message from a client and immediately generate a clean breakdown (`الوقائع`, `المطالبات`, `المستندات الناقصة`, `أسئلة مقترحة`).
  - Guardrails: Produces editable drafts only (never auto-sends), keeps formal Saudi legal terminology, and preserves lawyer review/approval.
- **Database Requirement:** **Works without DB** (only requires a single `GEMINI_API_KEY` environment variable).

---

### 4. Interactive Client Approval & E-Signature Link (`رابط الموافقة والتوقيع الإلكتروني للعرض`)
- **Legal Context:** Sending a static PDF over WhatsApp creates friction—clients read it, reply casually (*"موافق"*), and still need to print/sign or ask separately for payment details.
- **Core Capabilities:**
  - From any saved Fee Proposal or Fee Contract, the lawyer taps **"نسخ رابط العرض للعميل"** to generate a private branded link (`/p/[token]`).
  - The client opens the link on their phone, reviews the official Geeza Pro document, taps **"أوافق على عرض الأتعاب"**, and signs directly on screen with their finger (HTML5 canvas signature).
  - Upon confirmation, the page immediately displays the firm's bank IBAN for the first installment and generates a **timestamped signed PDF** with the client's signature embedded.
  - Includes a one-tap WhatsApp confirmation handoff back to the lawyer.
- **Database Requirement:** **Requires Neon Postgres** (to persist tokens, approval timestamps, and captured signatures securely).

---

### 5. Structured Client Case-Intake Link (`رابط جمع بيانات ومستندات القضية`)
- **Legal Context:** Chasing clients across 15 scattered WhatsApp messages for their ID, contract, Najiz agency number, and chronology wastes hours every week.
- **Core Capabilities:**
  - The lawyer picks a case category (`عمالية`, `تنفيذ`, `تجارية`, `أحوال شخصية`) and sends a clean branded link (e.g., `/intake?type=labor`) on WhatsApp.
  - The client enters structured case facts once, checks off which supporting documents they have ready, and submits.
  - Outputs a clean, printable **ملف استلام قضية (A4 Case Brief)** plus a pre-formatted WhatsApp summary so the lawyer starts every file organized in 60 seconds.
- **Database Requirement:** **Works without DB** via WhatsApp/PDF handoff, and automatically archives to Neon Postgres when connected.

---

### 6. Digital Lawyer vCard & QR Desk Card (`بطاقة المحامية الرقمية`)
- **Legal Context:** Clients and referrals frequently save a lawyer's number manually without the firm name, email, or license number.
- **Core Capabilities:**
  - Dedicated public `/card` page styled in Royal Navy & Warm Sand with one-tap **"حفظ جهة الاتصال (.vcf)"** that imports her full contact profile (Arabic & English firm name, phone/WhatsApp `050 327 0327`, email `i.am-m@hotmail.com`, Riyadh location, License `#472351`, and website URL) directly into iPhone/Android Contacts.
  - Printable A4 / desk-stand QR card inside `/admin` for her office desk and WhatsApp status sharing.
- **Database Requirement:** **Works without DB**.

---

## Priority & Feasibility Matrix

| # | Feature | Works Without DB? | External Keys Needed | Primary Daily Benefit |
|---|---|---|---|---|
| 1 | Pre-Litigation Legal Notice Builder | Yes | None | Legally mandatory Art. 19 commercial notices with auto 15-day Hijri/Gregorian deadline |
| 2 | Najiz Court Pleading & Legal Memo Studio | Yes | None | Court-ready A4 Geeza Pro memos with auto-numbered exhibits table |
| 3 | AI Legal Drafting Assistant | Yes | `GEMINI_API_KEY` | Turns rough WhatsApp notes into formal Saudi legal drafts in seconds |
| 4 | Interactive Client Approval & E-Signature | No (Needs Neon) | None | Eliminates print-sign-scan friction and speeds up fee collection |
| 5 | Structured Client Case-Intake Link | Yes (DB optional) | None | Stops 15-message WhatsApp chasing and creates a clean Case Brief |
| 6 | Digital Lawyer vCard & QR Desk Card | Yes | None | Instant iPhone Contact save + desk QR card for referrals |

---

## Recommended Grouping for Future Phase 3

For the highest-impact **zero-database** upgrade after Phase 2, bundle **#1 (Pre-Litigation Notice)** + **#2 (Najiz Legal Memo Studio)** + **#3 (AI Legal Drafting Assistant)** into a unified Saudi Legal Drafting Suite. Once Neon Postgres is connected in production, layer on **#4 (Interactive E-Approval Link)** and persistent **#5 (Case Intake Archive)**.
