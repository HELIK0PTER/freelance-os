# Freelance OS — CLAUDE.md

## Project overview

Full-stack freelance management platform with two distinct interfaces:
- **Admin dashboard** — for the freelancer (me)
- **Client portal** — for clients (magic link auth)

## Tech stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript strict
- **UI**: Tailwind CSS + shadcn/ui
- **Database**: Supabase (PostgreSQL + Auth + Storage)
- **Email**: Resend
- **Deployment**: Vercel

---

## Design system — GLASSMORPHISM

> This is the single most important section. Every UI decision flows from here.
> Never deviate. No white backgrounds, no flat cards, no default shadcn without glassmorphism override.

### Visual direction

**Apple liquid glass** — macOS Sonoma, visionOS, iOS 17 control center.
Every surface is a frosted glass panel floating over a deep, dark background.
Light refracts through edges. Elements feel wet, tactile, three-dimensional.
The interface breathes. Surfaces glow softly when hovered.

Keywords: translucent · frosted · liquid · wet · refractive · depth · glow · blur

### Typography

- **Display / headings**: `Syne` (Google Fonts) — weight 600, letter-spacing -0.02em to -0.03em
- **Body / UI**: `Inter` — weight 300–500, -webkit-font-smoothing antialiased
- Never use: system-ui, Arial, Roboto, Space Grotesk

### Color palette

```
Background:
  --bg-primary:    #0a0a0f
  --bg-secondary:  #0f0f1a
  --bg-accent:     #13131f

Glass surfaces:
  --glass-bg:            rgba(255,255,255,0.04)
  --glass-bg-hover:      rgba(255,255,255,0.07)
  --glass-bg-active:     rgba(255,255,255,0.10)
  --glass-border:        rgba(255,255,255,0.08)
  --glass-border-hover:  rgba(255,255,255,0.15)
  --glass-border-strong: rgba(255,255,255,0.20)

Accent glows:
  --glow-blue:   rgba(99,179,237,0.15)
  --glow-purple: rgba(167,139,250,0.15)
  --glow-teal:   rgba(45,212,191,0.12)
  --glow-amber:  rgba(251,191,36,0.12)

Text:
  --text-primary:   rgba(255,255,255,0.92)
  --text-secondary: rgba(255,255,255,0.55)
  --text-tertiary:  rgba(255,255,255,0.30)
```

### Blur values

```
--blur-sm: blur(8px)     subtle overlays
--blur-md: blur(16px)    standard cards and panels
--blur-lg: blur(32px)    sidebar, modal backdrops
--blur-xl: blur(64px)    full-screen overlays
```

Always pair `backdrop-filter` with `-webkit-backdrop-filter`.

### Core CSS classes (defined in globals.css)

```
.glass           standard glass surface (bg + blur + border)
.glass-strong    elevated glass (more opaque, stronger blur)
.glass-card      card with hover lift + shine pseudo-element
.glass-wet       interactive element with mouse-tracking radial glow
.glass-input     form input with glass styling
.btn-glass       glass button base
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
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(
    circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
    rgba(255,255,255,0.08) 0%,
    transparent 60%
  );
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
  border-radius: inherit;
}
.glass-wet:hover::after { opacity: 1; }
```

Mouse tracking script (add to both layout files):
```ts
useEffect(() => {
  const handler = (e: MouseEvent) => {
    document.querySelectorAll<HTMLElement>('.glass-wet').forEach((el) => {
      const rect = el.getBoundingClientRect()
      el.style.setProperty('--mouse-x', `${((e.clientX - rect.left) / rect.width) * 100}%`)
      el.style.setProperty('--mouse-y', `${((e.clientY - rect.top) / rect.height) * 100}%`)
    })
  }
  window.addEventListener('mousemove', handler)
  return () => window.removeEventListener('mousemove', handler)
}, [])
```

### Ambient background — REQUIRED in every layout

`src/components/ui/AmbientBackground.tsx`:
Three fixed, non-interactive radial gradient orbs (blue top-left,
purple bottom-right, teal center) that create the depth making glass
surfaces readable. Without this, surfaces look flat on black.

