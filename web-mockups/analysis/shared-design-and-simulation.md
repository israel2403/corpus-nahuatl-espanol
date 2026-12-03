# Shared design and simulation spec — web admin console

## Sources and confidence
- Design tokens from `*/DESIGN.md` (byte-identical across all 11 folders) and Tailwind configuration/classes in `*/code.html`.
- `screen.png` exists for all screens but was **not visually inspected** (model image-input limitation); screenshot-only details are unverified.
- All screens share one shell (sidebar + header) and the same component vocabulary; only the main content changes.

## Design system (observed)

### Typography
- Family: `Plus Jakarta Sans` (Google Fonts) for all UI text; `Material Symbols Outlined` for icons.
- Scale: `headline-lg/md/sm`, `body-lg/md/sm`, `label-lg/md/sm`, plus `font-mono` for IDs, hashes, timestamps, and phonetic data.
- Tone: dense but calm; uppercase tracking-wider labels for table headers and section eyebrows.

### Color palette (from `DESIGN.md` / Tailwind config)
| Token | Value | Observed use |
|---|---|---|
| `primary` | `#064223` | Primary CTAs, active nav, headings, key numbers |
| `primary-container` | `#245a38` | Hover/emphasis, active secondary fills |
| `secondary` / `secondary-container` | `#396847` / `#bbefc4` | Success/approved, “active” chips, positive trends |
| `tertiary` / `tertiary-fixed` | `#5a2e00` / `#ffdcc3` | Pending, warnings, aging, anomalies |
| `error` / `error-container` | `#ba1a1a` / `#ffdad6` | Rejected, destructive actions, failed audit events |
| `surface` / containers | `#f8f9ff`, `#ffffff`, `#eff4ff`, `#e6eeff`, `#dee9fc` | Canvas, cards, table headers, hover layers |
| `on-surface` / `on-surface-variant` | `#121c2a` / `#414941` | Primary/secondary text |
| `outline` / `outline-variant` | `#717971` / `#c0c9bf` | Borders/dividers, muted icons |
| `inverse-surface` | `#27313f` | Modal backdrops (with 40–60% opacity) |

Status mapping: approved/complete/synced = secondary; pending/in-review/warning = tertiary; rejected/failed/critical = error; inactive/disabled = surface-container-high + muted text.

### Spacing, shape, elevation
- Spacing tokens: gutter 1rem, margin 1.25rem, `xs`–`xl` scale; `space-sm/md/lg/xl` classes.
- Corners: `rounded-lg/xl/2xl/full`; cards and panels typically 12–16px; drawers 16–24px; pills fully rounded.
- Elevation: tonal layering + soft `shadow-sm/md/xl`; no hard borders in most cards.
- Density: desktop-first; tables use compact rows (`py-2.5`/`py-3.5`); KPI cards use large headline numerals.

### Layout and shell
- Fixed left sidebar (~16rem) with brand, status, nav, and account block; content area with max-width, generous gutters.
- Top header: breadcrumb/context, node or sync status, account/role affordance.
- Main layouts: 12-column grid; common splits `8/4` (table + detail panel), `7/5`, and full-width tables with right drawers.
- Common modules: KPI card grid, filter toolbar, data table, side drawer, modal, toast, audit diff, progress/service cards.

### Component patterns
- **Sidebar nav**: icon + label + count badge; active state uses primary background/white text and `aria-current="page"`.
- **Tabs**: pill row inside a rounded container; active tab is surface-lowest with primary text/shadow. Present but static in configuration and catalog screens.
- **KPI cards**: label, trend/status chip, large numeral, supporting line, ghost icon.
- **Tables**: uppercase header row, hover rows, status chips, monospace IDs, row action icons (`visibility`, `edit`, `more_vert`, `download`).
- **Filters**: search with leading icon, native selects styled with custom chevron, chip/pill toggles, reset link/button.
- **Drawers**: right-side panel or in-grid `aside`; header strip (primary in corpus, neutral elsewhere), scroll body, sticky footer actions.
- **Modals**: centered card on blurred/dim backdrop; header icon/title/subtitle, close X, body form, footer Cancel/primary.
- **Toasts**: bottom-right, primary surface, icon + title + message, auto-dismiss ~3.5s.
- **Charts**: static CSS/SVG bars and legends; no chart library is loaded.
- **Audit diff**: two-column before/after JSON blocks with error/secondary highlight; hash/ECDSA proof row.
- **Empty/loading**: not consistently present in mockups; add skeleton rows/spinners for tables and drawers.

