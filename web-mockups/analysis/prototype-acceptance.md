# Prototype acceptance and decision log — web admin console

## Runnable-by-hand checklists

### A. Administrator/operator prototype

#### A1. Start, shell, dashboard
1. Open the prototype at `panel-administracion`. **Expected**: sidebar shows brand **Corpus Náhuatl–Español / Panel de Administración**, status **Servidor de Campo Activo**, and nine nav items; `Resumen` is active; no modal/drawer is open.
2. Confirm KPI cards show `48`, `6`, `1,420`, `184`, `952`, `86`, `198`, `5` from the seed store. **Expected**: values render without layout shift.
3. Click a KPI card (e.g. Pendientes validación). **Expected**: route to `seguimiento-validaciones` with the corresponding status filter applied.
4. Click `Exportar reporte mensual`. **Expected**: toast “Reporte generado” (or download simulation); no navigation.
5. Click `Abrir sanitizador` on the anomalous-batch alert. **Expected**: route to `importaciones-datos` filtered to the alert batch; alert remains until omitted.
6. Use the header demo role switcher to select `Especialista`. **Expected**: admin-only nav items disappear; banner says “Vista de especialista”; data remains.

#### A2. Users and roles
1. Go to `directorio-usuarios`. **Expected**: 142 accounts KPI, filters, table; `COL-ZON-108` drawer opens only after a row action (not on load).
2. Change role to `Colaborador` and status to `Activo`. **Expected**: table filters, active-filter chips update, count changes; `Restablecer filtros` restores all.
3. Open the `COL-ZON-108` drawer. **Expected**: protected identity, role/permissions, 64 contributions (46 words/18 phrases), activity, preservation policy.
4. Click `Invitar Especialista / Colaborador`. **Expected**: modal with name, email, role, community/variants; empty submit shows inline errors; valid submit adds an `Invitación pendiente` row and closes.
5. Click `Desactivar cuenta de usuario`. **Expected**: styled confirmation; confirm sets `Inactivo`, shows toast, writes audit; records remain; cancel/esc changes nothing.
6. Reload. **Expected**: filter/selection/mutations restored from `sessionStorage`; drawer remains closed unless it was open (proposed restore is acceptable).

#### A3. Specialists and accreditation
1. Go to `gestion-especialistas`. **Expected**: 8 specialists, 6 active/2 pending, average load 23, 4.2 days, 1,894 reviewed, 96.4% consensus.
2. Search `Cuauhtle`; clear. **Expected**: one row, then all rows; empty state for no match.
3. Click `+ Agregar especialista`. **Expected**: invite modal opens; name/email/institution required; at least one variant; range shows “25 registros”; valid submit adds pending row.
4. Click `Ver detalle` on a row. **Expected**: `ficha-especialista` with that person's data, not a hard-coded Dr. Tizoc.
5. Click `Desactivar / Revocar rol`. **Expected**: modal is **closed on page load** and opens on click; successor and reason required; confirm shows spinner, then success; pending records move to successor; 373 historical dictámenes stay.
6. Go to `especialistas-acreditados`. **Expected**: 28 active/4 paused; drawer and invite modal are **closed on load**. Open the drawer from a row; verify profile, jurisdiction, 18/25 load, 1.2-day response, 99.1% consistency.
7. Click `Acreditar Especialista`. **Expected**: invite modal opens; submit requires name/email/quota; success alert/toast; modal closes.
8. Click `Revocar acreditación y reasignar tareas` in the drawer. **Expected**: styled confirm; confirm revokes, returns tasks, closes drawer, writes audit.

