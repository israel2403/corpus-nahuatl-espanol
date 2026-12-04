# Corpus Náhuatl–Español prototype context

The prototype demonstrates collection, linguistic review, and administration of a Náhuatl–Spanish speech corpus. The interface is in Spanish. The thesis requirement is three independent recordings per word or phrase from each contributor. Repeated recordings capture within-speaker variation and support review of individual takes. The project uses three takes as its collection protocol.

## Run locally

From this directory:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open these pages in the same browser profile and origin:

| Interface | URL |
| --- | --- |
| Administration | http://127.0.0.1:4173/web-mockups/prototipo/#/panel-administracion |
| Contributor | http://127.0.0.1:4173/mockups/prototipos/colaborador.html |
| Specialist | http://127.0.0.1:4173/mockups/prototipos/especialista.html |

The application uses plain HTML, CSS, and JavaScript. Serving a subdirectory directly also works with Python's HTTP server, but using separate ports isolates browser storage. The `contributions.js` links in both app directories point to the shared implementation. Keep the relative links and their target together when packaging the project. See [the Spanish startup guide](LEVANTAR-PROTOTIPO.md).

## Implementation map

- `mockups/prototipos/app.js` implements both role-specific interfaces. Contributors enter metadata, select three audio files, save a draft contribution, and synchronize it. Specialists can listen to the files, record an individual decision, request a correction, and view review history.
- `shared/contributions.js` implements local audio and contribution storage. Audio blobs are stored in IndexedDB and keyed by SHA-256. Contribution metadata is stored in localStorage. Role session and draft state use sessionStorage. The application uses fictional accounts and shares data locally within one browser profile and origin.
- `web-mockups/prototipo/js/store.js` reconciles published contributions with administrative records and validation tasks and provides the four-speaker example. `views.js` renders the corpus, validation queue, related contributions, history, and corpus CSV. `app.js` handles navigation, filters, and exports.
- `mockups/` and `web-mockups/` also contain design references. The executable entry points are the HTML pages listed above.

## Collection and review rules

- Each contribution is one expression in a variant from one contributor. The duplicate check normalizes case, Unicode, and whitespace while preserving diacritics. Different contributors can submit the same expression as separate contributions.
- The contributor must submit exactly three audio files. Matching file hashes are rejected within a set. Hashes identify identical files and do not establish that two files contain different pronunciations.
- The specialist reviews each take individually. A set is approved once all three takes are correct. An incorrect take can receive a correction request. The contributor can replace that take while preserving the other two and the earlier decision history.
- On the specialist home screen, the daily targets are five words and three phrases. Progress counts a contribution after all three takes receive a decision, including incorrect decisions. Partial reviews do not count. The day is based on local browser time.
- The administrative **Grabaciones** filter offers **Conjunto de tres**, **Muestra histórica**, and **Sin tomas**. Historical audio references and text-only records are excluded from the three-take count. The simulated import wizard currently adds text records.

## Demo and verification

- Open **Registros**, enter `DEMO-SALUDO`, and select **Conjunto de tres**. The phrase **Kuali tonali, noikni** appears as four contributions with three takes each. In a row's detail, use **Aportaciones de la misma expresión** to switch contributors and **Historial del registro** to inspect decisions. `DEMO-SALUDO-3` shows an incorrect take, a correction request, a replacement, and a subsequent approval. The sample has simulated takes and no playable audio assets. See [DEMO-SALUDO.md](DEMO-SALUDO.md).
- Contributor accounts **Colaborador 1** and **Colaborador 2** can be used to test independent submissions of the same expression. For an end-to-end test, select three actual audio files, save, synchronize, review the takes under **Especialista**, and inspect the updated corpus record and CSV.
- JavaScript syntax and a temporary Node harness passed checks for the three-take rule, duplicate rejection, separation by contributor, administrative reconciliation, the correction history, CSV output, and specialist daily-goal counting. The harness was not added to the project. Live file upload and audio playback still need a manual browser check because the agent environment blocked local HTTP socket creation.

## Research references

- [Collection and Analysis of Repeated Speech Samples: Methodological Framework and Example Protocol](https://pmc.ncbi.nlm.nih.gov/articles/PMC12326161/)
- [LREC 2022 study of within-speaker variation across repetitions](https://aclanthology.org/2022.lrec-1.207.pdf)
