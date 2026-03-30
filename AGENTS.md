# AGENTS.md

This file provides critical guidance to AI agents (Warp, Claude, etc.) regarding the architecture, design system, and business logic of this repository.

## Commands

```bash
pnpm dev          # Start dev server (http://localhost:3000)
pnpm build        # Production build
pnpm lint         # ESLint via Next.js
pnpm db:reset     # Reset local Supabase DB + seed auth users (requires supabase CLI)
```

Regenerate Supabase TypeScript types after schema changes:

```bash
supabase gen types typescript --project-id YOUR_ID > src/lib/supabase/types.ts
```

Seed creates a local admin user: `admin@freelance-os.local` / `admin`.

There is no test suite configured.

---

## Project Vision & Ecosystem

This is a **Freelance OS** evolving into a collaborative marketplace. It manages the entire lifecycle:

1. **Prospection**: Cold outreach to generate leads.
2. **Conversion**: Transforming leads into either **SaaS users** or **Custom Project clients**.
3. **Marketplace & Collaboration**: A B2B layer where developers can collaborate or exchange project leads (quotes).

It handles three main distinct interfaces/ecosystems:

- **Admin dashboard** — for the freelancer (me) to manage CRM, Projects, and Prospection.
- **Client portal** — for clients to track tickets and request new projects.
- **Marketplace & SaaS layer** — scaling internal tools into subscriptions and co-working.

---

## Business Logic & Constraints (CRITICAL)

### 1. The Prospection Funnel

- **Integration**: The Prospection module is **NOT** independent. It is a sub-module of the **CRM**.
- **Phase 1 (Acquisition)**: Cold emailing/calling in "waves" (Campaigns) to generate leads.
- **Phase 2 (Conversion)**: Leads are converted via demos, trial periods, or "Express MVPs".
- **Transition**: Moving a lead to "Gagné" automatically converts them into a `Client` and potentially creates a `Project`.

### 2. Project Types & SaaS Rules

| Feature          | **Projet Ouvert (SaaS)**                        | **Projet Personnalisé**   |
| :--------------- | :---------------------------------------------- | :------------------------ |
| **Ownership**    | Freelancer (Me)                                 | Client                    |
| **Billing**      | Subscription (based on user count)              | Fixed Price + Maintenance |
| **Ticket Limit** | **Strict limit: 5 open tickets** per user email | No limit                  |

> **Note**: The 5-ticket limit for SaaS must be enforced at the API level. Even tickets coming from external app integrations count toward this limit.

### 3. Collaboration & Marketplace (Dev-to-Dev)

- **Co-administration**: Admins can invite other developers to a project.
- **Quote Cession (Céder un devis)**: If a dev is overbooked, they can transfer a quote/lead to another dev.
- **Economy**: The platform facilitates the financial/legal split (commission percentage for the referrer).
- **Proof of Work**: Before receiving a ceded quote, a dev must share their portfolio/previous projects to validate their profile.

---

## Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript strict
- **UI**: Tailwind CSS + shadcn/ui
- **Database**: Supabase (PostgreSQL + Auth + Storage)
- **Email**: Resend
- **Deployment**: Vercel

---

## Design System — GLASSMORPHISM (Pure Light Mode)

> This is the single most important section. Every UI decision flows from here.
> Never deviate. No white backgrounds, no flat cards, no default shadcn without glassmorphism override.
> **Never** use the native `<select>` element — always use shadcn `Select` or `DropdownMenu`.

### Visual direction

**Apple liquid glass (Light Edition)** — Inspired by visionOS and macOS Sequoia light modes.
Every surface is a high-transmissivity frosted glass panel floating over a **bright, airy, and ethereal background**.
Instead of deep shadows, use **subtle soft-focus caustics** and **inner white borders** (1px) to simulate glass thickness. Elements feel like polished crystal or heavy droplets of water.
The interface feels lightweight and optimistic. Backgrounds should feature **organic, slow-moving pastel gradients** (soft blues, pinks, and creams) to allow the glass refraction to be visible.

**Theme:** Pure Light Mode. The glass effect relies on `backdrop-filter: blur(20px)` and subtle saturation boosts of the colors underneath.

