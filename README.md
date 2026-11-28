# ForgePath — engineering field guide

A local, zero-dependency engineering academy with a warm editorial interface, illustrated stories and executable JavaScript exercises. Requires Node.js 20 or later.

## Run and check

```powershell
npm start
npm test
npm run build:content
```

Open http://localhost:4173. If that port is occupied, set `$env:PORT='4174'` before `npm start`. There is no compilation step or dependency installation; the server serves the source directly.

## Implemented in v0.4

- All 75 roadmap topics have authored lessons across nine stages. The 72 former outlines now contain topic-specific four-page stories, definitions, analogies, concrete examples, annotated technical snippets, reasoning questions and executable JavaScript exercises.
- Every chapter is open for reading. Assessed practice follows explicit prerequisites; existing payment progress and the original ledger entry point are preserved. Navigation shows the current stage rather than placing 75 chapters in one sidebar.
- New chapters include local concept illustrations in desktop and phone layouts. The three original payment chapters retain their generated story artwork.
- Portfolio chapters and the end-to-end design chapter include practical project assignments with evidence requirements. These are explicitly separate from the automatically graded browser checks.
- Warm ivory reading surfaces, serif story text, sage accents, responsive navigation and reading focus.
- Highlighted JavaScript editing with immediate draft saving, tab indentation, Ctrl/Command + Enter, reset and individual test feedback.
- Mastery requires both reasoning and code checks, in either order. Existing v1 local progress and drafts are retained. The last lesson section and story page resume after reloading.
- A disposable Web Worker inside an opaque-origin sandboxed iframe. A two-second parent timeout removes the runner, keeping accidental infinite loops off the UI thread. The frame's CSP restricts network access and results are escaped before rendering. Grading rejects mutated input and compares objects independently of property insertion order.
- Versioned offline caching of all application files, content modules, grading code and active illustrations. `asset-manifest.json` currently contains 169 entries. Only caches prefixed `forgepath-` are retired.

## Illustrations

The original artwork is `story-images/ledger-v2.png`, `atomicity-v2.png` and `idempotency-v2.png`. The 72 new chapters use topic-specific SVG concept diagrams, each with a desktop and mobile layout. `scripts/build-curriculum-assets.mjs` generates these local diagrams and the offline manifest from the authored concept labels. The SVGs are explanatory diagrams, not newly generated cartoon scenes. An attempted raster-generation pass failed because the image service connection failed; no runtime image provider or AI tutor was added.

Every image has descriptive alternative text and a concept caption. One overview illustration or diagram accompanies the four pages of its chapter; separate scene-by-scene artwork is not implemented. Earlier WebP assets are retained but unused.

## Offline and progress

Open the app once on a secure origin and wait for “Ready for offline reading”. Cached stories and local grading then work without the server. Browsers may evict caches or storage. Progress belongs to the exact origin: changing hostname, port or device creates a separate storage area. Service workers work on localhost; a phone using the laptop's plain HTTP LAN address normally cannot install an offline worker.

After source edits, increment `CACHE` in `sw.js`. Reload to install the new worker, then reload again if the open page still shows the previous version.

## Verification

`npm test` runs 11 automated checks covering 75 reference solutions against 315 exercise cases, rejection of unchanged starters, lesson completeness, unique stories, prerequisite validity and cycles, progress compatibility, argument mutation, object comparison, allocation invariants and offline asset/dependency coverage. Reference solutions stay in `tests/`, outside the offline manifest and UI. Browser checks verify the new first chapter's grading/unlock, stage-nine reading and project assignments, prerequisite gating and phone diagram layout. With the test server stopped, the app reloaded and opened the previously unvisited final chapter with its mobile diagram. Previous v0.3 checks also covered all three original solutions and infinite-loop recovery.

## Still to build

All 75 topics now have compact authored chapters. These are introductory learning units, not an assertion that one question and a small function establish professional mastery. Practical project work requires separate implementation and review. Authentication, a central progress database, cross-device/offline synchronisation and a container-isolated PostgreSQL exercise runner remain unfinished. The local server is not an authenticated private hosted service. The learning runner is for personal exercises, not hostile code or public multiuser hosting.

The atomicity lab checks balanced entries; it does not simulate transaction guarantees. The lesson distinguishes these ideas. SQL snippets are teaching material and are not executed.

All new labs state their boundaries. Cryptography labs use explicitly named fixture metadata, not actual signature or password verification. Infrastructure, database and distributed-system labs model small deterministic rules; they do not provision or run those systems. The career chapter asks learners to check current official vacancies and eligibility instead of asserting changing hiring or legal facts.

## Authoring

Teaching content lives in `content/`, grouped by stage. `content/author.js` normalises the lesson structure; it does not generate generic lesson prose. `curriculum.js` joins the original and new lessons in roadmap order and assigns prerequisites. After content or concept-label changes, run `npm run build:content`, `npm test`, and increment `CACHE` in `sw.js`. Do not add reference solutions to the application asset list.
