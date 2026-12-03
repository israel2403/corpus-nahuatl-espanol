# General-user prototype spec — administrator/operator

## Scope and evidence
- Covers the administrator/operator experience in the **desktop admin console**: dashboard, users, specialists, corpus records, validation oversight, catalogs, imports, audit, and configuration.
- Sources: all 11 folders, `DESIGN.md`, and the shared shell in every `code.html` line 4. Screenshots not visually inspected (model limitation).
- There is **no sign-in screen** in this set. The console is the "general" back-office prototype; the contributor/mobile app is `../mockups`.

## Entry and demo routing
- **Entry screen**: `panel-administracion` (nav `Resumen`). It is the only screen that reads as a landing dashboard.
- **Demo identity (proposed)**: start signed in as a fictional administrator, `Dr. Arcos (Admin General)`, from seed data. Provide a small header **“Cambiar rol de demo”** selector: `Administrador`, `Especialista`, `Colaborador`.
  - `Administrador` → all nav items and actions.
  - `Especialista` → `Resumen`, `Registros del corpus` (read), `Validaciones`, `Catálogos` (suggest/annotate), `Actividad y auditoría` (own events); hide `Usuarios`, `Especialistas`, `Importaciones`, `Configuración`.
  - `Colaborador` → console sign-out placeholder (“Esta consola es para personal administrativo. Abre la app móvil.”); or hide entirely.
- **No real auth**: this is a demo decision; do not build credential screens that the mockups do not show.

## Navigation map (administrator)
```text
Panel de administración (Resumen)
  -> Usuarios (directorio-usuarios)
      -> User drawer (COL-ZON-108)
      -> Invitar Especialista / Colaborador (modal, proposed)
      -> Editar roles / Desactivar cuenta (confirm, proposed)
  -> Especialistas (gestion-especialistas)
      -> Ficha de especialista (ficha-especialista)
          -> Editar asignaciones (modal, proposed)
          -> Reasignar pendientes (modal, proposed)
          -> Revocar rol (revoke-modal; successor + notes)
      -> Especialistas Acreditados (especialistas-acreditados)
          -> Specialist drawer
          -> Acreditar Especialista (invite modal)
          -> Revocar acreditación / Regenerar PIN / Asignar Corpus
      -> Invitar Especialista Evaluador (modalAddSpecialist)
  -> Registros del corpus (registros-corpus)
      -> Record drawer (REC-2025-0891)
      -> Lotes pendientes -> Importaciones de datos
  -> Validaciones (seguimiento-validaciones)
      -> Reasignación Administrativa Auditada (reassignModal)
      -> Auto-balance (in place)
  -> Catálogos (gestion-catalogos)
      -> Fusión de etiquetas (panel)
      -> Nueva etiqueta (modal, proposed)
      -> Variantes lingüísticas (cards/tab)
  -> Importaciones de datos (importaciones-datos)
      -> Detalle del Lote IMP-2025-001
      -> Asistente de Ingesta y Procedencia (modal-wizard, step 1/3)
  -> Actividad y auditoría (bitacora-auditoria)
      -> Detalle del evento #AUD-98214 (diff modal)
  -> Configuración (configuracion-plataforma)
      -> Tabs: RBAC / Políticas / Almacenamiento / Notificaciones
```
Global shell persists across routes. Back behavior follows the browser history or a breadcrumb; overlays restore focus to their trigger.

## Screen-by-screen interaction spec

