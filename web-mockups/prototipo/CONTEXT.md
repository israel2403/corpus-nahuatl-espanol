# Corpus Náhuatl–Español administration console

## Run the prototype

From the repository root, run:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open `http://127.0.0.1:4173/web-mockups/prototipo/#/panel-administracion`. The static app uses browser-native JavaScript and requires no build step. Plus Jakarta Sans loads from Google Fonts when reachable, with local fallbacks in the stylesheet.

The console starts in administrator mode. Use **Rol demo** in the header to switch to Especialista or Colaborador. The collaborator sees an access explanation. To restore the fixtures, switch back to administrator, open **Configuración**, and use the demo reset control. Reset also returns to the dashboard.

## Routes and sources

The hash is the route, and query parameters carry search, filters, sorting, pagination, tabs, and selected details. Unrecognized routes show a recovery screen with a link to the dashboard.

| Route | Export and purpose |
|---|---|
| `#/panel-administracion` | [Dashboard](../panel-administracion/code.html) with corpus metrics and operational alerts |
| `#/directorio-usuarios` | [User directory](../directorio-usuarios/code.html) with invitations, role changes, and account status |
| `#/gestion-especialistas` | [Specialist roster](../gestion-especialistas/code.html) with assignments and workload |
| `#/especialistas-acreditados` | [Accreditation](../especialistas-acreditados/code.html) with credential details and actions |
| `#/ficha-especialista` | [Specialist profile](../ficha-especialista/code.html) with history and queue. Pass the specialist ID using `?id=`. |
| `#/registros-corpus` | [Corpus records](../registros-corpus/code.html) with filters, selected record details, simulated audio, and export |
| `#/seguimiento-validaciones` | [Validation tracking](../seguimiento-validaciones/code.html) with queue assignment and balance controls |
| `#/gestion-catalogos` | [Catalogs](../gestion-catalogos/code.html) with taxonomy, labels, and consolidation |
| `#/importaciones-datos` | [Imports](../importaciones-datos/code.html) with batch history, provenance, and ingestion |
| `#/bitacora-auditoria` | [Audit](../bitacora-auditoria/code.html) with filters and before/after details |
| `#/configuracion-plataforma` | [Configuration](../configuracion-plataforma/code.html) with permissions, policy, variants, and simulated services |

The import wizard adds four modal stages for file and metadata selection, mapping, validation, and final confirmation. This keeps incomplete work out of the catalog and queue. Catalog consolidation adds an impact preview with a unique record count and requires a reason before confirmation. The role and unknown-route recovery screens give users a way back to an available view.

## Code and shared state

- `index.html` mounts the shell and loads the scripts in dependency order. `styles.css` defines shared tokens, layouts, responsive breakpoints, and motion.
- `js/data.js` defines the fictional fixtures and helper functions. Entity relationships use stable IDs. For example, `esp-tizoc-0894` represents Dr. Tizoc Hernández Gómez and includes the shorter Dr. Tizoc Hernández alias. `adm-arcos-001` represents Dr. Emilio Arcos Morales and holds the Arcos name variants. See the seed records for other identities.
- `js/store.js` owns mutations and derived metrics. Queue assignments and corpus metadata share record IDs. A reassignment updates the task and linked record, and workloads are derived from tasks. Revocation transfers outstanding tasks and updates the linked user and accreditation. A new specialist role creates a roster entry. A linked specialist role is removed through the profile to capture the successor and rationale.
- `js/views.js` renders the 11 screens, form dialogs, and details from shared state and route parameters. `js/ui.js` supplies reusable formatting, overlays, focus management, and notifications. `js/app.js` handles routing, browser events, and simulated delays.
- The store persists per tab using `sessionStorage` under `cne-admin-demo`, with an in-memory fallback if storage is unavailable. Refresh reloads saved mutations and URL state. Unconfirmed drafts remain in memory only. Reset reseeds the store. Demo permissions are evaluated from the role and RBAC fixture.

## Simulation and design

- In **Usuarios → Invitar usuario**, enter the invitee's name, age in years, gender and email. The gender field includes **Prefiero no responder**. Add an optional HTTPS URL for Android installation. The new pending user's drawer has **Copiar invitación** for sharing the message manually. The message includes the name, role, and optional link. Age and gender stay in the local demo record. Existing fixtures may show **Sin registrar**. Production distribution would use an official HTTPS install page with a signed APK and separate account activation.
- **Agregar especialista** and **Acreditar Especialista** also accept an optional HTTPS Android installation URL. The link is stored on the linked user and can be shared via **Copiar invitación** on the specialist profile.
- Open **Importaciones** and use the example batch to create 116 valid records from 120 declared rows, with four omitted. The import also creates one pending validation per new record, a batch, and an audit event. A local file selection uses its name and validates its extension and size. Rows are synthetic and based on the declared counts. Mapping, deduplication, and normalization selections are recorded in the audit event. File contents stay local and are not parsed.
- Turn on **Fallos** in the header before starting an import or pressing the sync button to reproduce a controlled failure. Close the import, turn **Fallos** off, and reopen the wizard for a successful run. Closing the wizard while a confirmation waits cancels the simulated write.
- Merge a source label into a different active target and enter a reason. Preview, mutation, and audit use the same impact calculation. The toast offers undo while the affected references still match the merge result.
- Historical audio references are marked separately. Contributor audio uses actual files shared locally with the specialist and administration interfaces. See the [Spanish startup and three-take walkthrough](../../LEVANTAR-PROTOTIPO.md). Roles, integration responses, and batch signatures are simulations. The console covers validation oversight. The mobile review workflow is documented in the [mobile specialist analysis](../../mockups/analysis/specialized-user.md).
- The shared desktop shell retains the green palette and Spanish copy. Narrow layouts adapt the navigation and allow tables to scroll. Page, drawer, dialog, toast, and progress animations use shared CSS with a reduced-motion override. Overlays support Escape, focus containment, dismissal, and focus restoration to an available trigger.

## Verification

JavaScript syntax checks and a Node harness with browser API stubs passed. The harness rendered all 11 indexed routes and the unknown-route recovery screen. It also checked drawer data selection, role promotion, specialist revocation, queue reassignment and workload changes, catalog merge and undo, rejected import inputs, successful import propagation, store reload, and reset.

Local HTTP serving and Chromium startup were blocked by sandbox socket restrictions. Browser layout and screenshot fidelity, keyboard and focus behavior, browser history, and the complete manual acceptance checklist still need an interactive browser pass.

See the [web mockup index](../INDEX.md), [analysis overview](../analysis/README.md), and [manual acceptance scenarios](../analysis/prototype-acceptance.md).
