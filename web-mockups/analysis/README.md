# Web mockups analysis — Corpus Náhuatl–Español admin console

## Scope
- Source: `/home/isra/Projects/master/corpus-nahuatl-spansih/prototype/web-mockups` (read-only; source ZIPs and screen folders unchanged).
- Index reconciliation: `INDEX.md` and `INDEX.json` list the same 11 folders, and exactly 11 screen directories exist. No missing or extra indexed folder. See [screen-inventory.md](./screen-inventory.md).
- Inspection coverage: `code.html` and `DESIGN.md` read for all 11 folders; `screen.png` exists for all 11 but **was not visually inspected** because the current model does not support image input. Screenshot-only claims are marked inferred/unverified.
- These mockups are a **desktop administration console**, not the mobile general/specialized app in `../mockups`. They share the same brand, design tokens, and fictional corpus, but expose back-office operations: users, specialists, corpus records, validation oversight, catalogs, imports, audit, and system configuration.
- Because the console has no sign-in screen, `general-user.md` documents the **administrator/operator journey** and `specialized-user.md` documents the **linguistic-specialist governance journey** that the console supports. The specialist's actual audio-review/dictation workflow lives in `../mockups` and is referenced, not duplicated here.

## Deliverables
- [screen-inventory.md](./screen-inventory.md) — per-screen inventory, role/state, controls, entry/exit, discrepancies, coverage table.
- [general-user.md](./general-user.md) — administrator/operator journey, navigation map, screen-by-screen interaction spec.
- [specialized-user.md](./specialized-user.md) — specialist/validator governance journey, navigation map, screen-by-screen interaction spec.
- [shared-design-and-simulation.md](./shared-design-and-simulation.md) — design system, Spanish/Náhuatl copy, seed data, simulated behavior, local state/reset rules.
- [prototype-acceptance.md](./prototype-acceptance.md) — runnable-by-hand checklists, decision log with reversible defaults.

## Profile journey summaries

### Administrator / operator (primary console user)
1. **Entry**: `panel-administracion` (global dashboard) or deep link to any screen; the shell is always present.
2. **Identity and access**: `directorio-usuarios` (directory, roles, user drawer), `gestion-especialistas` (specialist roster, invite/load balance), `especialistas-acreditados` (accreditation cards and specialist drawer), `ficha-especialista` (single specialist profile and role revocation).
3. **Corpus operations**: `registros-corpus` (filterable master table + record drawer), `seguimiento-validaciones` (validation SLAs, queue reassignment), `gestion-catalogos` (labels/taxonomies and merge tool).
4. **Ingestion and traceability**: `importaciones-datos` (batch provenance table + ingest wizard), `bitacora-auditoria` (immutable event log + diff modal).
5. **Platform policy**: `configuracion-plataforma` (RBAC matrix, preservation policies, languages, topology, integration log).

### Linguistic specialist / validator (governance surfaces in this console)
1. **Entry**: `gestion-especialistas` → `ficha-especialista`, or `especialistas-acreditados` → specialist drawer.
2. **Workload and profile**: inspect assigned variants, pending queue, approvals/rejections, availability; reassign or revoke with audit.
3. **Validation oversight**: `seguimiento-validaciones` shows throughput, aging, unassigned entries, and audited reassignment; `gestion-catalogos` shows canonical labels and specialty attribution.
4. **Read-only role view**: configuration RBAC and audit detail explain what specialists can and cannot do. Actual per-record review/approve/reject screens are outside this web set; use `../mockups/analysis/specialized-user.md` for that flow.

## Decisions most likely to affect implementation
| Decision | Impact | Default (reversible) | Evidence |
|---|---|---|---|
| Console as a separate prototype from the mobile demos | Product scope and routing | Build a desktop admin console; keep `../mockups` as the mobile app; share fixtures/design tokens | All 11 screens use a sidebar/header dashboard shell, not bottom-nav mobile frames |
| Canonical entry screen | First route, demo reset target | `panel-administracion`; no auth gate in the mockups; optional demo role switcher | No sign-in screen in this set; `panel-administracion/code.html:12` |
| Specialist domain split across three screens | Navigation and data shape | `gestion-especialistas` = roster/management; `especialistas-acreditados` = accreditation view; `ficha-especialista` = one profile; route from table/card to profile | Repeated specialist names/data across those folders |
| Initial modal/drawer visibility bugs | First-paint fidelity | Open modals/drawers **closed** by default; open on explicit action | `ficha-especialista` revoke modal and `especialistas-acreditados` invite modal are visible on load, while their JS assumes hidden |
| Selection-driven drawers | Detail fidelity | Bind drawer content to the selected row/card, not only the title | `registros-corpus` `highlightRow` only updates the drawer title (`registros-corpus/code.html:725`) |
| Static tab bars and charts | Interaction completeness | Implement client-side tabs/filters; treat charts as static SVG/CSS until a chart library is chosen | `configuracion-plataforma` tabs have no handlers; `panel-administracion` charts are static |
| Role-based access | Demo permissions | Admin sees all; specialist sees validation/corpus/catalog permissions; collaborator hidden from admin console | RBAC matrix in `configuracion-plataforma/code.html` (Capacidad Operativa table) |
| Shared vs separate fixture data | Cross-screen consistency | One seed catalog shared by all admin screens; per-session mutations; explicit reset | Overlapping REC/NAH/ESP IDs and names across screens, with conflicting aliases |
| Screenshot-grounded visual gaps | Fidelity risk | Treat `code.html` + `DESIGN.md` as authoritative; mark screenshot-only details unverified | `screen.png` present but unreadable by this model |

## Most consequential unresolved items
1. **Specialist identity conflicts**: `Dr. Tizoc Hernández` (profile/audit) vs `Dr. Tizoc Hernández Gómez` (record); `Dra. Citlali Mendoza` (validation) vs `Mtra. Citlali Tlacuilo` (accreditation); `Dr. Arcos` vs `Dr. Emilio Arcos` vs `Dr. Arcos Morales`. Resolve with one fixture registry and explicit aliases.
2. **Whether the admin console should include the actual specialist review screens** or link to the mobile prototype. The current web set only supports oversight, not dictation.
3. **Persistence model**: mockups are static/Alpine-free HTML with small inline scripts; the prototype needs a shared store for RBAC, reassignments, imports, catalog merges, and audit entries.