```tsx
export function AmbientBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10" aria-hidden>
      <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(99,179,237,0.07) 0%, transparent 70%)' }} />
      <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(167,139,250,0.06) 0%, transparent 70%)' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] rounded-full"
        style={{ background: 'radial-gradient(ellipse, rgba(45,212,191,0.03) 0%, transparent 70%)' }} />
    </div>
  )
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

```
Nouveau / Backlog  rgba(255,255,255,0.30)  neutral glass
En cours           rgba(99,179,237,0.75)   blue
À tester           rgba(251,191,36,0.75)   amber
Terminé            rgba(52,211,153,0.75)   teal
Annulé / Perdu     rgba(248,113,113,0.75)  red
Urgente            rgba(248,113,113,0.90)  red with glow
```

### Component patterns

**Stat card (KPI)**:
glass-card + glass-wet / label-muted / heading-display (28px) / trend dot

**Kanban column**:
glass-strong panel / heading-section + count badge / flex-col gap-3 of glass-card tickets

**Sidebar**:
glass-strong 220px / Syne logo + glow dot / nav-items / glass-divider / user badge

**Modal**:
backdrop rgba(0,0,0,0.7) + blur(8px) / glass-strong panel rounded-2xl max-w-lg

**Table**:
glass panel / thead with label-muted / tbody rows with hover glass-bg-hover /
no hard borders between rows, use opacity-5 dividers

---

## Architecture

### Route groups
- `(admin)` — Supabase Auth email/password
- `(portal)` — Supabase Auth magic link only

### Server-side only DB calls
Server Components + Server Actions exclusively.
Never expose service role key to client.

### Types
Generate via CLI, never write manually:
```bash
supabase gen types typescript --project-id YOUR_ID > src/lib/supabase/types.ts
```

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

create table projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade,
  name text not null,
  status text default 'Pourparlers',
  type text, billing_type text, budget numeric(10,2),
  mvp_date date, mep_date date,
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
  status text default 'En attente',
  issued_at date, paid_at date,
  created_at timestamptz default now()
);

create table prospects (
  id uuid primary key default gen_random_uuid(),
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
```

RLS enabled on all tables. Portal users: rows where email matches contacts.email only.

---

## File structure

```
src/
  app/
    (admin)/
      layout.tsx
      dashboard/page.tsx
      crm/page.tsx + [id]/page.tsx
      contacts/page.tsx
      prospection/page.tsx
      projects/page.tsx + [id]/page.tsx
      tickets/page.tsx
      tasks/page.tsx
      finances/page.tsx
      side-projects/page.tsx + new/page.tsx
    (portal)/
      layout.tsx
      portal/page.tsx
      portal/dashboard/page.tsx
      portal/submit/page.tsx
      portal/tickets/page.tsx + [id]/page.tsx
      portal/projects/page.tsx
      portal/new-project/page.tsx
    api/auth/callback/route.ts
  components/
    admin/
    portal/
    ui/
      AmbientBackground.tsx     ← required in every layout
  lib/
    supabase/client.ts + server.ts + types.ts
    email/resend.ts
  types/index.ts
```

---

## Admin modules

**CRM**: client list (status, revenue, last contact) + client detail tabs
**Prospection**: kanban pipeline, auto-create client on Gagné
**Projects**: list + detail with tickets/tasks/finances
**Tickets**: kanban + table toggle, scope badge
**Tasks**: per-project, P0–P3, inline edit
**Finances**: recharts monthly revenue, per-client breakdown
**Side-projects wizard**: 8-step form (Type→Niche→Context→Idea→Stack→Model→Priority→Resources)

---

## Client portal flows

**/portal/submit**:
email → lookup contact → filter active projects → form → insert ticket → Resend emails → confirmation

**/portal/new-project**:
brief form → insert lead_request + prospect (Nouveau lead)

---

## Coding conventions

- Server Actions over API routes
- No `use client` unless required
- shadcn/ui always with glassmorphism override
- French UI — all labels in French
- Zod for server-side form validation
- Error boundaries on all major sections

---

## Build phases (confirm between each)

1. Foundation: setup + design system + Supabase schema + auth layouts
2. Admin: CRM (clients + contacts CRUD)
3. Admin: Projects CRUD
4. Admin: Tickets kanban + Tasks
5. Portal: submit ticket + history + Resend emails
6. Admin: Prospection + Finances + Side-projects wizard
7. Portal: new-project request form
8. Migration script: Notion API → Supabase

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

---

## Notion migration IDs

```
Clients:   32746f8b-79cf-808a-bcb9-000b8a6831b3
Contacts:  32746f8b-79cf-808a-bbac-000bbf453c74
Projects:  32746f8b-79cf-80ab-896c-000b1fbc13b5
Tickets:   32746f8b-79cf-8005-a071-000b90dadf6f
Tasks:     32746f8b-79cf-80b3-bbb9-000b8b45a08c
Finances:  32846f8b-79cf-800c-bf3a-000b7481b8c2
```