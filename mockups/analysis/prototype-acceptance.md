# Prototype acceptance and decision log

## Runnable-by-hand checklists

### A. General/contributor prototype

#### A1. Sign-in and routing
1. Open app at sign-in (`iniciar-sesion-01`).
2. Click **Iniciar sesión** with empty fields. **Expected**: inline validation/error; no navigation.
3. Enter `colaborador@demo.mx` + any password, submit. **Expected**: route to `Bienvenido, Colaborador`; session role general.
4. Click **¿Olvidaste tu contraseña?** / **Crear cuenta**. **Expected**: demo modal/message; no real account flow.

#### Daily goal
1. Sign in to a fresh contributor demo. **Expected**: **Meta diaria** shows **0 de 5** words and **0 de 3** phrases.
2. Save a three-take word, then return to **Inicio**. **Expected**: words advance to **1 de 5** while phrases stay at **0 de 3**, even before synchronization.
3. Save five words and three phrases in total on the same local calendar day. **Expected**: **Meta cumplida**. Removing an entire record saved today decreases the corresponding count.

#### A2. Capture flow
1. From home, tap **Registrar audio** or **Nueva grabación**. **Expected**: `Nueva Grabación` type selection.
2. Select **Palabra** or **Frase**, tap **Continuar**. **Expected**: `Metadatos De Audio` with selected type context.
3. Verify that the form has no linguistic variant or residence region fields. Fill Nahuatl, choose translation status; if partial, helper appears. Tap **Continuar a grabación**. **Expected**: draft saved; ready-to-record screen.
4. Tap the mic, then stop. **Expected**: the progress bar shows **1 de 3 grabaciones**, with a player and a trash icon for the first take.
5. Tap **Grabar toma 2**, stop, then repeat with **Grabar toma 3**. **Expected**: progress advances to **2 de 3** and **3 de 3**. **Finalizar** appears after the third take.
6. Tap the trash icon for take 2. Cancel first, then repeat and confirm. **Expected**: cancellation keeps all takes. Confirmation updates progress to **2 de 3**, hides **Finalizar**, and restores the microphone action.
7. Record a replacement, then tap **Finalizar**. **Expected**: one local record contains all three takes and is pending synchronization. Its detail shows the variant and residence region assigned in the contributor profile.
8. Open the saved record and delete one take. **Expected**: the other takes and the metadata remain. After deleting all but one, canceling deletion of the last take keeps the record. Confirming it removes the local record.
9. Tap **Registrar otro audio** on the save confirmation during a separate run. **Expected**: the type selection starts with a clean draft.

#### A3. Registros, detail, sync
1. Go to **Registros**. **Expected**: list, search, filters, sync banner.
2. Search for `Tletl`; clear search. **Expected**: list filters and restores; empty state when no match.
3. Tap filter **Pendientes**. **Expected**: only pending/error/syncing as defined.
4. Tap a record card. **Expected**: `Detalle De Registro` with metadata/audio/status.
5. Tap **Editar metadatos**, change field, save. **Expected**: toast; detail/list reflect change.
6. Tap **Sincronizar registro** or **Sincronizar pendientes**. **Expected**: syncing feedback, then status/count updates.
7. Open **Sincronizar** tab during progress. **Expected**: in-progress view/state consistent; completion updates summary.

### B. Specialized/validator prototype

#### B1. Sign-in and dashboard
1. Sign in as `especialista@demo.mx`. **Expected**: **Inicio** shows pending review, complete, partial and incorrect group counts.
2. Tap **Revisar registros pendientes**. **Expected**: queue entries show how many of their three takes are correct.

#### B2. Review individual takes
1. Open REG-010 and play each take. **Expected**: three independent players, each with a pending status.
2. Add or remove a morphological tag and return to the detail.
3. Mark take 1 correct and confirm. **Expected**: **Parcial**, **1 de 3 tomas correctas**. The group stays in **Pendientes** while there are takes awaiting a decision.
4. Mark take 2 incorrect and choose a reason. **Expected**: only take 2 offers **Solicitar corrección**. Submit a correction and verify the reason is attached to that take.
5. Mark take 3 correct. **Expected**: **Parcial**, **2 de 3 tomas correctas**, with the group removed from **Pendientes**.
6. Mark all three takes of a different group correct. **Expected**: **Completo**. Mark all three of another group incorrect. **Expected**: **Incorrecto**.

#### B3. Validados
1. Filter by **Completo**, **Parcial**, **Incorrecto**, or **Corrección solicitada**. **Expected**: the status filters reflect the group result, and the correction filter finds groups with at least one requested take.
2. Open a reviewed group and verify the status, take-level history, and the correction details after reloading.
3. Search by Náhuatl term or ID. **Expected**: matching records and an empty state with reset when there are no results.

## Cross-cutting checks
- **Navigation**: bottom nav active state matches screen; back returns to prior stack screen.
- **Forms**: required fields show inline errors; focus moves to first invalid control.
- **Dialogs**: Esc/cancel closes; focus trapped; confirm performs action once.
- **Loading/empty/disabled/error**: sync shows loading/progress; empty search shows empty state; disabled buttons during submit/sync; simulated error path displays retry.
- **Reduced motion**: with `prefers-reduced-motion`, animations replaced by instant state changes.
- **State consistency**: after reload, session/demo state restores (sessionStorage); “Reiniciar demo” clears to seed.
- **Diacritics**: Náhuatl text renders unchanged (macrons/accents).

## Decision log

| ID | Ambiguity/gap | Options considered | Recommended reversible default | Evidence |
|---|---|---|---|---|
| D1 | Sign-in has no role field | Separate login pages; role picker; demo accounts | Demo accounts + optional role toggle on login footer | `iniciar-sesion-01/code.html` no role control |
| D2 | `iniciar-sesion-01/02` identical | Keep both; pick one | Use 01 canonical, keep 02 as alternate asset | identical HTML content observed |
| D3 | Nueva Grabación sequence unclear by names | Filename order; infer by UI | Sequence 01→metadata→02→04→03→05→06 | labels/buttons in `nueva-grabacion-*`, `metadatos-de-audio` |
| D4 | `corpus-nahuatlespanol-*` mapping | All same screen; different tabs/states | 01=Registros, 02=Sincronizar idle, 03=Sincronizar in-progress | nav active states/titles in files |
| D5 | `decision-de-validacion-02/03` duplicate | Two different flows; duplicate | Canonical 02, ignore 03 in routing | identical HTML |
| D6 | Decision screens show K'iche' sample not REG-010 | Keep static; bind to selected record | Bind to selected record; keep K'iche' as fixture only if used | `decision-de-validacion-02/04` content mismatch |
| D7 | Actions only toast/no persistence | Keep mock static; simulate state | Simulate local state mutations and list updates | user request: “feel like real apps” |
| D8 | Screenshot not inspectable by model | Block; proceed with HTML | Proceed with HTML/DESIGN, mark screenshot unverified | tool limitation during inspection |
| D9 | Delete local record confirmation absent | Immediate delete; confirm modal | Confirm modal + optional undo toast | `detalle-de-registro-01` has delete button only |
| D10 | Reload/reset behavior unspecified | Always reset; always persist | Persist in sessionStorage; explicit Reiniciar demo | prototype continuity vs testability |