# Specialized-user prototype spec — linguistic specialist / validator

## Scope and evidence
- Covers the **specialist/validator governance surfaces** available in the web admin console: specialist roster and profile, accreditation, workload/queue oversight, catalog attribution, corpus review access, and audit of role changes.
- Sources: `gestion-especialistas`, `ficha-especialista`, `especialistas-acreditados`, `seguimiento-validaciones`, `gestion-catalogos`, `registros-corpus`, `bitacora-auditoria`, `configuracion-plataforma` (RBAC), `panel-administracion`, `DESIGN.md`. Screenshots not visually inspected (model limitation).
- **Important boundary**: this web set does not contain the specialist's per-record audio player/approve/reject workflow. Those screens are in the mobile mockup set (`../mockups`). This document specifies the console side and proposes link-out/read-only entry points; see `../mockups/analysis/specialized-user.md` for the dictation workflow.

## Entry and role routing
- **Entry screen**: `gestion-especialistas` (roster) or `especialistas-acreditados` (accreditation cards). From either, open a specialist profile/drawer.
- **Demo identity (proposed)**: header role switcher set to `Especialista`; use a seeded specialist such as `Dra. Xóchitl Morales` (Zongolica) or `Mtra. Citlali Tlacuilo` (Zongolica/Huasteca). No real auth.
- **Specialist-visible nav (proposed, per RBAC matrix)**:
  - `Resumen` (own workload summary)
  - `Registros del corpus` (read; specialists may review/annotate, not delete)
  - `Validaciones` (own queue + reassignment requests)
  - `Catálogos` (suggest merges / add tags)
  - `Actividad y auditoría` (own events + decisions)
  - Hidden: `Usuarios`, `Especialistas`, `Importaciones de datos`, `Configuración` (unless the demo explicitly shows an “admin preview”).
- **Admin preview**: administrators can impersonate/view a specialist via the roster `Ver detalle`; keep a persistent “Vista de administrador” banner to avoid confusion.

## Navigation map (specialist governance)
```text
Gestion de especialistas (roster)
  -> Ficha de especialista (ficha-especialista)
      -> Historial de Dictámenes (425)
      -> Cola Pendiente (28)
      -> Grabaciones de Campo (94)
      -> Reasignar pendientes (modal, proposed)
      -> Revocar rol (revoke-modal; successor + notes)
  -> Especialistas Acreditados (especialistas-acreditados)
      -> Specialist drawer (accreditation, jurisdiction, metrics)
      -> Revocar acreditación / Regenerar PIN / Asignar Corpus
  -> Seguimiento de validaciones (seguimiento-validaciones)
      -> Reasignación Administrativa Auditada (reassignModal)
      -> Auto-balance (in place)
  -> Registros del corpus (registros-corpus)
      -> Record drawer (read-only dictamen + provenance)
      -> Open review in mobile prototype (link-out, proposed)
  -> Catálogos (gestion-catalogos)
      -> Etiquetas / variantes
      -> Fusión de etiquetas (suggest/confirm)
  -> Actividad y auditoría (bitacora-auditoria)
      -> Own event detail / diff
  -> Configuración (read-only RBAC summary)
```

## Role and permission model (from RBAC matrix)
| Capability | Administrador | Especialista | Colaborador |
|---|---|---|---|
| Gestión de usuarios y asignación de especialistas | Total | — | — |
| Aprobación y rechazo lingüístico | Auditoría/solo lectura | **Dictamina** | — |
| Creación y fusión de etiquetas dialectales | Total | Sugerencia/edición | — |
| Asignación de etiquetas a registros | Total | **Total** | — |
| Grabación y sincronización de audio | — | **Total** | **Total** |

Implication: the specialist can decide linguistic outcomes and assign tags; the administrator can manage identities and audit but must not rewrite a dictamen. The corpus drawer states this explicitly (`registros-corpus`: “Vista administrativa de solo lectura… no pueden alterar, revocar ni reescribir dictámenes lingüísticos”).

## Screen-by-screen interaction spec