### Accessibility/responsive requirements (proposed, minimal)
- Desktop-first at ≥1280px; at 1024–1279px collapse the sidebar to icons; at <1024px use a top app bar + slide-over nav and stack drawers as full-width sheets.
- Tables: horizontal scroll with a visible scroll affordance; keep first column sticky on narrow widths.
- Focus: visible `focus-visible` ring on all controls; trap focus in modals/drawers; restore focus to trigger on close.
- Keyboard: Esc closes overlays; Enter submits forms; arrow keys move within tab lists/menus.
- Status not by color alone: keep icon + text labels (“Aprobado”, “Pendiente”, “Rechazado”, “En desuso”).
- Reduced motion: disable pulse/spin/slide/tab transitions under `prefers-reduced-motion`.
- Touch targets ≥40px for icon buttons; 44px preferred.

## Spanish UI copy and Náhuatl diacritics
Preserve source copy exactly, including sentence case and accents:
- Navigation: `Resumen`, `Usuarios`, `Especialistas`, `Registros del corpus`, `Validaciones`, `Catálogos`, `Importaciones de datos`, `Actividad y auditoría`, `Configuración`.
- Screen titles: `Panel de administración`, `Configuración de la plataforma`, `Gestión de especialistas lingüísticos`, `Ficha técnica y gestión`, `Registros del corpus lingüístico`, `Seguimiento de validaciones lingüísticas`, `Gestión de Catálogos del Corpus`, `Importaciones de datos y procedencia`, `Directorio de usuarios y roles de plataforma`, `Bitácora de actividad y auditoría del sistema`, `Especialistas Acreditados`.
- Actions: `Guardar cambios de política`, `Revertir`, `Exportar matriz auditada (.CSV)`, `Reequilibrar cargas`, `Agregar especialista`, `Ver detalle`, `Transferir carga`, `Pausar asignación`, `Desactivar cuenta`, `Revocar rol`, `Editar asignaciones`, `Reasignar pendientes`, `Exportar TSV/JSON`, `Lotes pendientes`, `Nuevo registro`, `Balancear asignaciones automáticas por variante`, `Confirmar y Registrar en Bitácora`, `Fusionar etiquetas duplicadas`, `Nueva etiqueta`, `Confirmar fusión y actualizar corpus`, `Sincronizar Repositorios`, `Registrar nuevo lote de importación`, `Continuar a Mapeo de Columnas`, `Exportar CSV`, `Ver Diff JSON`, `Copiar Certificado`, `Restablecer filtros`, `Acreditar Especialista`.
- Preserve Náhuatl/diacritics: `Náhuatl–Español`, `Náhuatl de la Sierra de Zongolica`, `Náhuatl Central`, `Huasteca Veracruzana`, `Náhuatl de la Huasteca`, `Náhuatl del Valle de Tehuacán`, `Náhuatl del Altiplano Central`, `Kualkan titlachixtokej`, `Tlazohcamati`, `Cualli yohualtzi`, `Xochitl`, `Cuauhtla`, `Tlakatl`, `Atlatlacualtiliztli`, `Tlaltikpak`, `Nitekitik motla`, `Tototl ipan kuahuitl`, `Tletl`, `Atl`, `Milpa`, `Sierra de Zongolica`, `Tehuipango`, `Astacinga`, `Atlahuilco`, `Mixtla de Altamirano`, `Chicontepec`, `Huautla`, `Coxcatlán`, `Milpa Alta`, `Tequila`. Do not normalize accents, macrons, IPA brackets, or glyphs.

