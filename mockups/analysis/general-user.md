# General-user prototype spec

## Scope and evidence
- Covers general/contributor experience supported by mockups: sign-in, contributor home, capture/metadata/recording, local save, registros list, record detail/edit, sync states. 
- Sources: `iniciar-sesion-01/02`, `metadatos-de-audio`, `nueva-grabacion-01..06`, `bienvenido-colaborador`, `corpus-nahuatlespanol-01..03`, `detalle-de-registro-01..02`, `DESIGN.md`. Screenshots not visually inspected (model limitation).

## Entry and role routing
- **Entry screen**: `iniciar-sesion-01` (use 01 as canonical; 02 duplicate). 
- **Demo auth (proposed, deterministic)**: no backend. Accept any non-empty email/password; provide role selector or demo accounts:
  - `colaborador@demo.mx` / any password → `bienvenido-colaborador`
  - `especialista@demo.mx` / any password → `inicio`
- **Invalid submit**: show inline error “Ingresa un correo y contraseña válidos para la demo.” Do not block with real auth.
- **Forgot password / Create account**: open informational modal “Función simulada en la demo”.

## Navigation map (general)
```text
Iniciar sesión
  -> Bienvenido, Colaborador (tab: Inicio)
      -> Nueva grabación (01 tipo)
          -> Metadatos de audio
              -> Nueva grabación (02 listo)
                  -> Nueva grabación (04 grabando)
                      -> Nueva grabación (03 revisar)
                          -> Nueva grabación (05 guardar/modal eliminar)
                              -> Nueva grabación (06 guardado local)
                                  -> Nueva grabación 01 | Registros
      -> Registros (corpus-01, tab Registros)
          -> Detalle de registro (01)
              -> Editar metadatos (detalle-02)
          -> Sincronizar pendientes (corpus-02 action)
      -> Sincronizar (corpus-02 tab; corpus-03 estado en progreso)
      -> Perfil (placeholder)
```

## Screen-by-screen interaction spec

