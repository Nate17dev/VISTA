# VISTA — Vulnerability Intelligence & Security Testing Assistant

A desktop security operations console. **This repository is the frontend only**: the
complete UI/UX for an authorized-security-testing platform, running on a bundled demo
dataset. There is no backend, no scanner integration, and nothing in it contacts a
target.

VISTA packages as a standalone Windows application. `VISTA.exe` opens a native window
and goes straight to the console — no browser, no localhost, no `npm` command for the
end user.

---

## What is real and what is not

Everything the interface shows comes from `src/services/mock/`. The hostnames use the
reserved `.internal` demo space, the addresses come from the RFC 5737 documentation
ranges, and every screen that displays figures carries a **Demo data** marker.

- No target is contacted. The "live scan monitor" replays a scripted, descriptive
  transcript on a timer.
- No finding is a real assessment of a real system.
- No scanner is bundled or invoked.
- The scan transcript is deliberately descriptive — it reports what a phase does, never
  how to carry out an attack.

Within that dataset, the surfaces that claim to be analysis are actually computed.
Insight cards, the notification tray, the AI activity timeline and the mean-time-to-
remediate figure are all derived in `insights.service.ts` and `notifications.service.ts`
from the records in the workspace — resolve a finding and the insight changes, approve a
remediation and its notification disappears. Each insight card carries the basis it was
computed from, so the number can be checked rather than taken on trust. System Pulse
reports real local state and says plainly that no backend is connected in this build
instead of showing a green "API online" light.

When a backend arrives, every service in `src/services/` already resolves through a
single transport boundary (`src/services/http.ts`). Point `API_BASE` at a VISTA server,
flip `VISTA_MODE` to `'live'`, and the components are unchanged.

---

## Running it

```bash
npm install
```

**Development** — Vite dev server plus the Electron shell, hot reload in the window:

```bash
npm run dev
```

**Production build** — typecheck, bundle the renderer, compile the main process:

```bash
npm run build
npm start          # launches the packaged-equivalent build in the Electron window
```

**Windows distributables** (run on Windows):

```bash
npm run dist
```

Output lands in `release/`:

| File                    | What it is                                                           |
| ----------------------- | -------------------------------------------------------------------- |
| `VISTA Setup 1.0.0.exe` | NSIS installer — Start Menu entry and desktop shortcut, per-user      |
| `VISTA.exe`             | Portable single executable — double-click, nothing to install         |

`npm run dist:portable` builds only the portable executable.

> Cross-building the Windows targets from macOS or Linux needs Wine. Build on Windows
> and neither the installer nor the portable exe needs anything extra.

---

## Application architecture

```
electron/                 Desktop shell (main process, compiled to CommonJS)
  main.ts                 Window lifecycle, frameless chrome, navigation guards
  preload.ts              The only renderer bridge — contextIsolation, sandboxed
  store.ts                JSON preferences: window geometry, theme, sidebar, motion

src/
  layouts/                Application shell
    TitleBar.tsx          Custom window chrome + version + window controls
    Sidebar.tsx           Collapsible navigation, system status, user block
    TopBar.tsx            Search, notifications, active scan, environment selector
    PageHeader.tsx        Breadcrumb, title, context actions, workflow rail
    CommandPalette.tsx    Ctrl/Cmd-K across findings, assets, scans, reports
    MobileNav.tsx         Drawer (tablet) and bottom bar (phone)
    AppShell.tsx          Composition + reactive background
  pages/                  One file per screen (see the screen list below)
  components/
    ui/                   Buttons, fields, tables, tabs, modals, drawers, toasts…
    charts/               Trend, donut, activity bars, posture gauge, sparkline
    common/               KPI card, filter bar, workflow rail, AI notice, mark
    cursor/               The VISTA pointer
    robot/                VISTA AI — the flying assistant and its chat panel
    background/           Cursor-reactive node field, login network canvas
  hooks/                  useAsync, useCountUp, useScanSimulation, useDesktop,
                          useRobotFlight, useVistaAssistant…
  services/               Transport boundary + one module per API surface
    mock/                 The demo dataset
  types/                  The domain model, shared by every service and screen
  utils/                  Formatting, severity mapping, class joining, pointer state
```

### Screens