## Fictional seed data (deterministic)

### People and roles
| id | role | name | affiliation / email | variants |
|---|---|---|---|---|
| adm-arcos-001 | Administrador | Dr. Arcos (Dr. Emilio Arcos / Dr. Arcos Morales) | INAH · `admin.arcos@inah.gob.mx` | — |
| esp-morales-01 | Especialista | Dra. Xóchitl Morales | INALI | Zongolica (`nzl`), Central Alto (`nhn`) |
| esp-tizoc-0894 | Especialista | Dr. Tizoc Hernández Gómez | Instituto de Investigaciones Antropológicas | Zongolica (`nzl`), Central Alto (`nhn`) |
| esp-tlacuilo-8924 | Especialista | Mtra. Citlali Tlacuilo | Univ. Veracruzana Intercultural · `citlali.tlacuilo@cempohualli.edu.mx` | Zongolica, Huasteca |
| esp-mendoza | Especialista | Dra. Citlali Mendoza (alias of Tlacuilo in validation data) | — | Huasteca |
| esp-cuauhtle | Especialista | Dra. Lucía Cuauhtle | CIESAS Golfo · `l.cuauhtle@ciesas.edu.mx` | Zongolica Central |
| esp-ramos | Especialista | Mtro. Tlacaélel Ramos | INALI · `t.ramos@inali.gob.mx` | Zongolica |
| col-zon-108 | Colaborador | COL-ZON-108 (protected identity) | Mixtla de Altamirano, Ver. · `col-zon-108@nahuatl-corpus.org` | Zongolica |
| col-hua-044 | Colaborador | COL-HUA-044 (protected identity) | Huasteca | Huasteca |

*Canonicalize aliases in one registry; show the alias in a tooltip rather than duplicating people.*

### Corpus records (shared catalog)
| id | náhuatl | español | type | variant | status | source |
|---|---|---|---|---|---|---|
| REC-2025-0891 | Cuauhtla `/kʷaːwt͡ɬa/` | En el bosque / arboleda | Palabra | Zongolica | Aprobado | Field recording |
| REC-2025-0890 | Tlazocamati huel miac | Muchas gracias | Frase | Huasteca | Aprobado | Field recording |
| REC-2025-0889 | Xochitl `/ʃoːt͡ʃit͡ɬ/` | Flor / adorno botánico | Palabra | Zongolica | Pendiente | INALI import |
| REC-2025-0888 | Ken tinemi? | ¿Cómo estás? | Frase | Zongolica | Aprobado | Field recording |
| REC-2025-0887 | Miac tonalli | Mucho sol | Frase | No especificada | Corrección | Field recording |
| REC-2025-0886 | Popocatepetl | Cerro humeante | Palabra | Zongolica | Aprobado | Field recording |
| REC-2025-0885 | Milli | Milpa | Palabra | Huasteca | Rechazado | Corrupt sample |
| NAH-8402 | Kualkan titlachixtokej | Amanecimos despiertos y en plenitud | Frase ritual | Huasteca Oriental | Pendiente (13 días) | Field |
| NAH-8395 | Tletl | Fuego sagrado | Palabra | Guerrero Central | Pendiente (11 días) | Field |
| NAH-8420 | Tototl ipan kuahuitl | El pájaro sobre el árbol viejo | Frase | Sierra Zongolica | Pendiente (7 días) | Field |
| REG-010 | Kuali tonali | Buenos días | Frase | Zongolica | Pendiente | Mobile demo |

*Use one record store; the mobile demos can read the same IDs.*

