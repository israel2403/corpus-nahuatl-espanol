# Mockups analysis — Corpus Náhuatl–Español

## Scope
- Source: `/home/isra/Projects/master/corpus-nahuatl-spansih/prototype/mockups` (read-only; no mockup files modified).
- Index reconciliation: `INDEX.md` and `INDEX.json` both list 24 screen folders; actual screen directories also total 24. No missing/extra indexed folders. See [screen-inventory.md](./screen-inventory.md).
- Inspection coverage: `code.html` and `DESIGN.md` read for all 24 folders; `screen.png` exists for all 24 but **was not visually inspected** because the current model does not support image input (limitation recorded per screen). Any visual-only claim is marked inferred/unverified.

## Deliverables
- [screen-inventory.md](./screen-inventory.md) — per-screen inventory, role/state, controls, entry/exit, discrepancies, coverage table.
- [general-user.md](./general-user.md) — general/contributor journey, navigation map, screen-by-screen interaction spec.
- [specialized-user.md](./specialized-user.md) — specialist journey, navigation map, screen-by-screen interaction spec.
- [shared-design-and-simulation.md](./shared-design-and-simulation.md) — design system, UI copy, seed data, simulated behavior, local state/reset rules.
- [prototype-acceptance.md](./prototype-acceptance.md) — runnable-by-hand checklists, decision log with reversible defaults.

## Profile journey summaries

### General / contributor (including sign-in and contribution where supported)
1. **Entry**: `iniciar-sesion-01/02` (shared sign-in). Demo routes by credential/role selector to contributor home.
2. **Home**: `bienvenido-colaborador` shows identity, sync summary, quick actions, recent activity.
3. **Capture flow**: `nueva-grabacion-01` (type) → `metadatos-de-audio` (metadata, step 1/2) → `nueva-grabacion-02` (ready) → `nueva-grabacion-04` (recording) → `nueva-grabacion-03` (review/confirm) → `nueva-grabacion-05` (save/delete-confirm modal) → `nueva-grabacion-06` (saved locally). 
4. **Records/sync**: `corpus-nahuatlespanol-01` (registros list/search/filter/play/sync), `corpus-nahuatlespanol-02` (sync pending), `corpus-nahuatlespanol-03` (sync in progress), `detalle-de-registro-01` (detail), `detalle-de-registro-02` (edit metadata).

### Specialized / validator (including review and validation where supported)
1. **Entry**: shared sign-in, demo routes to specialist home.
2. **Home**: `inicio` dashboard with pending/approved/rejected/correction counts and quick access.
3. **Queue**: `pendientes` with search/filter/audio preview.
4. **Review**: `revision-linguistica` (REG-010 detail, audio, linguistic info, tags, approve/request correction/reject actions).
5. **Support screens**: `etiquetado-morfologico` (tag management), `decision-de-validacion-01` (correction request), `decision-de-validacion-02/03` (approval confirmation, identical variants), `decision-de-validacion-04` (rejection reason).
6. **Outcomes**: `validados` list with status filters/search.

## Decisions most likely to affect implementation
| Decision | Impact | Default (reversible) | Evidence |
|---|---|---|---|
| Role routing from sign-in | Determines app entry/shell | Demo role picker or deterministic credentials; no real auth | `iniciar-sesion-01/code.html`, `iniciar-sesion-02/code.html` have no role field |
| Nueva Grabación order | Core contributor flow | Treat as sequential states: 01 type → metadata → 02 ready → 04 recording → 03 review → 05 save/delete modal → 06 saved | Button labels/contexts in `nueva-grabacion-*/code.html`; folder suffixes not used as authority |
| `metadatos-de-audio` placement | Capture data model | Place after type selection, before recording; persist metadata into review/save | `metadatos-de-audio/code.html:139` “Continuar a grabación”, “Paso 1 de 2” |
| Corpus/Registros/Sincronizar relation | Contributor nav | `corpus-nahuatlespanol-01`=Registros tab, `02`=Sincronizar idle/pending, `03`=Sincronizar in-progress state | Bottom nav labels and active states in `corpus-nahuatlespanol-01..03/code.html` |
| Decision validation variants | Specialist validation UX | `decision-de-validacion-01`=correction, `02/03`=approval confirm (dedupe), `04`=rejection | Visible headings/buttons/content in `decision-de-validacion-*/code.html` |
| Shared vs separate fixture data | Cross-demo consistency | Shared read-only seed catalog; local per-demo mutations in memory/sessionStorage; reset on “Reiniciar demo” | No backend; mockups show overlapping IDs/status concepts (`REG-010`, `REG-015`) |
| Screenshot-grounded visual gaps | Fidelity risk | HTML/DESIGN.md are authoritative for this run; mark screenshot-only details unverified | Screenshots present but unreadable by model |