| Screen | Key visible controls | Trigger -> outcome | State update | Feedback | Back/cancel/undo |
|---|---|---|---|---|---|
| `iniciar-sesion-01` | Email, password, eye toggle, Iniciar sesión, forgot, create, back | Toggle eye: show/hide password (implemented). Submit valid: route by demo role. Forgot/create: modal. | `session.user`, `session.role='general'`. | Focus ring, button press; error inline; success toast optional “Sesión iniciada”. | Back: no-op on first screen or return to launcher. |
| `bienvenido-colaborador` | Registrar audio, Mis registros, Nueva grabación, Registros locales, Sincronizar pendientes (badge 3), recent play, bottom nav | Registrar/Nueva grabación→`nueva-grabacion-01`. Mis registros/Registros locales/nav Registros→`corpus-nahuatlespanol-01`. Sincronizar pendientes/nav Sincronizar→`corpus-nahuatlespanol-02`. Play toggles audio simulation. | None except audio playback UI; read `syncSummary`. | Active nav highlight, press scale. | Bottom nav persists; no back stack beyond tabs. |
| `nueva-grabacion-01` | Palabra/Frase cards, Continuar, back | Select card updates selected type. Continuar→`metadatos-de-audio` with `draft.type`. | `draft.type`. | Selected card styling/check (implemented). | Back→home; selection preserved in draft. |
| `metadatos-de-audio` | Nahuatl, status chips, Spanish, partial helper fields, category, variant, notes, Continuar | Chip toggles status/helper (implemented). Continuar validates Nahuatl required; saves draft; routes to `nueva-grabacion-02`. | `draft.transcription,status,translation,knownWord,knownMeaning,category,variant,notes`. | Inline required error if Nahuatl empty. | Back→`nueva-grabacion-01`; draft preserved. |
| `nueva-grabacion-02` | Mic Iniciar grabación, back | Mic→`nueva-grabacion-04`, start simulated recording timer. | `draft.recording.status='recording'`. | Pulse animation (present). | Back→metadata; confirm discard if recording started (proposed). |
| `nueva-grabacion-04` | Stop recording | Stop→finalize simulated audio, route to `nueva-grabacion-03`. | `draft.recording.duration`, `status='recorded'`, `audioUrl=simulated`. | Timer stops; transition to review. | Back during recording: confirm “¿Descartar grabación?” (proposed). |
| `nueva-grabacion-03` | Play/pause, Confirmar audio, Eliminar y volver a grabar, Cancelar | Play simulates playback (implemented). Confirm→`nueva-grabacion-05` save confirmation state (or directly save). Rerecord→`nueva-grabacion-02` clearing audio. Cancel→home/draft list. | `draft.recording.reviewed`. | Play icon/time update. | Cancel confirms discard; rerecord confirms. |
| `nueva-grabacion-05` | Play, Guardar y continuar, Volver a grabar, modal Eliminar y regrabar/Cancelar | Save→create local record, route `nueva-grabacion-06`. Open delete modal on Volver a grabar. Modal confirm→clear audio, route `nueva-grabacion-02`. Modal cancel→close modal. | Create `records.local` item with `status='Pendiente', sync='Sin sincronizar'`; increment pending sync. | Modal overlay; success on save screen. | Modal cancel/esc closes; focus trap in modal. |
| `nueva-grabacion-06` | Registrar otro audio, Ir a mis registros | Registrar otro→reset draft, `nueva-grabacion-01`. Ir a mis registros→`corpus-nahuatlespanol-01` with highlight new record. | Draft cleared after save. | Success badge animation (implemented). | Back should go to registros/home, not re-save. |
| `corpus-nahuatlespanol-01` | Search, clear, filter chips, sync banner/button, play on cards, bottom nav | Search/filter client-side (implemented). Play toggles one at a time (implemented). Sync all→simulate; updates pending cards/status counts. Card tap→`detalle-de-registro-01` with record id. | `ui.registrosFilter/search`, record sync statuses. | Empty state (implemented), sync progress label/icon. | Clear search restores list; nav tabs preserve state optionally. |
| `detalle-de-registro-01` | Back, play, Sincronizar registro, Editar metadatos, Eliminar registro local | Play sim (implemented). Sync sim (implemented). Edit→`detalle-de-registro-02`. Delete→confirm modal (proposed) then remove local record and return list. | Record sync/status; deletion removes from local list. | Sync label “Sincronizando...”; delete confirmation. | Back→registros; delete undo toast optional (proposed). |
| `detalle-de-registro-02` | Back, play, form fields, Guardar cambios | Edit fields; save shows toast (implemented). On save, persist metadata and return to detail. | `record.metadata`, `updatedAt`. | Toast “Cambios guardados…”; inline validation. | Back discards unsaved changes with confirm if dirty (proposed). |
| `corpus-nahuatlespanol-02` | Sincronizar pendientes, Ver registros pendientes, bottom nav | Sync→progress simulation then update counts and last sync; may route through `corpus-nahuatlespanol-03`. View pending→`corpus-nahuatlespanol-01` filter pending. | Sync counts, record statuses, `lastSyncAt`. | Progress bar/labels (implemented). | If syncing, disable duplicate submit; allow nav away with background simulation (proposed simple). |
| `corpus-nahuatlespanol-03` | Progress view, queue items, bottom nav | Auto-progress simulation to completion; then show completed state or redirect to `02` updated. | Same as sync completion. | Animated progress/spinner (present). | Back returns to sync summary without cancelling (proposed). |

## Gaps and proposed demo decisions
- **No real capture/upload/backend**: simulate mic permission, recording, waveform, file storage, sync. Marked demo decision.
- **Missing profile screen**: bottom nav “Perfil” opens simple placeholder with session info and “Cerrar sesión”.
- **Card navigation absent in HTML**: add click/tap targets on record cards.
- **Delete confirmation missing**: add modal before deleting local record.
- **State reset**: provide “Reiniciar demo” in Perfil; clears sessionStorage/local demo mutations. Default reload keeps state (see shared spec).