**Keywords:** crystalline · airy · translucent · frosted · prismatic · depth · soft shadows · fluid

### Typography

- **Display / headings**: `Syne` (Google Fonts) — weight 600, letter-spacing -0.02em to -0.03em.
- **Body / UI**: `Inter` — weight 400–600 (slightly heavier for better contrast on light backgrounds).
- **Rendering**: `-webkit-font-smoothing: antialiased;`
- Never use: system-ui, Arial, Roboto, Space Grotesk.

### Color palette

```css
Background:
  --bg-primary:    #f5f5f7; /* Classic Apple Off-white */
  --bg-secondary:  #ffffff;
  --bg-accent:     #e8e8ed;

Glass surfaces:
  --glass-bg:             rgba(255, 255, 255, 0.45); /* High opacity for light visibility */
  --glass-bg-hover:       rgba(255, 255, 255, 0.60);
  --glass-bg-active:      rgba(255, 255, 255, 0.75);
  --glass-border:         rgba(255, 255, 255, 0.60); /* Bright edge highlight */
  --glass-border-strong:  rgba(0, 0, 0, 0.04);       /* Micro-definition */
  --glass-shadow:         0 8px 32px 0 rgba(31, 38, 135, 0.07);

Accent Tones (Pastel):
  --accent-blue:   rgba(0, 122, 255, 0.1);
  --accent-purple: rgba(175, 82, 222, 0.1);
  --accent-teal:   rgba(48, 209, 88, 0.1);
  --accent-amber:  rgba(255, 159, 10, 0.1);

Text:
  --text-primary:   rgba(0, 0, 0, 0.88);   /* Deep contrast */
  --text-secondary: rgba(0, 0, 0, 0.55);
  --text-tertiary:  rgba(0, 0, 0, 0.35);
```

### Blur values

```css
/* Blur values */
--blur-sm:
  blur(8px) subtle overlays --blur-md: blur(16px) standard cards and panels
    --blur-lg: blur(32px) sidebar,
  modal backdrops --blur-xl: blur(64px) full-screen overlays;
```

Always pair `backdrop-filter` with `-webkit-backdrop-filter`.

### Core CSS classes (defined in globals.css)

```css
.glass           standard glass surface (bg + blur + border)
.glass-strong    elevated glass (more opaque, stronger blur)
.glass-card      card with hover lift + shine pseudo-element
.glass-wet       interactive element with mouse-tracking radial glow
.glass-input     form input with glass styling
.btn-glass       button base
.btn-primary     gradient-tinted primary action button
.badge-glass     status pill / badge
.nav-item        sidebar nav item with active left-border indicator
.glass-divider   gradient horizontal rule
.heading-display Syne display heading
.heading-section Syne section title
.label-muted     uppercase tertiary label (11px, 0.06em tracking)
```

### The "wet" hover effect — CRITICAL

Every interactive card and button must implement the liquid/wet effect:
a radial gradient that follows the mouse cursor, simulating wet glass reflection.
Implemented via CSS custom properties --mouse-x and --mouse-y updated by a
global mousemove listener in each layout file.

```css
.glass-wet {
  position: relative;
  overflow: hidden;
}
.glass-wet::after {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(
    circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
    rgba(255, 255, 255, 0.08) 0%,
    transparent 60%
  );
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
  border-radius: inherit;
}
.glass-wet:hover::after {
  opacity: 1;
}
```

Mouse tracking script (add to **both** layout files: `developper/layout.tsx` and `portal/layout.tsx`):

```ts
useEffect(() => {
  const handler = (e: MouseEvent) => {
    document.querySelectorAll<HTMLElement>(".glass-wet").forEach((el) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty(
        "--mouse-x",
        `${((e.clientX - rect.left) / rect.width) * 100}%`,
      );
      el.style.setProperty(
        "--mouse-y",
        `${((e.clientY - rect.top) / rect.height) * 100}%`,
      );
    });
  };
  window.addEventListener("mousemove", handler);
  return () => window.removeEventListener("mousemove", handler);
}, []);
```

### Ambient background — REQUIRED in every layout

