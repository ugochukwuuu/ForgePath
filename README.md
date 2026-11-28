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
- Versioned offline caching of all application files, content modules, grading code and active illustrations. `asset-manifest.json` currently contains 174 entries. Only caches prefixed `forgepath-` are retired.

## Complementary explanations

All 75 lessons retain their technical explanation and immediately follow it with a visible “In simpler terms” interpretation. This also covers story-to-engineering transitions, all 156 code annotations, 83 vocabulary entries and feedback for all 225 quiz choices. Incorrect choices explain their particular misconception. Failed coding checks pair the observed result or error with accessible guidance and a lesson-specific reminder; passing feedback explains the limits of the supplied checks.

The companion text is individually authored in `content/interpretations.js` and the three `content/explanations-*.js` modules. `curriculum.js` joins these bundles to the existing lessons, while `explanation-view.js` consistently renders and escapes both layers. Missing lesson bundles or mismatched code-annotation counts fail during curriculum loading. Future chapters need companion text as part of their content, including explanations for each answer choice.

## Illustrations

The original artwork is `story-images/ledger-v2.png`, `atomicity-v2.png` and `idempotency-v2.png`. The 72 new chapters use topic-specific SVG concept diagrams, each with a desktop and mobile layout. `scripts/build-curriculum-assets.mjs` generates these local diagrams and the offline manifest from the authored concept labels. The SVGs are explanatory diagrams, not newly generated cartoon scenes. An attempted raster-generation pass failed because the image service connection failed; no runtime image provider or AI tutor was added.

Every image has descriptive alternative text and a concept caption. One overview illustration or diagram accompanies the four pages of its chapter; separate scene-by-scene artwork is not implemented. Earlier WebP assets are retained but unused.

## Offline and progress

Open the app once on a secure origin and wait for “Ready for offline reading”. Cached stories and local grading then work without the server. Browsers may evict caches or storage. Progress belongs to the exact origin: changing hostname, port or device creates a separate storage area. Service workers work on localhost; a phone using the laptop's plain HTTP LAN address normally cannot install an offline worker.

After source edits, increment `CACHE` in `sw.js`. Reload to install the new worker, then reload again if the open page still shows the previous version.

## Verification

`npm test` runs 16 automated checks covering 75 reference solutions against 315 exercise cases, rejection of unchanged starters, lesson completeness, unique stories, prerequisite validity and cycles, progress compatibility, argument mutation, object comparison, allocation invariants and offline asset/dependency coverage. Complementary-explanation checks cover every lesson, all answer outcomes, technical-content preservation, practice guidance and escaped rendering. Reference solutions stay in `tests/`, outside the offline manifest and UI.

Browser verification of the complementary layer covered story transitions, definitions, vocabulary, code annotations, selected misconceptions, syntax errors, failed checks, successful grading and prerequisite unlocking. The phone layout was checked at 390 × 844. After stopping the test server, the app reloaded and opened the previously unvisited original ledger chapter with its new companion text. Earlier checks also covered stage-nine project assignments, prerequisite gating, mobile diagrams and infinite-loop recovery.

## Still to build

All 75 topics now have compact authored chapters. These are introductory learning units, not an assertion that one question and a small function establish professional mastery. Practical project work requires separate implementation and review. Authentication, a central progress database, cross-device/offline synchronisation and a container-isolated PostgreSQL exercise runner remain unfinished. The local server is not an authenticated private hosted service. The learning runner is for personal exercises, not hostile code or public multiuser hosting.

The atomicity lab checks balanced entries; it does not simulate transaction guarantees. The lesson distinguishes these ideas. SQL snippets are teaching material and are not executed.

All new labs state their boundaries. Cryptography labs use explicitly named fixture metadata, not actual signature or password verification. Infrastructure, database and distributed-system labs model small deterministic rules; they do not provision or run those systems. The career chapter asks learners to check current official vacancies and eligibility instead of asserting changing hiring or legal facts.

## Authoring

Teaching content lives in `content/`, grouped by stage. `content/author.js` normalises the lesson structure; it does not generate generic lesson prose. `curriculum.js` joins the original and new lessons in roadmap order and assigns prerequisites. After content or concept-label changes, run `npm run build:content`, `npm test`, and increment `CACHE` in `sw.js`. Do not add reference solutions to the application asset list.

## Vercel deployment

Import the GitHub repository into Vercel. The committed `vercel.json` uses the Other/static framework setting, runs the tests and `npm run build`, and publishes `dist/`. No environment variables or runtime server are required for this version. The build copies only declared app assets and the service worker; tests, reference solutions, notes and the local server are excluded. Service-worker update files have explicit revalidation headers.

The hosted version still stores progress in each browser. Hosting does not add authentication or cross-device synchronisation.
