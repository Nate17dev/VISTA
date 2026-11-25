# UI Reference Analysis

Source: `C:\Users\mugil\Downloads\Vista Reference` — 14 files, all inspected individually (none skipped,
none assumed). Several VISTA pages have **two** alternate reference concepts; both are documented, and the
implementation plan (`UI_IMPLEMENTATION_MATRIX.md`) says which elements of each were kept.

All 14 share: near-black canvas (`#05070a`-ish), a single accent (cyan/teal in most, warm orange in the two
`.jpeg` "dark-warm" originals), Geist-style sans for body text and a monospace face for IDs/metrics/labels,
2xs/xs uppercase tracked section labels, thin 1px hairline borders, and the repeated disclosure
"illustrative demo workspace · not live data" on every panel that shows invented numbers. That disclosure is
the single most important design detail: **the references themselves draw a hard line between the chrome
(real, implementable) and the demo numbers inside it (illustrative, never to be copied as real intelligence)**.

---

## 1. `Activity.jpeg` — Activity / Audit

- **Layout**: full-bleed top panel ("Causality Arcs") spanning the content width, a 4-lane swimlane
  (Scan/Findings/AI/Remediation) under a time axis, a right-side detail drawer for the selected event's
  causal chain, and a conventional filterable event table below.
- **Visual hierarchy**: the arc graph is the hero; the table is secondary evidence, consistent with the rest
  of the app's "flagship panel + table" rhythm already used elsewhere.
- **Color palette**: cyan arcs on near-black, severity-colored lane blips (red=finding, purple=AI, green=
  remediation/verify, teal=scan), amber highlight ring for the selected event's causal chain.
- **Typography**: arc labels in small caps mono ("SC-0142 start", "VERIFY_FAILED"); the right panel uses a
  bold sans headline ("Verified · finding closed") over a mono timestamp/ID.
- **Visualization**: event dots on a time axis; a curved SVG arc is drawn between any two events where one
  caused the other; hovering/selecting an event highlights its full causal chain (a literal path through the
  arcs) and lists it as a numbered sequence in the side panel.
- **Interactive elements**: category pills (All/Findings/AI/Remediation/Failures) that filter which arcs
  render; a draggable/selectable window on the swimlane; "Open finding"/"Open scan" from the detail panel;
  live/pause toggle; CSV export.
- **Design details worth keeping**: the "7-event causal chain" list format (icon + label + timestamp) is a
  clean way to answer "how did we get here" and maps directly onto `Event.ref_id`/`ref_type`, which VISTA's
  audit log already has.
- **Directly implementable**: the event table, filters, live/pause, CSV export — already exist.
- **Must be adapted**: VISTA's `Event` model does not store a "caused by" edge between events — only
  `ref_type`/`ref_id` (what record an event is about). A real causality graph needs real causal edges, not
  invented ones. Adaptation used: group events that share a `ref_id` (same scan, same finding, same
  remediation) into one lane/chain, and derive "what led to what" from their natural sequence within that
  group (e.g., `proposed → approved → applied → verify started → verify result` is already a true sequence
  VISTA enforces) rather than drawing an AI-guessed arc between unrelated events.

## 2. `Assest.jpeg` — Assets ("Asset City")

- **Layout**: isometric 3D "city" center stage (towers grouped into subnet "districts" on a grid floor),
  top strip of 4 KPI tiles, a detail panel on the right for the selected asset, and a sortable table below.
- **Visual hierarchy**: the skyline is the hero; red/tall towers draw the eye first (worst risk), which is
  the intended reading order (fix the tallest red tower first).
- **Palette**: tower color = risk band (red ≥75, orange 60-74, yellow 40-59, blue <40); a small glowing
  "beacon" dot on internet-facing towers; subnet floors are labelled, dimly lit planes.
- **Visualization**: 3D bar chart in disguise — height = risk score, color = risk band, a halo/beacon flags
  internet exposure, position = subnet grouping.
- **Interactive elements**: click a tower → right panel updates with score breakdown bars ("why this score"),
  services, linked vulnerabilities; "Scan asset" / "View on graph" actions; City/Table/By-risk view switch.
- **Directly implementable**: every number shown (risk score, services, linked CVEs, authorization) maps
  onto real `Asset`/`Finding` fields VISTA already has.
- **Must be adapted**: true 3D (perspective, lighting, a city "camera") needs a 3D engine (three.js/WebGL) —
  a new, heavy dependency this project has deliberately avoided everywhere else (stdlib-only backend, no
  chart library beyond `recharts` on the frontend). Adaptation used: an **isometric-styled 2D SVG** treatment
  (fixed isometric projection, no camera/rotation) that keeps the reading order (tall + red = urgent,
  grouped by subnet, beacon = internet-facing) without a 3D runtime.