#### A4. Corpus and validation
1. Go to `registros-corpus`. **Expected**: 1,248 results, filters, 7 rows, record drawer **closed by default**.
2. Search `Cuauhtla`; filter variant `Sierra de Zongolica` + soporte `Con audio`. **Expected**: count decreases, one row; clearing restores; empty state for impossible filter.
3. Click a row. **Expected**: drawer hydrates with that record's ID, Náhuatl, IPA, translation, tags, provenance, dictamen history; header/content match the row.
4. Click play. **Expected**: one player at a time; icon toggles; starting another stops the first.
5. Click `Exportar TSV/JSON`; then `Lotes pendientes (84)`. **Expected**: toast/download; route to imports with pending filter.
6. Go to `seguimiento-validaciones`. **Expected**: 3.4 days, 142/week, 18 unassigned, 184/952/86/198 counts; 6-row queue; auto-balance enabled for admin.
7. Click `Balancear asignaciones automáticas por variante`. **Expected**: button shows spinner “Procesando variantes…”, then restores and toast “18 registros sin asignar distribuidos entre 4 especialistas”.
8. Change a row specialist. **Expected**: toast “Reasignación Solicitada” or audited modal (per chosen implementation); confirm writes an audit entry.
9. Open the reassignment modal; cancel/esc; reopen and confirm with reason. **Expected**: no change on cancel; confirm closes and toast with new specialist; audit row appears in `bitacora-auditoria`.

#### A5. Catalogs, imports, audit, configuration
1. Go to `gestion-catalogos`. **Expected**: 54 live tags, 12 root categories; `Vocabulario de etiquetas` active; merge panel visible by default; the toolbar toggle can collapse it.
2. Filter status `En desuso`. **Expected**: 3 labels; `Activas` shows 51; `Todas` shows 54.
3. Click `Fusionar etiquetas duplicadas`; if the panel is hidden it opens; if open it stays. Choose `#plantas-sierra` → `#flora-sierra`. **Expected**: preview “160 registros consolidados”; reason required.
4. Confirm merge. **Expected**: source becomes `En desuso`, target records increase, toast, audit event; table/linked counts refresh. Undo (if implemented) reverses all three.
5. Click `Nueva etiqueta`. **Expected**: modal requires tag, criterion, category; duplicate tag rejected; success adds an `Activa` row with 0 records.
6. Go to `importaciones-datos`. **Expected**: 14 batches, 8,412 terms, 3.8%, 100% SHA-256; 4 batch rows; `IMP-2025-001` detail.
7. Click `+ Registrar nuevo lote de importación`. **Expected**: wizard opens at step 1/3; file type/size validation; required institution/variant/license/type; `Continuar` goes to column mapping (step 2) and preserves the draft; cancel/esc discards.
8. In batch detail, click `Copiar`; click `Descargar reporte de discrepancias (.csv)`. **Expected**: “¡Copiado!” for ~2s; CSV toast/download; no navigation.
9. Go to `bitacora-auditoria`. **Expected**: 3,842 events/24h, 624 dictámenes, 18 role changes, 3 alerts; ledger 100%; table 5 events.
10. Filter `Hoy` + actor `Administrador General` + category `Revocación de rol`; reset. **Expected**: rows filter, pills update, reset restores.
11. Click `Ver Diff JSON` / `Detalle`. **Expected**: modal `#AUD-98214` opens with before/after JSON, justification, hashes; `Copiar Certificado` shows “¡Copiado!”; X/backdrop/Esc/Entendido closes.
12. Go to `configuracion-plataforma`. **Expected**: RBAC matrix, policies, languages, topology, integration log; `Configuración` nav active.
13. Switch tabs. **Expected**: panel changes (RBAC default). Edit a capability/limit, click `Guardar cambios de política`. **Expected**: dirty indicator clears, toast, audit entry; `Revertir` restores last saved.
14. Click refresh services. **Expected**: spinner, then `4 OK`; toast.

### B. Specialist/validator prototype (console scope)

