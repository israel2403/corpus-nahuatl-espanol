# OpenCode prompt for the Náhuatl–Español corpus mockups

Analyze the mockups from the following directory and write the findings as Markdown files in its `analysis/` subdirectory. Create the subdirectory if needed.

`/home/isra/Projects/master/corpus-nahuatl-spansih/prototype/mockups`

The Markdown files will be the handoff for building two independently usable, interactive prototypes: one for a general user (including the contributor journey where supported by the mockups) and one for a specialized user (including linguistic review and validation where supported). This run is for analysis and documentation only. Keep the source mockups intact.

## Inspect the source files

1. Read `INDEX.md` and `INDEX.json` and reconcile them with the actual directory contents. The current index lists 24 screen folders.
2. Inspect every screen folder. Read its `code.html` and `DESIGN.md`, and open its `screen.png` visually. Read any additional mockup assets or notes you find. If any source cannot be inspected, identify the exact file and the limitation.
3. Determine whether repeated names represent sequential steps, alternate designs, role-specific versions, or different states. Do not infer order from folder suffixes or ZIP names alone. Pay particular attention to the variants of Iniciar sesión, Nueva Grabación, Detalle de Registro, Corpus Náhuatl–Español, and Decisión de Validación.
4. Give every screen a role assignment of general, specialized, shared, or unresolved. Cite workspace-relative source paths for important claims, adding HTML line numbers or element labels where useful. Distinguish what is directly visible or implemented, what is inferred, and what is proposed for the demo. Record conflicts between the screenshot, HTML, and design notes.

## Write these Markdown deliverables

- `analysis/README.md` — Link to all deliverables, summarize both profile journeys, and list the decisions most likely to affect implementation.
- `analysis/screen-inventory.md` — Cover every screen folder separately. Record the title, role, variant or state, layout and visible content, interaction controls, plausible entry and exit points, source files, and any discrepancies. Include a coverage table showing whether each screenshot, HTML file, and design file was reviewed.
- `analysis/general-user.md` — Map the general-user experience from its entry screen, including sign-in, corpus browsing, record details, and contribution, recording, or audio metadata wherever the sources support those flows. Include a navigation map and a screen-by-screen interaction specification.
- `analysis/specialized-user.md` — Map the specialized-user experience from its entry screen through the review queue, linguistic review, morphological tagging, validation decisions, and validated records wherever the sources support those flows. Include a navigation map and a screen-by-screen interaction specification.
- `analysis/shared-design-and-simulation.md` — Document reusable components, typography, colors, spacing, responsive behavior, and Spanish UI copy. Preserve Náhuatl spellings and diacritics from the sources. Specify fictional seed data, simulated authentication and audio, role-specific access, and the minimal local state needed to keep changes consistent as the user navigates. Specify when demo state resets and whether any state survives a reload.
- `analysis/prototype-acceptance.md` — Provide a runnable-by-hand checklist for both prototypes, with click sequences and expected outcomes. Include a decision log for ambiguous variants and gaps, with a recommended reversible default and supporting evidence.

## Specify the interactions

For each visible action in the two user journeys, state the originating screen, trigger, prerequisite, destination or in-place change, local state update, and user-visible feedback. Include expected back, cancel, close, retry, or undo behavior where relevant. Identify decorative elements and controls whose intended behavior is unclear. Propose the lightest useful interaction for gaps and mark it as a demo decision.

The finished prototypes should feel like real apps: users can navigate with clicks or taps, fill out forms, interact with dialogs, see transitions, and receive relevant confirmations or errors. Cover loading, empty, disabled, success, and error states where they matter. Describe when transitions and notifications appear, how users dismiss them, and how keyboard focus and reduced motion should work. Avoid making up visual requirements where the mockups already answer them.

Use deterministic simulated behavior and fictional data for anything that would normally require a backend, real account, microphone, upload, review service, or network call. Describe how demo actions carry through the flow. For example, where supported by the sources, a submitted recording should show the corresponding status in the contributor journey, and a validation decision should update the relevant specialist lists and record detail. State whether the two demos share any fixture data and how each remains usable from a fresh start.

Before finishing, verify that every indexed folder and any additional screen folder is accounted for, every proposed interactive control has an outcome, both journeys have a clear start and completion path, and each Markdown link resolves. Report the files created, the coverage count, any unreadable sources, and the most consequential unresolved decisions.