## 3. `vista-preview-06-assets.png` — Assets ("Asset Galaxy", alternate concept)

- **Layout**: force-directed cluster of spheres grouped into labelled orbits (Web tier, Network, File
  servers, Databases, Endpoints, Unknown), KPI strip, right detail panel, table below — same chrome as #2,
  different hero visualization.
- **Visualization**: sphere size = business criticality, ring color = worst open severity, faded nodes =
  not scanned recently, thin lines = dependency/communication edges between assets.
- **What's different from the city concept**: this groups by *role* rather than *subnet*, and shows
  *relationships* (edges) between assets rather than a flat grid — closer to "attack surface" thinking.
  VISTA already has an Attack Surface page with a node/edge graph; this reference is really describing that
  page's visual language applied to the Assets list.
- **Directly implementable**: criticality/severity/last-scanned/role are all real fields.
- **Must be adapted**: asset-to-asset "dependency" edges (e.g. `web-01 → db-01`) are not data VISTA
  collects (it has no network-flow or config-dependency scanner); drawing them would be fabrication.
  Adaptation used: show edges VISTA *can* prove — shared open findings/CVE, or same subnet exposure — not
  invented dependencies, and label the edge with what makes it real.
- **Decision**: since this and `Assest.jpeg` are two takes on one page, the implementation combines the
  city's "fix the tallest red thing" clarity with the galaxy's "group by role, not just subnet" option as a
  view toggle, rather than building two competing Assets pages.

## 4. `Scanning.jpeg` — Scan Center ("Radar")

- **Layout**: central radar-style hero (concentric rings, one per engine), a stage tracker (Recon→Scan→
  Normalize→…→Report) under it, 2×3 per-engine percent cards, a live scanner log, and a queue panel.
- **Visualization**: each ring = one scanner engine, ring sweep/fill = percent complete, colored blips on a
  ring = findings (by severity) at the moment they're reported, dashed ring = engine unavailable.
- **Directly implementable**: every number (percent, findings so far, queue, live log lines) is already
  tracked per-job in `ScanJob.progress`/`findings_count`/the SSE-less polling the app already does.
- **Must be adapted**: nothing conceptually fabricated here — this is real per-engine progress, just drawn
  as rings instead of progress bars. Pure visualization work, no data gap.

## 5. `scanning 02.jpeg` — Scan Center ("Scan Chamber", alternate concept)

- **Layout**: horizontal "beam chamber" — one lane per engine, a moving beam-head = current progress, small
  pillars along a lane = findings at the position they were found, 3D angled "target" panels for each asset
  being scanned on the right.
- **What's different**: this emphasizes *targets* (which host is being hit right now) over *engines* as the
  primary axis; the radar version emphasizes *engines*. Caption explicitly says "lanes, beams and pillars
  reflect job state, not a timer" — i.e. position must be driven by real percent/counts, never by elapsed
  time alone (an important honesty constraint to carry into the build).
- **Directly implementable**: same underlying data as #4 (per-job percent, findings, target).
- **Decision**: build the radar version as the primary live-scan visualization (it reads more clearly at
  small size and fits the existing `LiveScan` card's width), and keep the "lanes reflect job state, not a
  timer" principle as a hard rule for the implementation regardless of which visual metaphor is used.

## 6. `Vulnerabilities.jpeg` — Vulnerabilities ("Terrain")

- **Layout**: severity/CVSS filter chips, a scatter "terrain" as the hero (x = reachability/exposure, y =
  CVSS, bubble size = asset value, a dashed "FIX FIRST · P1 ZONE" region top-right), detail panel, ranked
  table below.
- **Visualization**: this is a bubble/scatter chart — directly buildable with `recharts`'s `ScatterChart`,
  no custom SVG engine needed.
- **Directly implementable**: CVSS and exposure (internet-facing vs internal) are both real fields; "asset
  value" would need a stand-in since VISTA has no asset-value field — exposure + environment (prod/staging/
  lab) is the closest real proxy and is what's used.