| Screen                | Route                       |
| --------------------- | --------------------------- |
| Login                 | shown until a session exists |
| Dashboard             | `/dashboard`                |
| Targets & Assets      | `/targets`                  |
| Add Target            | `/targets/new`              |
| Asset Inventory       | `/assets`                   |
| Asset Detail          | `/assets/:assetId`          |
| Scans                 | `/scans`                    |
| Scan Configuration    | `/scans/configure`          |
| Live Scan Monitor     | `/scans/:scanId`            |
| Vulnerabilities       | `/vulnerabilities`          |
| Vulnerability Detail  | `/vulnerabilities/:id`      |
| VISTA Intelligence    | `/ai`                       |
| Remediation Center    | `/remediation`              |
| Remediation Detail    | `/remediation/:id`          |
| Verification          | `/verification`             |
| Reports               | `/reports`                  |
| Activity & Audit Log  | `/activity`                 |
| Settings              | `/settings/:section`        |

Routing uses `HashRouter` because the packaged application is served over `file://`.

---

## The product spine

Every screen sits somewhere in one loop, and the workflow rail in the page header marks
where:

**Discover → Scan → Analyze → Prioritize → Remediate → Verify → Report**

Verification is what closes it. A remediation is not finished when it ships — it is
re-scanned against the original detection, and the before/after evidence is recorded
whether the fix held or not.

---

## Security UX

These are interface commitments, expressed consistently rather than screen by screen:

- **Authorization gate.** A target cannot be registered without a confirmed
  authorization and a reference. Unauthorized assets show `Unverified` and every scan
  control against them is disabled.
- **Environment labels.** Production, Staging and Lab are visible everywhere and drive
  rate limits, approval requirements and confirmation strength.
- **Role-based access.** The role matrix in Settings states which role may authorize a
  target, start a deep production scan, approve a high-impact remediation, or export
  the audit log.
- **Approval workflow.** High-impact remediation needs a second approver; the
  confirmation asks the operator to type the asset name.
- **Nothing destructive in one click.** `ConfirmDialog` is the single surface for
  consequential actions, and it carries a checklist of consequences — and, for the
  severe ones, a type-to-confirm.
- **Rollback is visible before the change.** Every remediation shows its rollback plan
  alongside its patch, not after the fact.
- **Secrets are never rendered.** API keys show a prefix only; the console cannot
  display or copy a secret, and evidence blocks are stored redacted.
- **Audit logging.** Every consequential action lands in an append-only log with actor,
  role, source IP, session and result.
- **AI output is labelled as a draft, always.** `AiNotice` is the only way that
  statement is made, so it cannot drift between screens. Model output never closes a
  finding, approves a remediation, or changes a severity on its own.

---

## VISTA AI — the flying assistant

There is no chat bubble button in this product. The launcher is a small
futuristic robot that holds station in the lower right, notices the cursor, and
flies into the header of the panel it opens — one continuous object rather than
an icon that swaps for a window.

| Piece | Where |
| ----- | ----- |
| The character (SVG, seven expressions) | `src/components/robot/VistaRobot.tsx` |
| Flight engine (one rAF loop) | `src/hooks/useRobotFlight.ts` |
| Orchestration: phases, docking, a11y | `src/components/robot/RobotAssistant.tsx` |
| Glass chat panel | `src/components/robot/AssistantChat.tsx` |
| Conversation state | `src/hooks/useVistaAssistant.ts` |
| Screen awareness / follow bias | `src/components/robot/context.ts` |

**Flight.** The idle path is four sine waves at unrelated frequencies, so it
takes long enough to repeat that it reads as a thing holding station rather than
an animation looping. A spring chases that path, the robot banks into its own
velocity, six trail nodes lag behind it at decreasing rates, and propulsion
intensity is derived from actual speed.

**Attention.** Within 300px the robot drifts a little toward the cursor and its
eyes track it; it never chases. Blinks fire on an irregular schedule, with an
occasional double blink, because a fixed cadence reads mechanical.

**Expressions.** `idle`, `hover`, `thinking` (squint plus a sweep across the
visor), `typing` (steady pulse), `success`, `error` (amber, fractionally
off-level) and `listening` (halo). They are instrument states, not emotions.

**Follow mode.** Each screen supplies a small bias away from home — toward the
terminal on a live scan, closer and more awake on the Intelligence screen. Never
more than ~130px, and always clamped inside the viewport.