### Specialists and loads
| id | name | variants | pending | reviewed | load | status |
|---|---|---|---|---|---|---|
| esp-cuauhtle | Dra. Lucía Cuauhtle | Zongolica Central | 34 | 412 | — | Activo |
| esp-ramos | Mtro. Tlacaélel Ramos | Zongolica | 18 | 628 | — | Activo |
| esp-morales-solis | Dra. Elena Morales Solís | Central | 41 | 305 | — | Activo (bottleneck alert) |
| esp-guzman | Mtra. Xóchitl Guzmán | Huasteca Veracruzana | 15 | 289 | — | Activo |
| esp-romero | Dr. Carlos Romero Méndez | Central | 12 | 250 | — | Activo |
| esp-benitez | Lic. Joaquín Benítez Toxqui | Zongolica | 0 | 0 | — | Invitación pendiente |
| esp-anastacio | Dra. Yolanda Anastacio | Huasteca | 0 | 0 | — | Invitación pendiente |
| esp-hernandez | Prof. Marcos Hernández | Zongolica | 24 | 198 | — | Activo |
| esp-tlacuilo-8924 | Mtra. Citlali Tlacuilo | Zongolica, Huasteca | — | 1,420 | 18/25 (72%) | Activo de campo |
| esp-ticotencatl | Dr. Témoc Xicoténcatl | Centro (Milpa Alta) | — | 3,890 | 30/30 (100%) | Carga completa |
| esp-galeana | Lic. Yatzil Galeana | Sierra Negra | — | 412 | 4/15 (26%) | En campo |

### Labels / taxonomy
| tag | category | records | audio | owner | status |
|---|---|---|---|---|---|
| `#flora-sierra` | Catálogo Botánico Regional | 142 | 89 | Dra. Xóchitl Morales | Activa |
| `#saludos-formales` | Pragmática y Cortesía | 98 | 98 | Mtro. E. Cuamatzi | Activa |
| `#verbos-movimiento` | Gramática Estructural | 230 | 184 | Dr. Arcos (Admin) | Activa |
| `#rituales-agricolas` | Ciclo Agrícola Comunitario | 64 | 52 | Lic. Lucía Tepole | Activa |
| `#toponimia-zongolica` | Geografía y Nombres de Lugar | 115 | 60 | Dr. Arcos (Admin) | Activa |
| `#plantas-sierra` | duplicate candidate | 18 | — | — | Redundante |
| `#saludos` | duplicate candidate | 7 | — | — | Redundante |
| `#toponimos` | unclassified | 22 | — | — | Sin clasificar |

Counts: 54 live labels (51 active/3 in disuse), 12 root categories, 4 variants (Zongolica 68%, Centro 17%, Huasteca 11%, unspecified 4%).

### Import batches
| id | source | license | content | variant | records | result | date |
|---|---|---|---|---|---|---|---|
| IMP-2025-001 | Compendio Lingüístico Zongolica 2018 · Universidad Veracruzana Intercultural | CC BY-NC 4.0 | Texto sin audio | Zongolica | 850 | 820 imported / 30 omitted | 24 Feb 2025 |
| IMP-2025-002 | Archivo Fonológico Huasteca Hidalguense · CIESAS Golfo | Dominio Público (INAH) | Mixto texto + WAV | Huasteca | 1,420 | 1,418 / 2 omitted | 18 Feb 2025 |
| IMP-2025-003 | Vocabulario Botánico de Cuetzalan · Colectivo Tosepan Titataniske | Custodia Comunitaria | Texto sin audio | Sierra Nororiental | 340 | 312 / 28 missing | 05 Feb 2025 |
| IMP-2024-089 | Narraciones Orales de Milpa Alta (1975) · UNAM | CC BY-SA 4.0 | Mixto texto + WAV | Central (CDMX) | 510 | 510 / 0 omitted | 12 Dic 2024 |

KPIs: 14 batches, 8,412 terms, 3.8% omission, 100% SHA-256 signatures.