#### B1. Role entry and scope
1. Start as administrator, open `gestion-especialistas`, then switch demo role to `Especialista`. **Expected**: banner “Vista de especialista”; `Usuarios`, `Especialistas` (management), `Importaciones`, `Configuración` hidden or read-only; `Resumen`, `Registros`, `Validaciones`, `Catálogos`, `Auditoría` visible.
2. Open `Resumen`. **Expected**: personal KPIs (own pending/approved/corrections) rather than global totals; no global export.
3. Try a deep link to `configuracion-plataforma`. **Expected**: read-only RBAC view with “Solo lectura” badge; save/revert disabled.

#### B2. Workload and queue
1. Go to `seguimiento-validaciones`. **Expected**: own specialist filter preselected; queue shows only own assignments (or all with “sin asignar” if authorized).
2. Filter aging `> 10 días (Umbral de alerta)`. **Expected**: only aging rows; count/chips update; empty state when none.
3. Change a row specialist (if admin permission) or request reassignment. **Expected**: audited modal; reason required; confirm writes audit and notifies.
4. Click `Balancear` as specialist. **Expected**: disabled with tooltip “Requiere rol administrador”; no mutation.

#### B3. Specialist profile and accreditation
1. Open `ficha-especialista` for the seeded specialist. **Expected**: profile, variants, 28 pending/342 approved/29 rejected/26 corrections, history table.
2. Switch tabs (Historial, Cola Pendiente, Grabaciones de Campo). **Expected**: table content changes; pagination resets; no full page reload.
3. Open `Reasignar pendientes`. **Expected**: select successor, reason; confirm moves pending items and shows success; history preserved.
4. Open `especialistas-acreditados` for the same person. **Expected**: drawer profile matches; jurisdiction, 18/25 load, 1.2 days, 99.1% consistency.
5. Click `Regenerar PIN Firma`. **Expected**: confirm; success toast; old PIN invalid (simulated); audit entry; no destructive change.
6. Click `Revocar acreditación y reasignar tareas`. **Expected**: confirm lists consequences (loses dictamen, keeps collaborator access); confirm revokes, reassigns pending, closes drawer, audit.

#### B4. Catalog contribution and corpus read
1. Go to `gestion-catalogos`. **Expected**: can create/suggest labels and open linked records; cannot delete records.
2. Create a tag `#prueba-especialista` with criterion/category. **Expected**: appears `Activa`, 0 records; duplicate rejected.
3. Merge a duplicate into a canonical tag with a reason. **Expected**: preview, confirm, source `En desuso`, audit; specialist name recorded.
4. Go to `registros-corpus`; open a record. **Expected**: drawer is read-only for dictamen; “Abrir en revisión” links to the mobile prototype with the record ID (proposed); no edit/delete of approved dictamen.
5. Go to `bitacora-auditoria`. **Expected**: only own events by default; clearing the actor filter shows all only if authorized; diff/copy works; no edit/delete.

## Cross-cutting checks
- **Navigation**: every nav item routes; active state matches screen for all 11 (add `aria-current` to Configuración, Catálogos, Actividad y auditoría).
- **Overlays**: all open closed by default; Esc/backdrop/X close; focus trapped and restored; confirm performs exactly once.
- **Forms**: required fields show inline errors; first invalid field receives focus; submit disabled while saving.
- **Loading/empty/disabled/error**: tables have skeleton/spinner; empty searches show reset; disabled actions explain why; simulated sync/import/export failure shows retry.
- **State consistency**: a merge/import/reassignment/revocation updates every consumer (KPI, table, drawer, audit); reload restores; “Reiniciar demo” reseeds.
- **Role gating**: admin/specialist/collaborator see only permitted nav/actions; no hidden destructive action.
- **Reduced motion**: pulse/spin/slide/fade disabled; state changes remain clear.
- **Diacritics/IPA**: Náhuatl accents, macrons, `ɬ`, `ʃ`, `t͡ʃ`, `kʷ`, `ː`, glottal marks, and Spanish accents render unchanged.
- **Exports**: no real network; deterministic CSV/JSON/FLAC/TXT and clipboard; filenames include date/screen.
- **Performance**: large tables (1,248 records, 24,910 audit events) use pagination/virtualization; filters stay responsive.

