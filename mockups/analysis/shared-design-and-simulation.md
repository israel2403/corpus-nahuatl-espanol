# Shared design and simulation spec

## Sources and confidence
- Visual/style tokens observed in `*/DESIGN.md` (identical across all 24 folders) and Tailwind/config/classes in `*/code.html`.
- `screen.png` files exist for all screens but were **not visually inspected** due model image-input limitation; screenshot-only details are unverified.

## Design system (observed)

### Typography
- Primary family: `Plus Jakarta Sans` (Google Fonts in all inspected HTML files).
- Usage: headlines, body, labels as defined in `DESIGN.md` tokens (`headline-lg/md/sm`, `body-lg/md/sm`, `label-lg/md/sm`).

### Color palette (from DESIGN.md / Tailwind config)
| Token | Value | Observed use |
|---|---|---|
| `primary` | `#064223` / brand `#245a38` in login | Primary CTAs, active nav, key accents |
| `primary-container` | `#245a38` | Emphasis, badges |
| `secondary` / `secondary-container` | `#396847` / `#bbefc4` | Secondary actions, success/approved contexts |
| `tertiary-fixed` / `tertiary` | `#ffdcc3` / `#5a2e00` | Pending/correction/warning states |
| `error` / `error-container` | `#ba1a1a` / `#ffdad6` | Destructive/incorrect status/error |
| `surface` / containers | `#f8f9ff`, `#ffffff`, low/high variants | Canvas/cards/layers |
| `on-surface` / `on-surface-variant` | `#121c2a` / `#414941` | Text hierarchy |
| `outline` / `outline-variant` | `#717971` / `#c0c9bf` | Borders/dividers |

### Spacing, shape, elevation
- Spacing tokens: gutter 1rem, margin 1.25rem, xs–xl scale (`DESIGN.md`).
- Corners: rounded-xl/lg/full used heavily; cards and inputs generally 12–16px radius.
- Depth: light tonal layering, soft shadows (`shadow-sm/md`, ambient green-tinted shadow noted in DESIGN.md).
- Mobile-first frames: max width ~414px in login; safe-area padding (`pt-safe/pb-safe`) in app screens.

### Component patterns
- **Top bars**: fixed header with logo/title/avatar; back button on stack screens.
- **Bottom nav**: contributor (`Inicio/Registros/Sincronizar/Perfil`) and specialist (`Inicio/Pendientes/Validados/Perfil`).
- **Cards**: surface-container-lowest with shadow-sm, rounded-xl.
- **Buttons**: primary filled, secondary container/outlined, destructive error-container/text.
- **Status chips/badges**: pending=tertiary, synced/approved=secondary, error/incorrect=error, correction=tertiary/warning.
- **Audio controls**: play/pause circle, waveform bars, timer `00:00 / 00:30` style.
- **Forms**: labeled inputs/selects/textareas, focus ring primary.
- **Modals/overlays**: centered dialog with backdrop blur/dim (`nueva-grabacion-05`, `decision-de-validacion-02/03`).

### Accessibility/responsive behavior (implemented or required)
- Touch targets mostly >=44px for icon buttons; maintain in prototype.
- Visible focus states required for keyboard; add `focus-visible` where missing.
- Color not sole status indicator: keep icons/text labels.
- Reduced motion: respect `prefers-reduced-motion` by disabling pulse/spin/scale transitions.
- Responsive: mobile-first; at >=768px center content/max-width, preserve bottom nav or adapt to rail (proposed, minimal).

## Spanish UI copy and Náhuatl diacritics
- Preserve copy as seen: “Iniciar sesión”, “Bienvenido, Colaborador”, “Nueva Grabación”, “Metadatos De Audio”, “Detalle De Registro”, “Revisión Lingüística”, “Etiquetado Morfológico”, “Decisión De Validación”, “Validados”.
- Preserve Náhuatl spellings/diacritics exactly: `Náhuatl–Español`, `Tletl`, `Kuali tonali`, `Nimitztlazohtla`, `Ātl tlapalli`, `Tepētl`, `Tlazohkamati`, `Noyōllōtl`, `Xōchitl`, `Cualli tonalli, ¿quen tinemi?`, etc. Do not normalize accents/macrons.

## Fictional seed data (deterministic)

### Users
| id | role | name | email | variant |
|---|---|---|---|---|
| u-col-01 | general | Colaborador | colaborador@demo.mx | Zongolica, Veracruz |
| u-esp-01 | specialized | Especialista | especialista@demo.mx | Sierra Norte |

### Records (shared catalog)
| id | nahuatl | spanish | type | category | variant | status | sync | owner | notes |
|---|---|---|---|---|---|---|---|---|---|
| REG-010 | Kuali tonali | Buenos días | Frase | Saludos | Zongolica, Veracruz | Pendiente de validación | Sincronizado | Colab. #04 | Saludo matutino cordial... |
| REG-011 | Xochitl | Flor | Palabra | Naturaleza | - | Pendiente de validación | Sincronizado | Colab. #02 | - |
| REG-012 | Nimitztlazohtla | Te quiero | Frase | Familia | - | Pendiente de validación | Sincronizado | Colab. #07 | - |
| REG-013 | Atl | Agua | Palabra | Agua y elementos | - | Pendiente de validación | Sincronizado | Colab. #04 | - |
| REG-015 | Tletl | Fuego | Palabra | Naturaleza | Zongolica, Veracruz | Pendiente | Sin sincronizar | u-col-01 | Pronunciación clara... |
| NAH-0412 | Xōchitl | Flor silvestre... | Palabra | Botánica | Variante Huasteca | Aprobado | Sincronizado | - | - |
| NAH-0409 | Ātl tlapalli | Agua de río cristalina... | Frase | Vida cotidiana | Sierra Norte | Corrección solicitada | Sincronizado | - | Longitud vocálica |

*Include remaining cards from `validados` and `corpus-nahuatlespanol-01` as fixture rows; keep IDs/text visible in mockups.*

## Simulated behavior

### Authentication
- No real accounts. Deterministic demo login: non-empty credentials accepted; role by selected demo account/role toggle. Session stored in `sessionStorage`.

### Audio
- No microphone/upload. “Grabar” starts timer/waveform animation; “Detener” creates simulated audio object `{duration, waveformSeed, createdAt}`. Playback uses HTMLAudioElement with short silent/placeholder clip or animated faux playback; UI state is authoritative.

### Sync/network
- No network calls. Sync actions transition: idle -> syncing -> complete/error based on deterministic rules (default complete; optional one error record). Update counts and timestamps.

### Validation/review
- Actions mutate local record store: approve/mark as incorrect/request correction updates status, timestamps, reason/notes, and moves record between Pendientes/Validados views.

## Local state model (minimal)
```ts
type Session = { userId: string; role: 'general'|'specialized'; name: string };
type DraftRecording = { type:'Palabra'|'Frase'; metadata; recording; step };
type RecordItem = { id; nahuatl; spanish; type; category; variant; status; sync; audio; tags; history[] };
type UiState = { activeTab; filters; search; selectedRecordId; toasts; modals };
```
- Store: in-memory React/Vue/store + `sessionStorage` persistence key `cne-demo-state`.
- Cross-demo fixtures: shared initial catalog bundled in code; each role view reads same catalog and applies mutations.

## Reset/reload behavior
- **Reload**: restores `sessionStorage` state (demo continuity). 
- **“Reiniciar demo”** (Perfil/hidden footer): clears `sessionStorage` and resets to seed fixtures.
- **New browser session/incognito**: starts fresh.
- Demo decision: this balances “feels real” continuity with easy reset for acceptance testing.