| Screen | Key visible controls | Trigger -> outcome | State update | Feedback | Back/cancel/undo |
|---|---|---|---|---|---|
| `gestion-especialistas` | Search, status, variant chips, roster rows, row menus, invite (admin only) | Search/status/variant filters table (implemented). Row `Ver detalle` → `ficha-especialista`. Row menu `Transferir carga` → transfer dialog (proposed). `Pausar asignación` → status `Pausado`, stops new assignments. Admin-only invite remains hidden in specialist mode. | `specialists[]`, `filters`, `selectedSpecialistId`; paused flag; load. | Empty state, row count, status chips, toast. | Menu closes on outside/Esc; pause is reversible via “Reactivar”; transfer requires confirm. |
| `ficha-especialista` | Profile header, 4 KPI cards, history/queue/recordings tabs, `Editar asignaciones`, `Reasignar pendientes`, revoke modal | Tabs swap the table: history (default), pending queue, field recordings. `Reasignar pendientes` → select successor and move pending items. Revoke → successor + reason, confirm spinner, success. Edit assignments → variant/limit modal. | `specialist.assignments`, `pendingQueue`, `history`, `status`, `successor`, `audit[]`. | KPIs update after reassignment; spinner and success dialog; preserved-history note. | Cancel/X/Esc no-op; revocation irreversible in session; reassign can be reversed before confirm only. |
| `especialistas-acreditados` | KPI strip, filter/export, roster cards, specialist drawer, revoke/PIN/assign, invite modal (admin) | Row `chevron_right` → drawer for that specialist (profile, credential, jurisdiction, load, metrics). `Revocar acreditación` → confirm, set `Inactivo`, return tasks. `Regenerar PIN Firma` → confirm, regenerate credential (simulated). `Asignar Corpus` → variant/limit dialog. | `specialists[]`, `selectedSpecialistId`, `drawerOpen`, `status`, `audit[]`. | Drawer slides in, native confirm replaced by styled dialog, toast. | Drawer close returns focus to card; revoke irreversible; PIN regeneration invalidates old PIN (simulated). |
| `seguimiento-validaciones` | KPI cards, filters, queue table, per-row specialist select, auto-balance, reassign modal, toast | Filter by own specialist/variant/aging. `Balancear` (admin-only in proposal; specialist sees disabled) reassigns unassigned items. Per-row specialist change → audited reassignment modal; confirm writes audit and notifies specialist. Status cards filter queue. | `queue[]`, `filters`, `selectedRecord`, `selectedSpecialist`, `audit[]`, `toast`. | Toast on balance/reassign, aging chips, pagination, “18 sin asignar” highlight. | Modal cancel/close; reassignment undo via toast (proposed); auto-balance not undoable except manual. |
| `registros-corpus` | Search/filters, row select, record drawer, export, audio play | Filter to own variant/status. Row select hydrates read-only drawer. “Abrir en revisión” (link-out, proposed) → mobile specialist review with `recordId`. Drawer shows dictamen history and provenance; archive admin cannot edit. | `records[]`, `filters`, `selectedRecordId`, `playingId`. | Drawer update, player state, read-only badge, link-out toast. | Drawer close preserves filter; link-out returns to same record/filter (proposed). |
| `gestion-catalogos` | Search/status, label table, merge panel, variant cards, add tag | Search/filter labels. Row `open_in_new` → corpus filtered by tag. `Fusionar` → select source/target, preview impact, enter methodological reason, confirm. Add tag → modal with canonical tag/criterion/category. Pause tag → `En desuso` after confirm. | `labels[]`, `mergeDraft`, `filters`, `audit[]`. | Impact preview, validation, toast, status chip. | Merge undo (proposed); pause reversible; cancel resets. |
| `bitacora-auditoria` | Filters, event rows, diff modal, copy/export | Filter to own actor/events; open a decision diff; copy certificate. Export filtered CSV. No edit/delete. | `events[]`, `filters`, `selectedEventId`, `modalOpen`. | Active pills, diff highlighting, copy feedback. | Modal close/backdrop/Esc; immutable log. |
| `configuracion-plataforma` | RBAC matrix, policies, variants, services (read-only for specialist) | View RBAC capabilities and policies; no save/revert. Admin preview can edit. | Read-only; no mutation. | “Solo lectura” badge; disabled controls with tooltip. | N/A. |
| `panel-administracion` | Personal KPI view (specialist mode) | Show only own pending/approved/correction counts and recent decisions; nav to own queue. Admin mode shows global KPIs. | `session.role` selects aggregate scope. | KPI cards relabel “Mis pendientes / Mis dictámenes”; no global export. | N/A (root). |

## Specialist lifecycle (demo)
1. **Invitation**: admin sends invite from `gestion-especialistas` or `especialistas-acreditados`; specialist appears as `Invitación pendiente` with expiry.
2. **Activation**: accepting sets `Activo`, assigns variants and a concurrent limit; appears in the roster and accreditation list.
3. **Workload**: pending queue grows from imports/captures; queue/aging filters surface bottlenecks; admin or specialist can request reassignment.
4. **Dictamen**: specialist reviews records (mobile prototype), approves/requests correction/rejects; status flows to corpus, dashboard, and audit. In this console, the record drawer reflects the final dictamen read-only.
5. **Catalog contribution**: specialist proposes new labels/merges; admin confirms or specialist confirms per RBAC; audit records the reason.
6. **Revocation/pause**: revoking moves pending work to a successor, preserves historical dictámenes, and leaves standard collaborator access. Pausing keeps the role but stops new assignments.
7. **Audit**: every invitation, role change, reassignment, merge, and dictamen appears in `bitacora-auditoria` with actor, before/after, and cryptographic proof.

## Gaps and proposed demo decisions
- **Actual review UI is out of scope here**: link to `../mockups` rather than recreate audio review in the console.
- **Specialist mode is a role filter, not a separate app**: reuse the same screens with nav/action gating and a “Vista de especialista” banner.
- **No specialist-specific dashboard**: derive a personal view from the global dashboard by filtering aggregates to `specialistId`; keep the same layout.
- **Roster vs accreditation duplication**: use `gestion-especialistas` for operational management and `especialistas-acreditados` for credential/jurisdiction review; both route to one canonical specialist profile.
- **Identity aliases**: normalize `Dra. Citlali Mendoza` (validation queue) and `Mtra. Citlali Tlacuilo` (accreditation) into one fixture with an alias note; same for `Dr. Tizoc Hernández` vs `Dr. Tizoc Hernández Gómez` and `Dr. Arcos` / `Dr. Emilio Arcos` / `Dr. Arcos Morales`.
- **Native alerts/confirms**: replace with accessible dialogs; keep revocation and reassignment auditable and non-destructive.