### Audit events
| id | timestamp | actor | action | entity | result |
|---|---|---|---|---|---|
| AUD-98214 | 29 sep 2025 11:42:15 CST | Dr. Arcos (adm_arcos_001) | REVOCAR_ROL_ESPECIALISTA | Dr. Tizoc Hernández (`usr_tizoc_hdz_902`) | Completado |
| AUD-98213 | 29 sep 2025 10:15:02 CST | Mtra. Malintzin Soto | APROBAR_REGISTRO_ORAL | REC-2025-0891 (`Tlakatl`) | Aprobado |
| AUD-98212 | 29 sep 2025 08:30:19 CST | Pipeline Ingesta | IMPORTACION_LOTE_AUDIO | BATCH-CHICONT-09 (120 FLAC) | Procesados |
| AUD-98211 | 28 sep 2025 19:14:40 CST | Lic. Citlali Luna | FUSIONAR_ETIQUETAS | `#yauhtli` + `#pericon` | Advertencia de colisión |
| AUD-98210 | 28 sep 2025 17:02:11 CST | Anon / Desconocido | FALLO_AUTENTICACION_MFA | `coord_nahuatl@inah.gob.mx` | Rechazado (403) |

## Simulated behavior

### Authentication and role access
- No real accounts or backend. Session starts as administrator in the demo.
- Header demo switcher writes `session.role` and `session.actorId`; nav and actions are filtered by the RBAC matrix. No password screen.
- State stored in `sessionStorage` key `cne-admin-demo`; switching role keeps data but changes visible scope. Log out/reset clears it.

### Audio and media
- Corpus players are static UI. Implement `HTMLAudioElement` with a short bundled placeholder or animated faux playback; one player at a time. Waveform bars are decorative and can animate from a deterministic seed.
- No microphone capture in the console; the mobile prototype owns recording.

### Network, imports, sync
- No network calls. `Sincronizar Repositorios`, `Exportar`, `Descargar`, `Copiar`, `Balancear`, and service refresh use deterministic timers (300–1500 ms) and then update UI/toast.
- Import wizard: step 1 validates file presence/type/size and draft fields; step 2 (column mapping) and step 3 (preview/commit) are proposed screens. Commit adds records/batch and an audit event.
- Sync timestamps update to “ahora” after success; failures can be forced by a demo toggle (“simular fallo”) for error-state testing.

### Validation and decisions
- The console does not perform per-take approval; it reflects decisions from the mobile prototype or from seeded data. Reassignments and revocations mutate the shared queue/roster and append audit entries.
- Merges transfer linked records from source to target, set source `En desuso`, and append an audit event with the methodological reason.

## Local state model (minimal)
```ts
type Role = 'admin' | 'specialist' | 'collaborator';
type Session = { actorId: string; role: Role; name: string };
type Specialist = { id; name; email; affiliation; variants[]; status; pending; reviewed; load; limit; aliases[]; history[] };
type RecordItem = { id; nahuatl; spanish; ipa; type; category; variant; status; audio; source; tags[]; provenance; history[] };
type Label = { tag; category; criterion; records; audio; owner; status; mergedInto? };
type ImportBatch = { id; source; license; content; variant; records; imported; omitted; status; date };
type AuditEvent = { id; timestamp; actor; action; entity; result; before?; after?; hash; parentHash };
type Config = { rbac; policies; variants[]; services[] };
type UiState = { route; filters; search; selectedId; drawer; modal; toasts; page };
```
- Store in memory + `sessionStorage`; derive counts/KPIs from arrays rather than hard-coding after first load.
- Cross-screen: one store instance; admin and specialist modes read the same fixtures and apply scoped views.

## Reset/reload behavior
- **Reload**: restores `sessionStorage` (`cne-admin-demo`), preserving role, filters, and mutations for demo continuity.
- **“Reiniciar demo”**: clear `sessionStorage`, reseed fixtures, return to `panel-administracion` as administrator; confirm if there are unsaved changes.
- **New browser session/incognito**: fresh seed.
- **Role switch**: does not reset data by default; only changes visible scope. Offer “Reiniciar datos” separately.