**The conversation** runs through the project's existing `ai.service.chat`
generator: the same service, corpus and streaming the Intelligence screen uses.
The six quick actions map to real prompts that resolve against that corpus, and
screen context rides along so "explain this" means the finding you are looking
at. Thread state lives above the panel, so minimising or closing keeps it.

**Cost.** One rAF loop writing `transform` and three custom properties. No React
state changes while the robot flies, no SVG filter is animated, and the loop
stops entirely when the window is hidden. No new dependency was added — the
character is SVG and the motion is CSS plus that single loop.

**Accessibility.** The robot is a real `<button>` labelled *Open VISTA AI
Assistant*, reachable by Tab, activated by Enter or Space, dismissed by Escape
with focus returned to it. Under `prefers-reduced-motion` (or Settings → Motion →
Reduced) the flight path, trail and pulses are dropped and the robot holds an
almost-still hover; the assistant itself keeps working. It can be switched off
entirely in Settings → General.

---

## The VISTA pointer

A small centre point, a tracking ring that eases behind it, and one trailing echo. It
reads `data-cursor` on whatever is under the pointer:

| Value                 | Behaviour                                          |
| --------------------- | -------------------------------------------------- |
| `data-cursor="action"`   | a control — the ring closes in and brightens     |
| `data-cursor="target"`   | an analysable surface — reticle brackets appear |
| `data-cursor="text"`     | a text field — the ring becomes a caret         |
| `data-cursor="disabled"` | inert — the accent drains out                   |

Click spawns a single ripple; dragging shows crosshair rails. Behind the shell, a canvas
node field brightens the nodes near the pointer and briefly links them, then eases back.

**Performance.** One `requestAnimationFrame` loop writes `transform` and `opacity` and
nothing else — no React state is touched while the pointer moves. The node field idles
its loop out entirely once every node has settled, and wakes on the next movement.
`prefers-reduced-motion` and the Settings toggle both disable it; the system cursor is
hidden only while the custom pointer is actually running, and only for a fine pointer.

---

## Responsive behaviour

Desktop-first, but the tables are rebuilt rather than shrunk. Below `md` every data
table becomes a card list, the audit log becomes expandable rows, the sidebar becomes a
drawer, and a bottom bar carries the five destinations of the daily loop.

---

## Desktop shell notes

- Frameless window with a custom title bar carrying the mark, the product name, the
  build version and the window controls.
- Window size, position and maximised state persist between launches, as do theme,
  sidebar state, motion preference, the pointer toggle and the AI assistant toggle
  (`%APPDATA%/VISTA/vista-preferences.json`).
- Single instance: launching again focuses the existing window.
- `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`. The preload
  exposes exactly three namespaces — window controls, preferences, app info.
- Navigation is pinned to the bundled files. External links open in the user's own
  browser through the OS; the app window itself never navigates away.
- Startup: `VISTA.exe` → initialization → security environment check → console, with a
  loading screen that hands off as soon as the last step lands.

---

## API surface the frontend expects

```
/api/auth            /api/assets          /api/scans           /api/vulnerabilities
/api/ai              /api/remediation     /api/verification    /api/reports
/api/activity        /api/settings
```

Every path is declared in `ENDPOINTS` in `src/services/http.ts`, and the TypeScript
shapes for `User`, `Asset`, `Scan`, `Finding`, `AIAnalysis`, `Remediation`,
`Verification`, `Report` and `ActivityLog` live in `src/types/index.ts`.

---

## Scripts

| Script                   | What it does                                      |
| ------------------------ | ------------------------------------------------- |
| `npm run dev`            | Vite + Electron with hot reload                   |
| `npm run typecheck`      | `tsc --noEmit` over the renderer                  |
| `npm run build`          | typecheck + renderer bundle + main process        |
| `npm start`              | build, then open the Electron window              |
| `npm run dist`           | build + NSIS installer and portable exe           |
| `npm run dist:portable`  | build + portable exe only                         |

---

## Legal note

VISTA is designed for **authorized** security testing. Scanning a system without the
owner's documented permission is unlawful in most jurisdictions. The authorization gate
in this interface is a deliberate part of the product, not a formality — do not remove
it.