| Screen | Key visible controls | Trigger -> outcome | State update | Feedback | Back/cancel/undo |
|---|---|---|---|---|---|
| `panel-administracion` | KPI cards, `Exportar reporte mensual`, activity `Ver registro completo`, alert `Omitir`/`Abrir sanitizador`/`Equilibrar carga`, `Ver historial de incidencias`, nav | KPI card → matching filtered module (pending→Validaciones, approved/rejected→Registros filtered, users→Directorio, specialists→Especialistas). `Exportar` → CSV download simulation/toast. `Abrir sanitizador` → Imports filtered to anomalous batch. `Equilibrar carga` → Validaciones with auto-balance highlight. | Read-only aggregates from shared store; export toast; alert dismissal flag. | Active nav, hover, toast “Reporte generado”; alert disappears when omitted. | No back at root; browser back returns to previous module. Omit is reversible only on demo reset. |
| `directorio-usuarios` | Role/status/date filters, `Restablecer filtros`, `Exportar Auditoría`, `Invitar Especialista / Colaborador`, table rows, user drawer actions | Filter change → client-side table filter and chip update. Row click/visibility → open drawer with that user and hydrate all sections. `Invitar` → modal (name, email, role, variant/community). `Editar` → role editor. `Desactivar` → confirmation, then status `Inactivo` and audit entry. `Exportar` → CSV. | `users[]`, `selectedUserId`, `filters`, `audit[]`; deactivation preserves records (non-destructive). | Active chips/count, drawer highlight, toast “Usuario actualizado”, inline validation for invite. | Drawer close returns focus to row; filter reset restores all; deactivation requires confirm and can be reversed by reactivation (proposed). |
| `gestion-especialistas` | `Reequilibrar cargas`, `+ Agregar especialista`, search, status, variant chips, row menus, pagination, invite modal | Search/status/variant filter table live (implemented). `Agregar` opens modal; submit validates name/email/institution and ≥1 variant; creates `Invitación pendiente` row. Row `Ver detalle` → `ficha-especialista`. Menus: transfer load, pause assignment, deactivate, revoke role. `Reequilibrar` → deterministic load balancing + toast. | `specialists[]`, `filters`, `selectedSpecialistId`, `invitations[]`. | Row count, empty state, modal validation, toast; menu closes on outside click. | Modal Cancel/X closes; row menu Esc/outside; load rebalance is reversible only by manual reassignment. |
| `ficha-especialista` | `Editar asignaciones`, `Reasignar pendientes`, `Desactivar / Revocar rol`, tabs for history/queue/field recordings, `Exportar`, revoke modal | Edit → variant/limit modal. Reassign → queue reassignment modal. Revoke → modal with required successor and reason; confirm disables button, shows spinner, then success and moves 28 pending records to successor. Tabs switch table content (history default). | `specialist.assignments`, `pendingQueue`, `successor`, `revocationReason`, `audit[]`; status becomes `Inactivo/Revocado`. | Modal validation, spinner “Reasignando cola…”, success toast/dialog, warning that 373 historical dictámenes are preserved. | X/Cancel/Esc closes without change; disabled confirm prevents double submit; revocation is irreversible in-session but preserved in audit. |
| `registros-corpus` | Search, `Filtros avanzados`, five filters, `Exportar TSV/JSON`, `Lotes pendientes (84)`, `Nuevo registro`, row play/select, drawer controls | Search/filters update count and rows. Row click selects and hydrates drawer (ID, audio, Náhuatl, gloss, translation, tags, provenance, dictamen). Play toggles one player. Export downloads current filtered view. `Lotes pendientes` → Imports. `Nuevo registro` → create form (missing, propose modal). Drawer `Descargar Audio` simulates file. | `records[]`, `filters/search`, `selectedRecordId`, `playingId`, `drawerOpen`. | Row highlight, drawer header/content update, player icon, empty state, toast on export/create. | Drawer close keeps filter; filter reset restores all; play stops previous; create cancel discards. |
| `seguimiento-validaciones` | `Balancear asignaciones automáticas`, export, status cards, three filters, row specialist selects, row flags/actions, reassignment modal | Auto-balance → spinner 1.2s, assigns 18 unassigned records across 4 specialists, toast. Row select change → toast or open audited reassignment modal. `manage_accounts` → modal prefilled record/specialist/reason; confirm writes audit and toast. Status card → filter queue. | `queue[]`, `filters`, `selectedRecord`, `selectedSpecialist`, `audit[]`, `toast`. | Load button state, toast titles/messages, modal warning “firmada con credenciales”, pagination. | Modal X/Cancel/Esc closes; auto-balance cannot be undone except by reassigning; row change is immediate with undo toast (proposed). |
| `gestion-catalogos` | Tabs, search/status, `Fusionar etiquetas duplicadas`, `Nueva etiqueta`, row edit/open/pause, merge panel, pagination, variant cards | Tabs switch label/category/variant views. Search/status filter labels. Merge panel: choose source/target, preview consolidated count, require reason, confirm → move linked records, deactivate source, audit, toast, table refresh; reversible via audit/undo. `Nueva etiqueta` → modal (tag, criterion, category, variant). Row edit → inline/modal; open → filtered records; pause → confirm and status `En desuso`. | `labels[]`, `categories[]`, `variants[]`, `mergeDraft`, `filters`, `audit[]`. | Impact preview, validation on reason, toast, disabled confirm during save, row status chip update. | Panel close (X) collapses; merge undo via “Deshacer” toast (proposed); pause reversible via reactivate; cancel resets draft. |
| `importaciones-datos` | `Sincronizar Repositorios`, `+ Registrar nuevo lote`, `Filtros`, row view/download, selected batch detail, discrepancy CSV, JSON-LD schema, `Copiar`, ingest wizard | Sync → progress then last-sync timestamp/toast. Row view → detail `IMP-2025-001`. Wizard: drop/select CSV/TSV/XLSX, institution, variant, license, package type; `Continuar` → step 2 column mapping (missing; propose). Cancel closes. Copy → clipboard + “¡Copiado!”. | `batches[]`, `selectedBatchId`, `wizardDraft`, `lastSyncAt`. | Dropzone hover, file validation (size/type), step indicator, copy feedback, toast on sync. | Modal X/Cancel/Esc; wizard back to step 1 preserves draft; cancel discards; import commit only after mapping/validation. |
| `bitacora-auditoria` | Date pills/range, actor/category/status filters, reset, export, page size, `Ver Diff JSON`/`Detalle`, audit modal copy/understood | Filter change → table filter. `Ver Diff JSON`/`Detalle` → open modal with event metadata, JSON diff, justification, cryptographic proof. Copy → clipboard + “¡Copiado!”. `Exportar CSV` downloads filtered log. | `events[]`, `filters`, `selectedEventId`, `modalOpen`, `pageSize`. | Active filter pills, row result chips, modal scale/fade, copy feedback. | Modal X/backdrop/Esc/Entendido closes; filters persist; export is read-only; audit records are immutable (no delete/edit). |
| `configuracion-plataforma` | Tabs, `Revertir`, `Guardar cambios de política`, `Exportar matriz`, `Modificar`, `Añadir variante`, refresh services | Tab switch changes panel (RBAC/policies/storage/notifications). Toggle capability cells? Mockup is static; propose editable cells with save. `Revertir` restores last saved. Save validates and persists policies + toast. `Añadir variante` → modal. Refresh services → spinner then `4 OK` and toast. | `rbac`, `policies`, `variants`, `services`, `dirty` flag, `audit[]`. | Dirty indicator, save disabled until change, toast, service health status. | Revert confirms discard of unsaved changes; tab switch keeps dirty state with prompt (proposed); save is audited. |