`src/components/ui/AmbientBackground.tsx`:
Three fixed, non-interactive radial gradient orbs (blue top-left,
purple bottom-right, teal center) that create the depth making glass
surfaces readable. Without this, surfaces look flat on black. Import and place it at the root of every layout.

```tsx
export function AmbientBackground() {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden -z-10"
      aria-hidden
    >
      <div
        className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(99,179,237,0.07) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(167,139,250,0.06) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rounded-full"
        style={{
          background:
            "radial-gradient(ellipse, rgba(45,212,191,0.03) 0%, transparent 70%)",
        }}
      />
    </div>
  );
}
```

### Hover state rules (applies to every interactive element)

1. Background opacity +3%
2. Border opacity increase
3. `transform: translateY(-1px)` on cards
4. `box-shadow` elevation increase
5. Wet radial glow (for .glass-wet)
6. Always use `transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1)` — never linear

### Status colors

```text
Nouveau / Backlog  rgba(255,255,255,0.30)  neutral glass
En cours           rgba(99,179,237,0.75)   blue
À tester           rgba(251,191,36,0.75)   amber
Terminé            rgba(52,211,153,0.75)   teal
Annulé / Perdu     rgba(248,113,113,0.75)  red
Urgente            rgba(248,113,113,0.90)  red with glow
```

### Component patterns

**SidePanel (formulaires admin — règle absolue)**:
Tous les formulaires côté admin (création, édition) s'ouvrent en **panel glissant depuis la droite**, jamais en modale centrée.

- Overlay: `fixed inset-0 bg-black/40 backdrop-blur-sm z-40` (cliquable pour fermer)
- Panel: `fixed top-0 right-0 h-full w-1/3 min-w-[400px] z-50 bg-[var(--bg-secondary)] flex flex-col` avec `border-l border-[var(--glass-border)]`
- Animation: **Toujours animer** l'ouverture et la fermeture des panels, menus, tooltips, modales, etc... avec `framer-motion` (`AnimatePresence`, `motion.div`). Les interactions dynamiques font partie de l'ADN premium du projet. L'interface doit être vivante.
- Header: titre + bouton X en haut, scrollable content zone, footer sticky avec les boutons
- Nommer les composants `*-panel.tsx` (ex: `client-form-panel.tsx`) au lieu de `*-dialog.tsx`

**Toutes les intéractions (Dropdowns, Menus, Modales, Panels, Selects)**:
Chaque ouverture/fermeture ou apparition dans le DOM **doit être animée**. Utiliser soit `framer-motion`, soit `tailwindcss-animate` (data-[state=open]:animate-in). Transition easing: always `cubic-bezier(0.4, 0, 0.2, 1)` — never `linear`.

---

## Architecture

### Route segments

- `src/app/developper/` — Freelancer-facing dashboard (email/password auth). URL prefix: `/developper/`. Modules: `dashboard`, `crm/clients`, `crm/contacts`, `projects`, `tickets`, `tasks`, `finances`, `prospection`, `side-projects`, `marketplace`.
- `src/app/portal/` — Client-facing portal (magic link auth only). URL prefix: `/portal/`. Routes: `submit` (new ticket), `tickets/[id]`, `projects`, `new-project`.
- `src/app/api/auth/callback/route.ts` — Supabase OAuth/magic-link callback handler.

### Data layer

All database calls happen in **Server Components and Server Actions only** — never on the client. Actions are in `src/lib/actions/` (one file per entity: `clients.ts`, `contacts.ts`, `projects.ts`, `tickets.ts`, `tasks.ts`, `finances.ts`, `prospects.ts`, `lead-requests.ts`, `side-projects.ts`, `dashboard.ts`, `campaigns.ts`, `collaboration.ts`, `marketplace.ts`).

Two Supabase client factories:

- `src/lib/supabase/server.ts` — used in Server Components and Actions (cookie-based session)
- `src/lib/supabase/client.ts` — used in Client Components only when necessary

Generated types live in `src/lib/supabase/types.ts` — never write these manually. Never expose service role key to client.

### Key data model relationships

```text
clients ← contacts (client_id)
clients ← projects (client_id)
projects ← tickets (project_id) ← contacts (contact_id)
projects ← tasks (project_id) ← tickets (ticket_id, optional)
projects/clients ← finances
projects ← collaborations (project_id)
campaigns ← prospects (campaign_id)
```