## Decision log

| ID | Ambiguity/gap | Options considered | Recommended reversible default | Evidence |
|---|---|---|---|---|
| D1 | Web set vs mobile set | Merge into one app; keep separate | Keep separate desktop admin console; share fixtures/design tokens | All web screens use sidebar dashboard shell; mobile set uses bottom nav |
| D2 | No sign-in screen | Add auth; start signed in | Start as admin; header demo role switcher; no credential screen | No auth screen in 11 folders |
| D3 | Canonical dashboard | Use `panel-administracion`; use specialist `inicio` from mobile | `panel-administracion`; `inicio` belongs to the mobile demo | `panel-administracion/code.html:12` H1 and global KPIs |
| D4 | Specialist domain split | One screen; three screens | `gestion-especialistas` (roster), `especialistas-acreditados` (credentials), `ficha-especialista` (profile); route between them | Repeated people/variants across those folders |
| D5 | Initial overlays visible | Keep as-is; fix | Open modals/drawers **closed**; open on action | `ficha-especialista:399`, `especialistas-acreditados:384`, `registros-corpus:496`, `directorio-usuarios:422` have no hidden state; JS assumes hidden |
| D6 | Active-nav gaps | Leave blank; infer | Assign Configuración/Catálogos/Actividad y auditoría | No `aria-current` in those screens |
| D7 | Drawer not selection-driven | Keep static; hydrate | Hydrate content by selected row; URL/session remembers selection | `registros-corpus` `highlightRow` only changes title (`:725`) |
| D8 | Catalog merge panel | Hidden panel; always visible | Panel visible by default; toolbar toggles; closing collapses | `#fusion-panel` visible; button only removes `hidden` |
| D9 | Conflicting identities | Duplicate people; normalize | One fixture registry with aliases; tooltip shows alias | “Citlali Mendoza/Tlacuilo”, “Tizoc Hernández/Gómez”, “Arcos/Emilio Arcos/Morales” |
| D10 | Specialist review UI missing | Invent in console; link out | Link to `../mockups` review flow with `recordId`; console shows read-only dictamen | No per-take review/approve screen here |
| D11 | Native alerts/confirms | Keep; replace | Styled dialogs + toasts; auditable actions | `alert`/`confirm` in `gestion-especialistas`, `ficha-especialista`, `especialistas-acreditados` |
| D12 | Static tabs/charts/filters | Keep static; wire | Client-side tabs/filters; static SVG/CSS charts until a library is chosen | Configuration/catalog tabs and corpus advanced filters have no handlers |
| D13 | Persistence/reset | Always reset; always persist | `sessionStorage` continuity + explicit “Reiniciar demo” | Demo needs testability and continuity |
| D14 | Export behavior | Real files; simulate | Deterministic simulated download/clipboard + toast | No backend in mockups |
| D15 | Screenshot unavailable | Block; proceed | Proceed with HTML/DESIGN; mark screenshots unverified | Model image-input limitation |

## Coverage and handoff report
- **Folders covered**: 11 of 11 indexed screen folders; every folder has `code.html`, `DESIGN.md`, `screen.png`.
- **Read**: 11 `code.html`, 11 `DESIGN.md`, `INDEX.md`, `INDEX.json`.
- **Unreadable sources**: 11 `screen.png` files (model cannot accept image input); no screenshot-only detail is asserted as verified.
- **Deliverables created**: `analysis/README.md`, `analysis/screen-inventory.md`, `analysis/general-user.md`, `analysis/specialized-user.md`, `analysis/shared-design-and-simulation.md`, `analysis/prototype-acceptance.md`.
- **Most consequential unresolved decisions**: (1) whether the admin console and mobile app are one product or two demos, (2) canonical specialist identity/aliases, (3) how much of the mobile review flow to link vs recreate, (4) whether overlays should persist across reloads.
