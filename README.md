# LearnIQ Frontend

Multi-tenant exam management, classroom analytics, student scorecard portal, and AI academic data assistant web client for the **LearnIQ** platform.

---

## Tech Stack

- **Core:** React 18 (`^18.3.1`), TypeScript (`^5.7.2`, `strict: true`), Vite 6 (`^6.0.5`)
- **Routing & Access Control:** React Router v6 (`^6.28.1`) with role-isolated `RoleGuard` (`SUPER_ADMIN`, `ADMIN`, `TEACHER`, `STUDENT`)
- **State & Server Cache:** Redux Toolkit (`^2.5.0`) + TanStack Query v5 (`^5.62.0`) with tenant-scoped cache keys and automatic cache purge on tenant switch/logout
- **HTTP Layer:** Native `fetch` client (`src/lib/api/`) with single-flight `401` token-refresh mutex, `sessionEpoch` guard, `skipAuth` support for public endpoints, and strict `X-Tenant-Id` isolation
- **UI & Design System:** Tailwind CSS (`^3.4.17`), semantic HSL CSS variables (`src/index.css`), `Plus Jakarta Sans` UI typography + `IBM Plex Mono` (`tabular-nums`) for scores/ranks/metrics, `lucide-react` (`strokeWidth={1.75}`), native `<dialog closedby="any">`, WAI-ARIA tabs, and A4 `@media print` report stylesheets
- **Data Visualization & Forms:** Recharts (`^2.15.0`), `react-markdown` + `remark-gfm`, React Hook Form + Zod
- **Testing:** Vitest (`^2.1.8`) + React Testing Library (`^16.1.0`) + `jsdom`

---

## Architecture & Feature Modules

```text
src/
├── components/
│   ├── layout/          # AppShell (collapsible desktop rail, mobile inert drawer, toast region) & SuperAdminExpiryBanner
│   └── ui/              # Design-system primitives (Alert, Badge, Button, Card, Dialog, Input/Label, Select, Table)
├── features/
│   ├── auth/            # Tenant login, Platform SUPER_ADMIN login, tenant switching modal
│   ├── platform/        # Tenant provisioning & platform admin management (SUPER_ADMIN)
│   ├── exams/           # Exam lifecycle, subject/classroom assignment, score review & finalization
│   ├── exam-rules/      # Per-exam-type net calculation rules (TYT, AYT, LGS, YKS, YDT)
│   ├── administration/  # User management, subject & topic curriculum management
│   ├── analytics/       # Overview KPIs, paired bar classroom comparison, teacher observations, student diagnostics
│   ├── ai-rag/          # Single-surface AI Assistant workspace & knowledge-base data sync tool
│   └── student-portal/  # Student home, self-service exam entry, printable A4 scorecard + AI report, KVKK profile, /share/:token
├── lib/                 # API client, error parser, query client, utilities
├── routes/              # Router configuration & RoleGuard
└── store/               # Redux auth & UI slices
```

### Route Overview

| Role / Access | Routes |
| :--- | :--- |
| **Public** | `/login`, `/platform/login`, `/share/:token` (read-only cryptographic scorecard snapshot) |
| **SUPER_ADMIN** | `/platform/tenants`, `/platform/admins` |
| **ADMIN & TEACHER** | `/staff/overview`, `/staff/exams`, `/staff/exams/:examId`, `/staff/classrooms`, `/staff/classrooms/:classroomId/analytics`, `/staff/subjects`, `/staff/exam-rules`, `/staff/students/:studentId` |
| **ADMIN (Staff Management)** | `/staff/users`, `/staff/ai-assistant` |
| **STUDENT** | `/student/home`, `/student/exams`, `/student/exams/:examId/dashboard`, `/student/profile` |

---

## UI & Accessibility Highlights

- **Collapsible Desktop Navigation Rail (`AppShell`):** Full-height sticky sidebar toggling smoothly between `w-64` and `w-16` icon-rail mode via the bottom rail control, with floating focus/hover tooltips, `inert` background locking on mobile drawers, and automatic drawer closure at `>= 1024px`.
- **Single-Surface Corporate AI Assistant (Hybrid RAG & Dynamic Filtering):** Unifies top context filters (`Hedef Sınıf`, `Hedef Ders`, `Hedef Sınav` → `classroomId`, `subjectId`, `examId` locked server-side for pre-filtered `pgvector` retrieval, SQL tool scoping, and out-of-scope conflict detection), a typographic GFM Markdown analysis stream (`role="log"`, `aria-live="polite"`, hiding raw technical source cards), a fixed composer (`4000`-char limit, `120s` timeout handling), and a collapsible knowledge-base sync panel (`Bilgi Bankası Güncelleme` → `POST /api/v1/admin/ai/rag/backfill`).
- **A4 Printable Student Scorecards:** `StudentExamDashboardPage` and `PublicSharePage` include dedicated `.print-only` headers, 5-column metric strips (`print:grid-cols-5`), non-splitting (`break-inside: avoid`) tables, and clean completed `AiReportCard` output while hiding navigation chrome in `@media print`.

---

## Getting Started

### 1. Prerequisites

- Node.js `>= 20.x`
- Running **LearnIQ Backend** API Gateway (`http://localhost:8080` by default)

### 2. Environment Setup

Copy `.env.example` to `.env` (or `.env.local`) and adjust if your API Gateway runs on a different host or port:

```bash
cp .env.example .env
```

| Variable | Default | Description |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | `http://localhost:8080` | Base URL for the LearnIQ Spring Cloud Gateway |

### 3. Install & Run

```bash
npm install
npm run dev
```

---

## Available Scripts & Testing

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server (`http://localhost:5173`) |
| `npm run typecheck` | Run TypeScript compiler check (`tsc --noEmit`) |
| `npm test` | Run Vitest unit, contract, and integration suites (`10` test files, `104` tests) |
| `npm run build` | Type-check and build production bundle to `dist/` |
| `npm run preview` | Preview production build locally |
