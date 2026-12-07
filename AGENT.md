# AGENT.md — Project Context & Product Guidelines

## 1. Project Overview
Production website for **مكتب المحامية منى عبدالرحمن العلي للمحاماة والاستشارات القانونية** (*Mona Abdulrahman Al Ali Law Firm & Legal Consultancy*), based in **Riyadh, Saudi Arabia** (License `#472351`).

- **Repository**: `https://github.com/SalehAlobaylan/mona-website.git`
- **Design Reference**: Executive Consultation Portal (Design #3) — Deep Royal Navy (`#0E2750`), Deep Navy (`#081A36`), Warm Sand (`#EEE2D2`), Letterhead Gold (`#C5A87A`), Off-White Canvas (`#F8F8F8`), Arabic RTL (`IBM Plex Sans Arabic` for web UI; **Geeza Pro** paired with `Helvetica` for all produced A4 official documents per `دليل الهوية البصرية (محدث).pdf`).
- **Official Assets**: Stored in `public/images/` (`logo-navy.png`, `logo-white.png`, `logo-beige.png`, `emblem-white.png`, `emblem-navy.png`, `favicon.png`). Do not alter, skew, or add drop shadows to the logo.

## 2. Core User & Operational Constraint (CRITICAL)
- **Site Owner Profile**: The website will be owned and operated by a **practicing lawyer with no software development or technical management experience**.
- **Primary Business Channel**: She manages her client intake, scheduling, and day-to-day legal practice **via WhatsApp** (`050 327 0327` / `+966503270327`) and **will continue managing her business on WhatsApp**.
- **Design & Engineering Implications**:
  - **WhatsApp-First Conversion**: Every consultation form, contact form, and CTA must seamlessly bridge into WhatsApp with pre-filled, well-structured Arabic messages.
  - **Zero-Maintenance Default**: Never introduce complex workflows, developer-only content pipelines, or heavy CRM dashboards that require daily login or technical upkeep.
  - **Passive Safety Net**: Database persistence (Neon Postgres + Prisma) exists primarily as a reliable backup so no client inquiry is ever lost if a visitor submits a web form without completing the WhatsApp handoff.
  - **Simple Arabic UX for Any Admin Feature**: If an admin interface is ever built, it must be 100% Arabic, mobile-first, ultra-minimal (e.g., viewing missed leads with a one-tap "Reply on WhatsApp" button, or simple text edits for office hours/articles), with zero technical jargon.

## 3. Tech Stack
- **Framework**: Next.js 15 (App Router) + React 19 + TypeScript
- **Styling & UI**: Tailwind CSS v4 + ShadCN / Base UI (`@base-ui/react`) + `lucide-react`
- **Database & ORM**: Neon Postgres + Prisma ORM (`prisma/schema.prisma`)
- **Validation**: Zod

## 4. Official Firm Data
- **Arabic Name**: منى عبدالرحمن العلي للمحاماة والاستشارات القانونية
- **English Name**: Mona Abdulrahman Al Ali Law Firm & Legal Consultancy
- **License Number**: `472351`
- **Location**: الرياض — المملكة العربية السعودية
- **Phone / WhatsApp**: `050 327 0327` (`+966503270327`)
- **Email**: `i.am-m@hotmail.com`
- **Working Hours**: الأحد – الخميس: 9:00 ص – 5:00 م
