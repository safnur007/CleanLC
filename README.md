# CleanLC

**Clean documents. Confident exports.**

CleanLC is a proposed pre-bank export documentation auditor for Bangladesh’s garment exporters and commercial departments. AetherMind 2026 National Innovation Challenge, category 2.5, Industry and Enterprise Automation.

[Open the live prototype](https://cleanlc.vercel.app/)

## Round 1 competition prototype

The [Round 1 prototype](https://cleanlc-round-one.vercel.app/) is the four-view, light-theme submission mockup for Team six-seven. Load the Dhaka RMG sample to walk through five documents, five findings, human confirmation, and the two routing outputs. The readiness indicator tracks review progress for the sample. Browser file selections display filenames only. The architecture and pilot measures are proposals.

Use the commands below from the repository root. The standalone build writes static files to dist-prototype.

~~~sh
npm ci
npm run dev:prototype
npm run build:prototype
npm run e2e:prototype
~~~

The Round 1 UI uses React, Vite, Tailwind CSS, Lucide, and Recharts. Its only audit fixture is src/data/mockAuditData.ts. Codex helped author the UI, fictional data, and tests. OpenAI ImageGen helped explore the composition. The deployed document illustrations are rendered in HTML and CSS.

[Intake screenshot](docs/round-one/intake.png) · [Auditor screenshot](docs/round-one/auditor.png)

## Why CleanLC

A single export shipment can rely on a letter of credit, invoice, packing list, bill of lading, EXP form, and certificate of origin. Differences across those documents can slow a bank submission. CleanLC proposes one workspace for tracing a discrepancy to its evidence, recording a human decision, and preparing a report for internal handoff.

## Try the prototype

1. Select **Launch interactive demo** to see export operations, or **Open sample bundle** to go straight to a staged fictional case.
2. Open a case and select **Load sample export bundle** if you started with a partially staged bundle.
3. Select **Run demo audit**, then choose a finding. Open the affected evidence, zoom in, or compare the two source documents side by side. Drag the inspector divider on a wide display or focus it and use the arrow keys.
4. Accept a suggestion for internal review or reject it, add a note, and mark the finding as reviewed.
5. Open **View audit report** to see the review record, unresolved discrepancies, and next actions. **Print / save PDF** opens the browser’s print dialog.
6. Use **Reset demo** to restore the sample workspace.

The workspace includes three fictional cases, a review queue, grouped case lists, and a document navigator. Open **Commands** or press **Ctrl+K** on Windows or **⌘K** on macOS to find navigation and sample workflow actions. The product site includes independent simulations for intake, comparison, review, and reporting.

## Screenshots

![Redesigned CleanLC product page](docs/redesign/after/home.jpg)

![Redesigned CleanLC audit with side-by-side source documents](docs/redesign/after/dual-audit.jpg)

See [the redesign verification report](docs/REDESIGN_TEST_REPORT.md) for before-and-after captures, browser results, and limits. [Linear design analysis](docs/LINEAR_DESIGN_ANALYSIS.md) and the [design system](docs/DESIGN_SYSTEM.md) document the reference measurements and CleanLC adaptations.

See the [motion audit](docs/MOTION_AUDIT.md) and [motion overhaul report](docs/MOTION_OVERHAUL_REPORT.md) for animation recordings, browser measurements, and verification. The motion system uses browser-native scrolling, CSS animation, IntersectionObserver, and an on-demand requestAnimationFrame loop.

## Run locally

Use Node.js 22.13 or later and npm.

```sh
npm ci
npm run dev
```

Follow the localhost address shown by Vite.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run e2e
```

The end-to-end command serves the built `dist/` directory. Run the build first. Set `PLAYWRIGHT_CHANNEL=chrome` to use installed Google Chrome. Set `CLEANLC_BASE_URL` to run the suite against an existing deployment. Use `npm run preview` to inspect the production build locally.

## Deploy to Vercel

The current public build is deployed directly from the checked-in frontend source. To enable automatic deployment from GitHub, install the Vercel GitHub integration for this repository and connect it to the existing CleanLC project.

1. Import [safnur007/CleanLC](https://github.com/safnur007/CleanLC) in Vercel using the authorized account. Select `main` as the production branch and leave the root at the repository root.
2. Select **Vite**. Use `npm ci` for install, `npm run build` for build, and `dist` for output. The tracked `vercel.json` configures static hosting and direct navigation to client routes.
3. Deploy. From the resulting public site, open the homepage and refresh a direct path such as `/demo/cases/cl-014/audit`, then run the sample bundle journey.

The build requires no deployment environment variables or app credentials.

## Repository

- `src/` contains the React Router screens, fictional evidence fixtures, temporary session state, and CSS.
- `public/brand/` contains the original SVG mark.
- `tests/` contains fixture consistency checks and the Playwright browser suite.
- `docs/` contains research, design, and browser evidence.

The frontend uses React, TypeScript, Vite, React Router, CSS and SVG, and Lucide icons. Inter Variable and Geist Mono Variable are bundled locally through Fontsource. Development verification uses Node’s test runner, ESLint, Playwright, and axe-core.

## Preliminary round scope

“This repository currently contains only a static interactive frontend prototype developed for the preliminary round of AetherMind 2026. All document processing, AI analysis, compliance checks and audit findings are simulated using predefined fictional data. No backend, database, external API integration or AI/ML implementation is included.”

Local file selection updates the displayed filename in memory. The app never opens or sends the file. Refreshing resets local selections, notes, and decisions. Reports and amendment previews are fictional internal examples. They carry no banking approval or legal authority. UCP 600, ISBP 821, and Bangladesh Bank EXP requirements describe the proposed future scope.

## Attribution and license

OpenAI Codex assisted development, including the motion overhaul, documentation, and authoring of fictional sample data. OpenAI ImageGen produced watermarked internal design explorations during the earlier redesign. The website contains code-native UI and an original SVG mark. Screenshots and motion recordings show the rendered prototype.

This repository retains its original [MIT License](LICENSE).