RLS is enabled on all tables. Portal users can only see rows where their email matches `contacts.email`.

---

## Database schema

```sql
create table clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  status text default 'Client Actif',
  website text, preferred_network text, notes text,
  created_at timestamptz default now()
);

create table contacts (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade,
  name text not null, email text not null unique,
  phone text, role text,
  created_at timestamptz default now()
);

-- PROJECTS (Bucket logic, SaaS indicators, Ownership)
create table projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade,
  name text not null,
  status text default 'Pourparlers',
  type text check (type in ('saas', 'custom')),
  bucket text check (bucket in ('ideas', 'active', 'archived')) default 'ideas',
  billing_type text, budget numeric(10,2),
  mvp_date date, mep_date date,
  owner_id uuid, -- For ceded projects
  is_saas boolean default false,
  is_collaborative boolean default false,
  created_at timestamptz default now()
);

create table tickets (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid references contacts(id),
  client_id uuid references clients(id),
  project_id uuid references projects(id),
  title text not null, description text,
  status text default 'Nouveau',
  priority text default 'Moyenne',
  scope text, attachment_url text,
  created_at timestamptz default now()
);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id) on delete cascade,
  ticket_id uuid references tickets(id),
  name text not null, status text default 'Backlog',
  priority text default 'P2',
  estimated_hours numeric(5,1), real_hours numeric(5,1),
  deadline date,
  created_at timestamptz default now()
);

create table finances (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id),
  client_id uuid references clients(id),
  type text, amount numeric(10,2),
  commission_fee numeric(5,2), -- For ceded projects
  status text default 'En attente',
  issued_at date, paid_at date,
  created_at timestamptz default now()
);

-- CAMPAIGNS & PROSPECTING
create table campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text check (type in ('cold-email', 'cold-call', 'other')),
  status text default 'Planifiée',
  target_count int,
  wave_number int,
  created_at timestamptz default now()
);

create table prospects (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid references campaigns(id),
  converted_to_project_id uuid references projects(id),
  name text not null, email text, company text,
  source text, status text default 'Nouveau lead',
  estimated_budget text, notes text, follow_up_date date,
  created_at timestamptz default now()
);

create table side_projects (
  id uuid primary key default gen_random_uuid(),
  name text not null, type text, niche text,
  context text, idea text, stack text[],
  business_model text, priority text default 'En réflexion',
  links jsonb,
  created_at timestamptz default now()
);

create table lead_requests (
  id uuid primary key default gen_random_uuid(),
  contact_name text not null, email text not null,
  company text, project_type text, description text,
  budget_range text, timeline text, references text,
  created_at timestamptz default now()
);

-- MARKETPLACE & COLLABORATION
create table collaborations (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references projects(id),
  user_id uuid, -- The invited collaborator
  role text default 'admin',
  commission_rate numeric(5,2),
  created_at timestamptz default now()
);

create table marketplace_offers (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  budget_range text,
  status text,
  created_at timestamptz default now()
);
```

---

## Admin Modules

1. **CRM & Prospection**: Kanban view for leads + Wave management for cold outreach. Nested unified view. Tooling for one-click creation of a "Mini-site" / "Demo access" for conversion. Automatically creates a client record when a prospect status is set to "Gagné".
2. **Projects & Buckets**:
   - Filtered by Buckets: **Idées/Planification** (internal dev projects, hidden), **Actif** (client projects and live SaaS), **Archivé**.
   - Includes detail tracking tickets, tasks, and finances.
3. **Marketplace (B2B)**:
   - **Appels d'offres (Client view)**: Search for developers.
   - **Cession Dashboard (Dev view)**: Interface to transfer quotes and track commissions.
4. **SaaS Management**: Logic to enforce the 5-ticket limit per user, and subscription pricing.
5. **Tickets**: Kanban + table toggle, scope badge.
6. **Tasks**: per-project, P0–P3, inline edit.
7. **Finances**: recharts monthly revenue, per-client breakdown, and inter-user payments.
8. **Side-projects Wizard**: 8-step form to move from "Idea" to "SaaS" or "Active" project.

