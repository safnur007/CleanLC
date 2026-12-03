# CleanLC preliminary prototype verification

## Environment

- Windows, Node.js 24.19.0, Vite 8.4.1, and Playwright 1.65.2 against the static production build.
- Chrome 157.0.8103.80, with viewport widths of 390, 768, 1280, 1440, and 1920 pixels.
- The browser connector timed out on loopback. Local Playwright with installed Chrome exercised the production build. Local loopback required execution outside the network-restricted sandbox.

## Build and fixture checks

| Command | Result |
| --- | --- |
| `npm run lint` | Passed |
| `npm run typecheck` | Passed |
| `npm test` | Passed, two tests covering fixture evidence and the three case types |
| `npm run build` | Passed. Vite emitted static files to `dist/`. |
| `npm run e2e` | Passed, nine browser tests on the local production build and nine against the public deployment. |

## Public production deployment

Vercel deployed the frontend source from Git commit `72509be` to [cleanlc.vercel.app](https://cleanlc.vercel.app/). The CLI builds from the checked-in lockfile and emitted asset names matching the local build. Vercel selected Node.js 26.x from the repository’s engine range. The public homepage and direct audit route opened in the browser, and the hosted site passed the same nine Playwright checks, including the full audit journey.

Deployment used the Vercel API’s direct source upload. Connecting automatic deployments to GitHub requires installing the Vercel GitHub integration for CleanLC.

## Browser evidence

The core test follows homepage comparison → operations → case search, sort and filter → sample bundle → staged audit → linked document evidence → human review decision → sample amendment → report → reset. Separate tests exercise filename handling, direct navigation and refresh, alternate cases, mobile document switching, keyboard focus, and automated accessibility checks.

| Browser check | Result |
| --- | --- |
| Desktop sample journey and reset | Passed. The console recorded zero warnings or errors during the journey. The browser made zero cross-origin requests. |
| Case routes, filenames, and refresh | Passed. Choose, drop, replace and remove affected displayed names. Refresh restored the fixture state. |
| 390px mobile journey | Passed. The quick launch, evidence switch, rejection action and collapsible navigation worked. |
| Horizontal overflow | Passed across seven routes at all five viewport widths. |
| Keyboard and automated accessibility | Passed. The skip link and dialog focus restoration worked. Axe reported zero WCAG 2.0/2.1 A or AA violations on the seven checked routes. |

### Captures

| Screen | Chrome screenshot |
| --- | --- |
| Public product page | [Desktop](screenshots/landing.jpg) · [Mobile](screenshots/landing-mobile.jpg) |
| Prototype details | [Desktop](screenshots/about.jpg) |
| Operations | [Desktop](screenshots/operations.jpg) |
| Export cases | [Desktop](screenshots/cases.jpg) |
| Bundle intake | [Desktop](screenshots/bundle.jpg) |
| Simulated progress | [Desktop](screenshots/audit-progress.jpg) |
| Audit review | [Desktop](screenshots/review.jpg) · [Mobile findings](screenshots/review-mobile.jpg) · [Mobile evidence](screenshots/evidence-mobile.jpg) |
| Sample amendment | [Desktop](screenshots/amendment.jpg) |
| Audit report | [Desktop](screenshots/report.jpg) |

### Refinement passes

1. **Layout and hierarchy.** The baseline desktop headline wrapped the serif line. The tighter hero and shorter serif scale improved alignment with the comparison surface and brought the workflow into view. The review view puts document selection over the paper and finding selection over the inspector.
2. **Typography, color, and component consistency.** Reduced tracking made headings easier to scan. The app retains the concept’s ruled ledger, evergreen navigation, single active nav treatment, and contrasting paper. The evidence colors vary with the fixture’s severity. Fictional case details replace concept placeholders.
3. **Interaction and accessibility.** The entire case row now opens the case through one linked LC reference. Mobile evidence controls scroll to and focus the highlighted field. The corrected mobile headline breaks at word boundaries, dialogs restore trigger focus, and text remains fully opaque during entry motion.

### Design comparison

| Reference element | Rendered treatment |
| --- | --- |
| Ivory hero with green serif accent | Three-line desktop headline with tighter gutters and mobile reflow |
| Evergreen comparison surface | Connected paper tiles, compact finding panel, and live comparison selection |
| Trade-ledger dashboard | One summary strip, compact severity chart, shipment list, and tabular case data |
| White paper review with severity mark | Case-specific HTML document previews with page navigation and native text selection |
| Expected and observed values | Adjacent values, source links, and explicit recommendation and reviewer controls |
| Print-style report | White masthead, ruled case details, and a prominent simulation label |

## Competition scope

The source contains predefined demonstrations and temporary frontend state. Selection and drop handlers access filename metadata only. The browser renders static fictional records without executing OCR, extraction, AI/ML, or real compliance evaluation. No runtime service, database, serverless function, account creation, or external API is part of the prototype. A recommendation and a completed human review leave the source discrepancy unresolved until a real document is corrected outside the prototype.

## Internal assessment

| Criterion | Score | Basis |
| --- | ---: | --- |
| Visual originality | 14/15 | Original identity and a comparison diagram tied to sample evidence |
| Enterprise appearance | 14/15 | Consistent ledger, document viewer, and report treatment |
| User experience | 13/15 | Direct sample entry and a short review sequence. Finding selection uses a compact dropdown. |
| Interactivity | 13/15 | End-to-end review, evidence, document intake and printable report. Split panes have a fixed desktop ratio. |
| CleanLC relevance | 15/15 | All six document types and the requested discrepancy examples are represented across three cases. |
| Technical quality | 8/10 | Typed fixtures, reproducible static build and automated coverage. Browser coverage is Chromium-based. |
| Responsive design | 4/5 | Dedicated mobile review switch and responsive tables. Evidence and findings swap views on narrow screens. |
| Competition compliance | 10/10 | Static product with simulation labels and fictional data. |
| **Total** | **91/100** | Internal assessment using the requested weights. |

Manual screen-reader testing and cross-engine testing in Safari and Firefox were outside this run. The print action uses the browser’s PDF support. Refresh returns the demo to its initial state.
