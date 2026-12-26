<div align="center">

# DHiS EduCloud — Education ERP

**A complete, responsive, UI-only ERP console for education institutes.**
Admissions · Academics · Learning · Finance · Operations · Engagement · Analytics

Built by [DigiHelp IT Services (DHiS)](https://digihelpitservices.com) · powered by DHIS Web LLP

</div>

---

## What this is

EduCloud is a **front-end-complete** enterprise ERP for schools, colleges, coaching institutes
and skilling academies. Every module is fully interactive — create, read, update, delete, filter,
sort, paginate, export — but there is **no backend**. All data lives in the browser's
`localStorage`, seeded once with a realistic demo dataset of ~5,000 records.

That makes it ideal as a product demo, a UI reference implementation, or the front-end half of a
real ERP you intend to wire to an API later.

| | |
|---|---|
| **52** application screens | **41** schema-driven CRUD modules |
| **40+** data collections | **12** live report generators |
| **8** role-based personas | **0** backend dependencies |

---

## Feature coverage

<details open>
<summary><strong>Admissions</strong></summary>

- Drag-and-drop enquiry pipeline (New → Contacted → Counselling → Application → Admitted / Lost)
- Lead register with source attribution, lead scoring, counsellor ownership and follow-up dates
- Pipeline value, conversion rate and follow-ups-due metrics
- Touch-friendly stage selector for mobile
</details>

<details open>
<summary><strong>People</strong></summary>

- Student master records — admission no, roll no, program, batch, guardian, category, hostel/transport flags
- Guardian directory with relationship, occupation and income band
- Staff records with department, designation, qualification, employment type and salary
- Department register with heads of department
- Document vault with verification status
</details>

<details open>
<summary><strong>Academics</strong></summary>

- Programs (certificate → postgraduate), batches, subjects and credit mapping
- **Weekly timetable grid** — per batch, click any period to reassign subject or faculty
- **Attendance** — daily marking register, 12-day history matrix, below-threshold risk list, trend charts
- Assignments and student submissions with grading status
- Examination cycles, datesheet with rooms and invigilators
- **Gradebook** — editable marks matrix with live totals, percentage, letter grade and class rank
- Certificate issuance with verification codes
</details>

<details open>
<summary><strong>Learning (LMS)</strong></summary>

- Content library (video, PDF, slides, quizzes, recordings) with views and completion rate
- Live class scheduling across EduCloud Live, Zoom, Meet and Teams
- Course and faculty feedback with average rating and NPS
</details>

<details open>
<summary><strong>Finance</strong></summary>

- **Finance overview** — billing vs collection trend, collection efficiency gauge, receivables ageing buckets, revenue by program, expense mix
- Fee heads with GL codes, and program-wise fee structures with instalment rules
- Invoices with live balances and overdue detection
- Payment receipts across UPI, net banking, card, cash, cheque and DD
- Expense vouchers with approval workflow
- Monthly payroll register
- Scholarships and concessions
</details>

<details open>
<summary><strong>Operations</strong></summary>

- Library catalogue and circulation with fines and overdue tracking
- Inventory and tagged assets with condition and warranty
- Transport routes and fleet with insurance/fitness expiry
- Hostel rooms and room allocation
- Visitor gate-pass log
- Leave requests for staff and students
</details>

<details open>
<summary><strong>Engagement, insights and system</strong></summary>

- Announcements, multi-channel messaging campaigns (Email/SMS/WhatsApp/Push), helpdesk with SLA, events
- Academic calendar aggregating events, exams, live classes and assignment deadlines
- **Report Centre** — 12 operational reports generated live, previewed in-app, exported to CSV
- Immutable audit trail of every write performed in the console
- Users, roles and permissions, integrations catalogue
- **Data Manager** — storage footprint, JSON backup/restore, regenerate or wipe demo data
- Settings — institute profile, academic rules, finance defaults, appearance, localisation
</details>

---

## Product design

- **Role-aware navigation.** Eight personas (Super Admin, Principal, Admissions Officer, Faculty, Accounts Manager, Librarian, Student, Parent). The sidebar, dashboard widgets and available modules change per role. Switch roles any time from the user menu.
- **Responsive at every breakpoint.** Tables become cards below `md`, the sidebar becomes an off-canvas drawer below `lg`, and no screen scrolls horizontally at 390 px.
- **Light and dark themes**, applied before first paint so there is no flash.
- **Command palette** (`⌘K` / `Ctrl K`) searching modules, students, staff and invoices.
- **Accessibility** — semantic landmarks, labelled controls, visible focus rings, `aria-current` navigation, keyboard-navigable palette and dialogs.
- **Indian numbering** — amounts render as ₹ lakh / crore via `Intl.NumberFormat('en-IN')`.

---

## Architecture

```
src/
├─ app/
│  ├─ (app)/            52 authenticated screens (route group + shared shell)
│  ├─ login/            persona-based sign-in
│  └─ layout.tsx        metadata, theme bootstrap, toast provider
├─ components/
│  ├─ shell/            sidebar, topbar, command palette, app shell
│  ├─ crud/             ResourceView, DataTable, RecordForm, field renderers
│  ├─ charts/           hand-rolled SVG line / bar / donut / gauge / sparkline
│  ├─ ui/               buttons, cards, badges, inputs, modals, tabs, toasts
│  └─ Logo.tsx          DHiS identity lockups
└─ lib/
   ├─ schema.ts         41 resource definitions — the single source of truth
   ├─ db.ts             localStorage store, CRUD, audit trail, React bindings
   ├─ seed.ts           deterministic demo dataset generator
   ├─ nav.ts            navigation tree + role-based access control
   ├─ auth.ts           persona session
   ├─ prefs.ts          theme and layout preferences
   └─ brand.ts          DHiS brand tokens
```

### Schema-driven modules

A module is a declaration, not a page. Adding one to `schema.ts` gives you a metric row,
search, filters, column chooser, sortable paginated table, mobile card view, create/edit forms
with validation, a detail view, bulk delete and CSV export:

```ts
{
  key: 'scholarships',
  route: '/finance/scholarships',
  title: 'Scholarships',
  singular: 'Scholarship',
  icon: Award,
  titleField: 'name',
  statusField: 'status',
  fields: [
    f('name', 'Scheme', 'text', { required: true, primary: true }),
    ref('studentId', 'Student', 'students'),
    sel('type', 'Type', ['Merit', 'Need-based', 'Sports', 'Government']),
    f('amount', 'Amount', 'currency'),
  ],
  metrics: [
    { label: 'Awards', kind: 'count' },
    { label: 'Value', kind: 'sum', field: 'amount', format: 'currency' },
  ],
}
```

### Data layer

`lib/db.ts` is a small reactive store over `localStorage`:

- `useCollection(name)` subscribes components via `useSyncExternalStore`
- Mutations (`insert`, `update`, `remove`, `removeMany`, `replaceCollection`) write through and notify
- Every mutation appends to an **audit log** collection
- Changes sync across browser tabs through the `storage` event
- Export/import the whole database as JSON from Data Manager

---

## Running locally

```bash
git clone https://github.com/babloodev/dhis-educloud-erp.git
cd dhis-educloud-erp
npm install
npm run dev          # http://localhost:3000
```

```bash
npm run build        # static export to ./out
npm run typecheck    # tsc --noEmit
```

The build is a fully static export (`output: 'export'`) — deploy `out/` to any static host.

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, static export) |
| Language | TypeScript (strict) |
| UI library | React 19 |
| Styling | Tailwind CSS 3 with a DHiS brand palette |
| Icons | lucide-react |
| Charts | Hand-written SVG — no charting dependency |
| Fonts | Inter, self-hosted via `@fontsource-variable` |
| Persistence | Browser `localStorage` |

Total runtime dependencies: **5**. First-load JS: **~87 kB** shared.

---

## Brand

The palette is sampled directly from the official DHiS wordmark:

| Token | Hex | Use |
|---|---|---|
| DHiS Navy | `#002045` | Sidebar, headings, primary surfaces |
| DHiS Azure | `#24A4EA` | Interactive accents, active states, primary actions |

The wordmark and the "D" monogram are vector traces of the official artwork, inlined as SVG in
`src/components/Logo.tsx` — no image files, crisp at any size, and the navy strokes use
`currentColor` so the same component works on light and dark surfaces. Change those paths and the
values in `src/lib/brand.ts` to re-skin the entire product.

---

## Notes and limitations

- **UI only by design.** No server, no auth, no API. Sign-in picks a persona; it does not authenticate.
- Data is per-browser. Clearing site data removes everything; use Data Manager to export a backup first.
- `localStorage` holds roughly 5 MB. The seeded dataset uses well under 1 MB.
- Institute, student and staff records in the demo are fictional.

---

## License

MIT © 2026 DigiHelp IT Services (DHiS) — see [LICENSE](LICENSE).