---

## Client Portal Flows

- **/portal/submit**: email → lookup contact → filter active projects → form → insert ticket (max 5 active for SaaS) → Resend emails → confirmation.
- **/portal/new-project**: brief form → insert lead_request + prospect (Nouveau lead).
- **/portal/marketplace**: Client-facing dev search.

---

## Coding conventions

- **Language**: TypeScript strict. No `any`.
- **UI language**: **French** — all labels, statuses, and user-facing strings in French.
- **Server Actions over API routes** — prefer `"use server"` actions for all mutations.
- **`use client` only when necessary** — default to Server Components.
- **Validation**: Zod on the server side for all form submissions.
- **Security**: RLS enabled. SaaS ticket limit check on insert.
- **UI Details**: shadcn/ui components must always be overridden with glassmorphism styles. Animations (`framer-motion`) are required for state changes.
- **Error boundaries** on all major sections.

---

## File structure

```text
src/
  app/
    developper/                  <-- URL prefix: /developper/
      layout.tsx
      dashboard/page.tsx

      # MODULE CRM : Prospection et Gestion
      crm/
        page.tsx                 <-- Vue d'ensemble CRM (KPIs)
        prospection/
          page.tsx               <-- Pipeline Kanban (Leads)
          campagnes/             <-- Gestion des vagues d'emails/appels
          [id]/page.tsx          <-- Détail d'un Prospect
        clients/
          page.tsx               <-- Liste des clients actifs
          [id]/page.tsx          <-- Vue client 360° (Projets, Factures, Contacts)
        contacts/
          page.tsx               <-- Liste des contacts
          [id]/page.tsx          <-- Détail contact
        entreprises/
          page.tsx               <-- Annuaire des entités juridiques / Orgas

      # MODULE PROJETS : Gestion par Buckets
      projects/
        page.tsx                 <-- Dashboard Projets
        idees/                   <-- Bucket : Phase idée / Développement perso
        actifs/                  <-- Bucket : En production / Clients
        archives/                <-- Bucket : Projets terminés ou en pause
        [id]/page.tsx            <-- Détail projet (Kanban tickets/tâches)

      # MODULE MARKETPLACE : Collaboration & Cession
      marketplace/
        page.tsx                 <-- Appels d'offres et Cessions de devis
        offres/                  <-- Offres et cessions de devis
        profils/                 <-- Annuaire des autres développeurs

      tickets/page.tsx           <-- Gestion des tickets
      tasks/page.tsx             <-- Gestion des tâches
      finances/page.tsx          <-- Revenus, commissions et facturation
      side-projects/page.tsx     <-- Side projects wizard
      profile/page.tsx           <-- Profil utilisateur
      settings/page.tsx          <-- Paramètres

    portal/                      <-- URL prefix: /portal/
      layout.tsx
      page.tsx                   <-- Vue client (accueil portail)
      submit/page.tsx            <-- Soumission de ticket
      tickets/                   <-- Gestion des tickets (limite de 5 pour SaaS)
      new-project/page.tsx       <-- Formulaire de demande (Lead request)
      projects/page.tsx          <-- Projets du client

    api/
      auth/callback/route.ts
  components/
    admin/
    portal/
    ui/
      AmbientBackground.tsx     ← required in every layout
  lib/
    supabase/client.ts + server.ts + types.ts
    email/resend.ts
    actions/
      clients.ts
      projects.ts
      campaigns.ts
      collaboration.ts
      marketplace.ts
  types/index.ts
```

---

## Build Phases

1. **Foundation**: Design system + Auth & Supabase schema.
2. **Admin Core**: CRM & Projects (Buckets logic: Ideas, Active, Archived).
3. **Prospection**: Campaign management & Lead conversion directly nested in CRM.
4. **SaaS Layer**: Ticket quotas & automated SaaS creation.
5. **Collaboration**: Marketplace & Quote cession logic + Commission tracking.
6. **Portal**: Ticket submission (with SaaS quotas) & New Project requests.
7. **Migration**: Notion API to Supabase.

---

## Environment variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
NEXT_PUBLIC_APP_URL=
ADMIN_EMAIL=
```