## Cross-flow continuity (demo)
- **Shared seed store**: one fictional catalog feeds dashboard KPIs, corpus table, validation queue, specialist loads, catalog counts, imports, and audit. Mutations update all consumers.
- **Record lifecycle**: importing a batch adds records → validation queue count changes → approving/rejecting in the specialist app (or oversight stubs) changes corpus status → dashboard KPIs and audit log update → catalog linked-record counts refresh.
- **Specialist lifecycle**: invite → pending row/drawer → accept/assign variants → appears in specialist roster and accreditation list → load changes appear in validation queue → revoke moves pending work to a successor and writes the audit diff.
- **User lifecycle**: invite → pending invitation KPI → activate → directory list → role change writes RBAC/audit; deactivation preserves records (non-destructive policy).
- **Catalog lifecycle**: merge labels → source tag becomes `En desuso`, target gains records, audit entry, linked counts update.

## Gaps and proposed demo decisions
- No sign-in or profile screen: add a demo role switcher in the header and a “Reiniciar demo” action (not a full auth flow).
- No create/edit modals for most entities: reuse one generic form dialog per entity (user, specialist, label, record, import batch) with inline validation.
- Drawers are static: hydrate from the selected row; keep selection and filters in the URL or session state so refresh restores context.
- Native `alert`/`confirm`: replace with styled dialogs and toasts; keep keyboard focus trap and Esc close.
- Export/download buttons: simulate deterministic CSV/JSON/FLAC generation and show a toast; do not request real files.
- Charts: keep the mockup’s static SVG/CSS unless a chart dependency is already present; animate only bar widths/progress.
- Missing mobile flows: link to `../mockups` for the specialist review/validation demo rather than inventing audio capture in the admin console.
