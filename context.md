## Story Mode — Image Generation Responsibility

**Google Antigravity is responsible for generating and integrating all illustrations used throughout ForgePath.**

Image generation is part of the development workflow, not a feature that requires an AI image-generation service inside the application.

### Requirements

1. **Generate actual illustrations:** For every Story Mode lesson, Antigravity must generate the relevant visual assets rather than leaving image placeholders or relying on external image URLs.

2. **Maintain visual consistency:** Establish a cohesive illustration style across the curriculum, with consistent characters, environments, colors, and visual storytelling conventions where appropriate.

3. **Illustrate technical concepts:** Images must reinforce the concept being taught, including the underlying problem, the reasoning behind its solution, and its connection to real engineering principles.

4. **Integrate generated assets:** Save illustrations in the project's local assets directory and reference them directly from their corresponding lessons.

5. **Support offline access:** All illustrations must load locally without requiring an internet connection.

6. **Use multiple illustrations when appropriate:** Complex concepts may require sequential illustrations to communicate how a system works or why a particular engineering solution exists.

7. **Avoid decorative-only images:** Every illustration should contribute to understanding, visualization, or retention.

### Important Constraints

- Do not implement an AI tutor.
- Do not integrate image-generation APIs into the user-facing application.
- Do not require users to generate images themselves.
- Do not leave unfinished illustration placeholders in completed lessons.
- Antigravity must use its available image-generation capabilities during development to create the assets.

**Definition of done:** A Story Mode lesson is not considered complete until its explanations, illustrations, technical connections, and learning activities have been implemented and verified.

## Current implementation handover — 27 November 2026

Continue the existing vanilla JavaScript application. Preserve the warm ivory, sage and peach editorial direction: elegant serif reading text, compact navigation and quirky conceptual illustrations. The rejected dark developer-dashboard direction must not return.

The v0.4 interface and 75-topic authored curriculum are implemented. The roadmap uses a compact connected stage selector and topic detail panel. Every lesson has four story pages, a concept explanation, annotated technical example, reasoning check and JavaScript lab. The 72 new chapters add definitions, analogies, concrete examples, explicit lab boundaries and primary-reference reading links. Drafts save while typing; the current lesson section and page resume after reload. Chapter checks can be completed in either assessment order.

The original generated artwork is in `story-images/*-v2.png`. New chapters have precise concept-diagram SVGs in desktop and mobile layouts, generated locally by `scripts/build-curriculum-assets.mjs`. A new raster-generation attempt failed due to an image-service connection failure; no replacement cartoon scenes were generated during this expansion. There is one overview visual per chapter, reused across its four pages. All active assets are listed in `asset-manifest.json` and cached offline.

`progress.js` owns progress validation and mastery updates. `runner.js` owns the disposable worker inside an opaque-origin iframe. Keep the parent timeout, network CSP and escaped output. This is a personal exercise runner, not a general-purpose hostile-code service.

All 75 topics have authored chapters; none remain story seeds. Reading is open for all chapters. Assessed practice follows explicit prerequisite ids, with the original ledger entry point and stored payment progress preserved. The sidebar lists one stage at a time. The app labels completion as chapter checks passed, not proof of professional competence. Stage-nine project assignments require separate real implementations and evidence, and are not automatically graded.

Hosted authentication, central persistence/sync and a genuinely isolated PostgreSQL lab remain unfinished milestones. Hosting alone does not provide these capabilities. All browser labs execute JavaScript models only; cryptography examples explicitly use test fixtures, not production verifiers. Reference implementations are in `tests/reference-solutions.js` and excluded from the offline app manifest.

Run `npm test` after learning-engine changes. Increment the cache name in `sw.js` whenever cached source or active assets change. Consult `README.md` for verified behaviour and limitations.


## Instructional Writing Standard — Dual-Layer Explanations

Every important technical concept uses two complementary explanation layers.

**Layer 1 — Technical explanation.** Accurate, professional engineering terminology. Resembles high-quality documentation or textbook language. Preserved as-is; never removed for simplicity.

**Layer 2 — Plain-English interpretation.** Immediately follows the technical explanation. Expresses the same idea accessibly, makes implicit reasoning explicit, connects technical terms to concrete situations, and avoids inaccuracy through oversimplification. Supplements the technical explanation; does not replace it.

Both layers explain the same concept from different levels of abstraction. The plain-English layer helps the learner decode the technical layer. When possible, explicitly connect technical keywords to simpler descriptions.

### Application scope

Apply dual-layer explanations to: concept definitions, story-to-technical transitions, code walkthroughs, terminology introductions, assessment feedback, and explanations of mistakes. Story Mode remains narrative; use dual-layer when introducing or explaining a technical principle within the story.

### Vocabulary building

Introduce professional terminology deliberately and reuse it throughout the curriculum. The learner should become increasingly comfortable reading technical explanations. Never remove the simpler layer merely because the learner has progressed.

### Definition of done for each concept

The learner finishes with two abilities: they can explain the concept naturally in their own words (understanding), and they can recognise, interpret and correctly use its professional terminology (technical fluency).

**Principle: Don't remove complexity from the subject. Build a bridge that makes the complexity understandable.**

## Complementary explanation implementation — 28 November 2026

The dual-layer standard is implemented across all 75 lessons, including the three original payment chapters. Individually authored companion bundles live in `content/interpretations.js` and `content/explanations-*.js`. They cover concept definitions, story transitions, 156 code annotations, 83 vocabulary entries, all 225 answer-choice outcomes and lesson-specific coding guidance. `explanation-view.js` renders technical text first, followed by a visible “In simpler terms” paragraph, and escapes authored and execution output.

Preserve the technical layer and the existing exercise contracts when extending this work. Add a companion bundle for every new lesson, align code interpretations with its annotations, and provide a specific interpretation for each incorrect choice. Curriculum loading rejects missing bundles and annotation-count mismatches; `tests/explanations.test.js` checks coverage, preservation, rendering and feedback. All 16 automated checks pass. The static build and v9 offline cache include the new modules. Desktop, phone, assessment and offline browser checks passed locally; this update has not been deployed to Netlify.