- **Must be adapted**: "EPSS" (exploit prediction score) shown on the paired reference (#7) is a real public
  feed (FIRST.org) VISTA does not currently integrate — out of scope for this pass, documented as deferred,
  not fabricated as a random number.

## 7. `vista-preview-07-vulnerabilities_1.png` — Vulnerabilities ("Priority Wheel", alternate concept)

- **Layout**: a radial bar chart ("Priority Wheel": clockwise from 12 o'clock = rank order, spoke length =
  CVSS, color = severity) as the hero, replacing the scatter terrain; same detail panel and table.
- **Visual hierarchy**: the wheel makes "how many things are open and how bad" readable at a glance (a
  single number in the center — "23 open findings"); the terrain chart instead makes "which finding is both
  severe AND exposed" readable. They answer different questions.
- **Decision**: implement **both**, as a tab/toggle on the existing Vulnerabilities register (matching the
  page's existing Register/Priority-queue tab pattern) — "Terrain" and "Priority wheel" are two lenses on
  the same real finding list, not a replacement of one by the other.
- **Directly implementable**: rank, CVSS, severity, internet-facing, tier are all real.

## 8. `AI analysis.jpeg` — AI Analysis ("Evidence Stack")

- **Layout**: a 3-layer isometric "stack" (L1 Scanner evidence → L2 AI reasoning → L3 Impact) with labelled
  nodes and dashed/solid/dotted edges meaning observed vs. AI-inferred vs. speculative; a CIA triangle gauge
  (Confidentiality/Integrity/Availability) bottom-left; claims↔evidence list, potential-impact panel,
  recommendation panel below.
- **Visual hierarchy**: the single most important idea in this reference is the **edge-style legend**
  ("observed" solid cyan / "AI inference" dashed purple / "speculative" dotted orange) — it is the same
  "never blend AI output with scanner fact" principle the existing AI Analyst page already enforces in text
  form (`has_ai_analysis`, separate `ai_cvss_*` fields, "evidence_conclusive" badge); this reference just
  asks for it as a diagram instead of prose.
- **Directly implementable**: the claims↔evidence list, the "not claimed" disclaimer, and the CIA triangle
  (confidentiality/integrity/availability are literally the three CVSS impact metrics VISTA already stores)
  are all buildable from the existing `Analysis` schema (`evidence_facts`, `evidence_conclusive`, and the
  stored/validated CVSS vector's C/I/A letters).
- **Must be adapted**: the AI schema does not currently return a *numbered, multi-step attack chain* (steps
  1-4 with per-step evidence) — only a flat `evidence_facts` list and prose fields. Building the literal
  4-node pathway diagram would require changing the AI provider's response schema and prompt (a backend
  change, not styling) to ask the model for a structured `steps[]` with `{title, evidence_ids, inferred}`.
  That is a real, scoped backend change and is tracked as its own item in the implementation matrix, not
  silently faked with hardcoded step counts.

## 9. `AI analysi.jpeg` — AI Analysis ("Attack Scenario", alternate concept)

- **Layout**: the same CIA triangle and claims/evidence/recommendation panels as #8, but the hero is a
  horizontal 4-step pathway (Initial access → Code execution → Lateral movement → Impact) with a curved
  threat-colored line (orange→red) connecting numbered nodes, each annotated with one plain-language
  sentence and linked to the scanner evidence string below it.
- **What's different from #8**: this is the same "attack scenario" concept as the 3-layer stack, drawn as a
  left-to-right kill-chain instead of a 3-layer stack — easier to read, same data requirement (a structured
  step list from the model).
- **Decision**: of the two, implement the horizontal kill-chain (#9) if/when the structured-steps schema
  change is made, since it is more compact and reads better at the finding-detail panel's actual width; the
  3-layer stack's main *idea* (the solid/dashed/dotted evidence-vs-inference legend) is kept and applied to
  whichever diagram ships.

## 10. `Settings.jpeg` — Settings ("Service Orbit")

- **Layout**: left section nav (unchanged from the existing app), an orbital "Service Orbit" map as the
  hero (concentric trust rings, nodes = scanners/backend/AI provider, color = last check result), AI
  provider config panel on the right, three real status tables below (Scanners / Authorized targets /
  Safety toggles).
- **Visualization**: nodes positioned by *trust distance from VISTA core* (not a free-form graph) — internal
  services (Flask backend, local database) sit on an inner ring, external/untrusted ones (NVIDIA NIM) sit on
  an outer, visually separated ring with a dashed connector, and a "Demo workspace — isolated, no link to
  live data" node sits off to the side with a red "✕" broken link — a genuinely useful way to show VISTA's
  actual security boundary (demo data never touches the live DB), which the app enforces today but only
  explains in text.
- **Directly implementable**: every node's state (ready/needs attention/unavailable) is real VAOC/scanner
  data already on the page (`OpsToolStatus`, AI config `connected`); the ring = trust distance is a fixed,
  hand-authored layout (scanners always inner-trusted, AI provider always outer/external), not computed from
  anything invented.
- **Must be adapted**: nothing fabricated — this is a relayout of real status data already shown as a list.

## 11. `vista-preview-03-settings.png` — Settings (near-duplicate of #10)

Same orbital concept, slightly refined crop/spacing; no new design ideas beyond #10. Treated as one
reference, not two separate implementations.

## 12. `vista-premium-08-reports-v3.png` — Reports ("Severity Donut")

- **Layout**: report history list, a flat PDF front-page preview card, a "Severity → Asset" two-ring donut
  chart (outer ring = severity, inner = asset) top-right, export-format and section toggles below.
- **Visualization**: a nested donut — directly buildable with `recharts`'s `PieChart` (two `Pie`s at
  different radii), using the same severity counts the Dashboard and Scan-detail pages already compute.
- **Directly implementable**: entirely — severity counts, open findings, verified-fixed counts, report
  history are all real fields the `reporting/builder.py` summary already returns.

## 13. `vista-preview-08-reports_1.png` — Reports ("Exploded Deck", alternate concept)

- **Layout**: the hero replaces the donut with an "exploded" isometric stack of the report's own page
  sections (Cover/Executive summary/Scope/Findings/AI analysis/Remediation), each drawn as a translucent
  card, with colored lines tracing which stored record (a scan, a set of findings, AI analyses, the audit
  log) feeds which section — directly visualizing the report's own "every section says what it was built
  from" promise that `reporting/builder.py` already keeps in the data, just not in a diagram.
- **Directly implementable**: the section list and their data sources are exactly what `builder.py` already
  returns (`scan`, `findings`, `ai_analysis` per finding, `remediation_summary`, `timeline`).
- **Decision**: implement the donut (#12) as the primary Reports visualization (clear, low-risk, immediately
  buildable with `recharts`) and treat the exploded-deck idea as a `deferred` stretch item — it is a bespoke
  multi-card isometric layout with connecting lines, materially bigger than the other visualizations here,
  and the donut already satisfies "visualize the report" without it.

## 14. `vista-preview-05-reconnaissance.png` — Reconnaissance (new page)

- **Layout**: a "Hilbert-curve" address-space map (the /16 drawn as nested blocks so that network-adjacent
  ranges stay visually adjacent), a minimap of the whole range, a discovery-stage tracker (Host discovery →
  Port scan → Service/version → OS fingerprint), a selected-block detail panel, and a discovered-hosts table.
- **Why this is different from every other reference**: VISTA has **no Reconnaissance page or backend
  concept today**. The architecture audit (session 1) already noted "Reconnaissance (DNS, subdomains, tech
  fingerprinting), geographic intel — absent." This is not a restyle of an existing page; it is a new
  feature end to end.
- **Directly implementable**: none of the chrome exists yet; nothing to reuse except the shell/nav pattern.
- **Must be adapted**: the real data VISTA has that's closest to "reconnaissance" is Nmap's own port/host
  discovery output, which today is only surfaced per-scan (`Scan.open_ports`, per-finding `host`/`port`),
  not aggregated across a subnet as a standalone sweep. Building the literal Hilbert-curve block map with
  "sweep start," per-block authorization state, and an "add range" workflow would mean: (a) a new backend
  concept of an address range/CIDR sweep independent of a single asset's scan, and (b) a new authorization
  model for *ranges* rather than individual assets (VISTA's authorization is per-`Asset` host today, not per
  range) — a real architecture change, not a visualization. **Decision: documented as deferred** rather than
  built this pass with placeholder/fabricated host data, which the brief explicitly forbids ("avoid
  fabricated vulnerabilities, assets, scan results"). If pursued later it is new backend work first, UI
  second.

---

## Cross-cutting findings

- **Palette**: the `.jpeg` originals use a warm amber/orange accent (`#f0682a`-ish, matching VISTA's actual
  shipped Tailwind accent today — confirmed in `tailwind.config`); the `.png` previews use a cooler cyan/
  teal accent. Since the running app's design tokens are already the warm palette, the warm originals are
  the ones to match exactly; the cooler `.png` set is read for layout/visualization ideas only, not colors.
- **The "not live data" discipline**: every reference bakes in a visible admission when its numbers are
  invented. That is itself a design requirement VISTA must keep: any genuinely illustrative/sample content
  shipped in the real app (there should be very little, ideally none for data visualizations) must carry the
  same explicit label — never presented as real.
- **No new heavy dependencies**: nothing here requires three.js, d3, or a WebGL canvas to build a faithful,
  functional equivalent — `recharts` (already a dependency) covers the scatter/radial/donut charts, and the
  isometric/orbital/radar layouts are hand-rolled SVG, consistent with how `ScanPipeline`, `SecurityScore`
  and `SeverityStrip` are already built in this codebase.
