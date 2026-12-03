# مكتب المحامية منى عبدالرحمن العلي للمحاماة والاستشارات القانونية

Production website for **Mona Abdulrahman Al Ali Law Firm & Legal Consultancy** (Riyadh, Saudi Arabia — License `#472351`), built with the **Executive Consultation Portal** visual direction.

## Tech Stack
- **Framework**: Next.js (App Router) + React 19 + TypeScript
- **Styling & UI**: Tailwind CSS v4 + ShadCN / Base UI (`@base-ui/react`) + `lucide-react`
- **Database & ORM**: Neon Postgres + Prisma ORM
- **Validation**: Zod

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and add your Neon Postgres `DATABASE_URL` (pooled) and `DIRECT_URL` (direct):
   ```bash
   cp .env.example .env
   ```
3. Push the Prisma schema to Neon:
   ```bash
   npm run db:generate
   npm run db:push
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```
