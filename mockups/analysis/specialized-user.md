# Specialized-user prototype spec

## Scope and evidence
- Covers specialist/validator experience supported by mockups: sign-in routing, dashboard, pending queue, linguistic review, morphological tagging, validation decisions, validated records. 
- Sources: `iniciar-sesion-01/02`, `inicio`, `pendientes`, `revision-linguistica`, `etiquetado-morfologico`, `decision-de-validacion-01..04`, `validados`, `DESIGN.md`. Screenshots not visually inspected (model limitation).

## Entry and role routing
- **Entry screen**: shared `iniciar-sesion-01`.
- **Demo auth (proposed, deterministic)**: `especialista@demo.mx` / any non-empty password → `inicio`. Role picker alternative acceptable.
- Same invalid/forgot/create behavior as general spec.

## Navigation map (specialized)
```text
Iniciar sesión
  -> Inicio (dashboard, tab Inicio)
      -> Pendientes (tab Pendientes / CTA)
          -> Revisión Lingüística (REG-010)
              -> Etiquetado Morfológico -> save/back -> Revisión
              -> Aprobar -> Decisión de Validación (02/03 confirm) -> Validados/Pendientes updated
              -> Solicitar corrección -> Decisión de Validación (01) -> Pendientes/Validados updated
              -> Marcar como incorrecto -> Decisión de Validación (04) -> Validados updated
      -> Validados (tab Validados)
      -> Perfil (placeholder)
```

## Screen-by-screen interaction spec

| Screen | Key visible controls | Trigger -> outcome | State update | Feedback | Back/cancel/undo |
|---|---|---|---|---|---|
| `inicio` | KPI cards, Revisar registros pendientes, quick access, recent activity, bottom nav | Revisar pendientes/pendientes KPI→`pendientes`. Aprobados/Registros aprobados→`validados` filter approved. Incorrectos→`validados` filter incorrect records. Corrección solicitada→`validados` filter correction. Buscar registros→`pendientes` with search focus (proposed). | Read-only dashboard aggregates from record store. | Press scale, nav active. | No back at root tab; logout via Perfil. |
| `pendientes` | Search, filter chips, audio play, record cards, bottom nav | Search/filter client-side (implemented). Play one at a time (implemented). Card tap→`revision-linguistica` for selected record. | `ui.pendingFilter/search`, selected record id. | Empty state (implemented). | Back/tab nav; filters persist during session (proposed). |
| `revision-linguistica` | Back, play, tag remove/add, Aprobar, Solicitar corrección, Marcar como incorrecto | Play sim (implemented). Add tag inserts sample tag (implemented) or open `etiquetado-morfologico`. Remove tag updates local draft. Aprobar→`decision-de-validacion-02` (canonical; 03 duplicate). Solicitar corrección→`decision-de-validacion-01`. Marcar como incorrecto→`decision-de-validacion-04`. | `reviewDraft.tags`, `reviewDraft.decision`. | Toast feedback currently implemented for actions; replace with navigation+state feedback in prototype. | Back→`pendientes`; confirm if unsaved tag edits (proposed). |
| `etiquetado-morfologico` | Back, remove assigned chip, search, clear, toggle available tags, Guardar etiquetas | Toggle/add/remove tags (implemented). Save persists tags to review draft and returns to `revision-linguistica`. | `reviewDraft.tags`. | Selected count badge, save button state “¡Etiquetas guardadas!” (implemented). | Back discards unsaved changes? Proposed: confirm if dirty; otherwise return. |
| `decision-de-validacion-01` | Checklist, observations, Enviar solicitud de corrección, Cancelar | Checklist toggles and count (implemented). Char count (implemented). Submit requires >=1 checklist item or observation (proposed validation). On submit: set record status `Corrección solicitada`, store reason/notes, route to `pendientes` or `validados` with toast. | `record.status='Corrección solicitada'`, `record.correctionRequest`, audit entry. | Toast currently “Solicitud enviada…”; use success banner then navigate. | Cancel→back to review without state change. |
| `decision-de-validacion-02` | Confirmar aprobación, Cancelar | Confirm sets approved, keeps tags (implemented visual state). In prototype, persist and route to `validados` or next pending. Cancel closes modal/returns review. | `record.status='Aprobado'`, `record.validatedAt`, audit entry. | Button changes to approved state (implemented). | Cancel returns with no mutation. |
| `decision-de-validacion-03` | Same as 02 | Same as 02; treat as duplicate asset, not separate route. | Same. | Same. | Same. |
| `decision-de-validacion-04` | Reason radios, observations, Confirmar como incorrecto, Cancelar | Radio selection (implemented). Confirm requires selected reason (has default selected in mockup; keep required). Persist the incorrect status, route to `validados`/`pendientes`. | `record.status='Incorrecto'`, `record.reason`, `record.observations`, audit entry. | Confirm button visual change (implemented); add toast/navigation. | Cancel→review. |
| `validados` | Search, clear, filter tabs, record cards, reset empty state, bottom nav | Search/filter client-side (implemented). Reset shows all (implemented). Card tap opens read-only detail modal or navigates to review detail in read-only mode (proposed). | `ui.validatedFilter/search`. | Empty state (implemented). | Tab nav; filters/session preserved. |

## Gaps and proposed demo decisions
- **Decision screens use inconsistent sample records** (`REG-010` vs `K'iche' #0418`): in prototype, bind decision screens to currently selected record from review queue. Marked demo decision.
- **Approval/incorrect status/correction currently only visual/toast**: must update shared record store and affected lists.
- **No explicit specialist record detail route**: reuse `revision-linguistica` in read-only mode for validated items, or add detail modal.
- **Tag taxonomy mismatch** between review and tagging screen: unify into one canonical tag list in seed data.
- **State reset/reload**: same as general; demo mutations persist in sessionStorage until “Reiniciar demo”.
## Interactive prototype behavior

The current specialist demo groups three takes under each sample word or phrase. It stores validation decisions and correction requests per take. The group is **Completo** with three correct takes, **Parcial** with one or two, **Pendiente de validación** with zero correct and at least one pending, and **Incorrecto** with all three marked incorrect. **Pendientes** includes any group with takes awaiting review. **Validados** shows group results and can filter for groups containing a correction request. A request can only be sent from the individual incorrect take.
