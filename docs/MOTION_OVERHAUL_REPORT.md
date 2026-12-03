# CleanLC motion overhaul

The overhaul covers the public product journey and the existing simulated audit workspace. The [baseline audit](MOTION_AUDIT.md) records the original behavior and the checks that informed the work.

## What changed

| Area | Baseline problem | Change |
| --- | --- | --- |
| Hero | A shared entrance moved the headline as a single block and gave the product layers little hierarchy. | A two-line mask staggers the typography by 118 ms. Copy and actions follow, while the window, document navigator, paper, inspector, and evidence arrive independently. |
| Product story | A shared section reveal used similar timing for unrelated workflow steps. | Intake stages documents and progress. Comparison draws the connection before showing the result. Review stages the decision and gives the final milestone focus. The report reveals its approval hierarchy progressively. |
| Scroll and navigation | Route-specific resets competed with browser history, and the sticky header overlapped anchor destinations. | A shared route coordinator owns entry positions. Same-page anchors use native smooth scrolling, the intended offset is 12 px, and the navigation indicates the current section. |
| Pointer | Pointer movement directly updated the scene with each event. | A single on-demand animation frame interpolates bounded tilt, paper depth, and lighting. Geometry is cached, outputs stop writing at rest, and route and visibility changes clean up interaction state. |
| Audit controls | Evidence near either edge needed reliable repositioning, and the first animation pass briefly clipped highlighted numbers. | The document viewer brings the active field into view. An animated outline keeps the full evidence value readable. A stable announcement region supports rapid comparison changes. |
| Workspace focus | In WebKit the case action menu could close before the action ran, and closing an amendment preview could lose the trigger. | Menu actions retain focus through activation, and the amendment trigger explicitly receives focus before opening. |

## Implementation and refinement

The React components expose separate CSS animation layers. CSS controls stagger, easing, and visual state. IntersectionObserver starts section sequences when their content reaches the viewport. Browsers supporting CSS scroll timelines add gentle hero travel. Native input handles wheel, touch, scrollbar movement, keyboard, and browser history, with no runtime motion dependency added. Pointer animation writes only the transforms that change. The reduced-motion rules display each state directly, remove motion delays and pointer tilt, and use instant anchor and evidence positioning.

The first pass established typography, layering, and scroll behavior. The second used captures of the complete sample workflow to correct evidence clipping and refine the timing of the product sequences. The third used a Chrome pointer trace to simplify transform writes and a multi-engine pass to identify focus and history regressions.

## Evidence

| Screen | Before | After |
| --- | --- | --- |
| Desktop landing | [Local](motion/before/local.jpg) · [Production](motion/before/production.jpg) | [Hero](motion/after/home.jpg) |
| Landing workflow | [Journey recording](motion/before/journey.webm) | [Journey recording](motion/after/journey.webm) |
| Product sequences | | [Intake](motion/after/intake.jpg) · [Comparison](motion/after/comparison.jpg) · [Review](motion/after/review.jpg) · [Report](motion/after/resolution.jpg) |
| Mobile landing | [390 × 844](motion/before/mobile.jpg) | [390 × 844](motion/after/mobile.jpg) |
| Audit workspace | [Audit review](motion/before/audit.jpg) | [Side-by-side evidence](motion/after/audit.jpg) |
| Additional route review | | [About](motion/after/about.jpg) · [Operations](motion/after/operations.jpg) · [Export cases](motion/after/cases.jpg) · [Document bundle](motion/after/bundle.jpg) · [Audit report](motion/after/report.jpg) |

## Browser and accessibility verification

Lint, TypeScript, the two fixture tests, and the Vite production build passed. Playwright verified the 18-test suite in each local browser below. The viewport checks covered 1920 × 1080, 1440 × 900, 1366 × 768, 1280 × 800, 1024 × 900, 768 × 1024, and 390 × 844.

| Browser | Local production build | Public production |
| --- | ---: | ---: |
| Chrome | 18 passed | 18 passed |
| Firefox | 18 passed | |
| Playwright WebKit on Windows | 18 passed | |

The browser suite covers public links and active navigation, hash reloads, back and forward restoration, fast reverse scrolling, reduced motion, resizing mid-entrance, rapid comparison changes, pointer exit and route cleanup, and touch-emulated entry. The complete sample flow verifies case search and filters, file selection and drag-and-drop, bundle loading, simulated progress, source navigation, document comparison, evidence zoom and panel resize, review and amendment actions, report print styling, and demo reset. The full Chrome flow logged zero browser errors or warnings and made no off-origin requests.

For the final reference check, the public CleanLC build and Linear were opened at 1440 × 900. CleanLC advanced through the complete 3,840 px scroll range in 256 px wheel increments and returned to 0 after each rapid reverse. Its Workflow section settled 12 px below the sticky header. The comparison examined each site's text and product timing in context. Their page lengths and workloads differ. [Linear](https://linear.app/)

The axe runs reported zero serious or critical violations across seven routes. Keyboard checks exercise the skip link, command palette, row navigation, and dialog escape and return. The Windows WebKit test explicitly focuses the skip link before activating it because its test shell omits links from default Tab navigation. Chrome's mobile test emulates a touch swipe. These checks used browser emulation for touch, with no physical-device trackpad or touch run and no manual screen-reader session.

## Performance measurements

Chrome 157 at 1440 × 900 measured the same 12-point pointer sweep, followed by pointer exit. The baseline used the previous live build and the updated sample used the local production build. The stylesheet and script sizes below are Vite's gzip estimates.

| Measurement | Baseline | Updated |
| --- | ---: | ---: |
| Animation frame intervals | 119 | 119 |
| Median / p95 / maximum interval | 16.7 / 16.8 / 16.9 ms | 16.7 / 16.8 / 17.0 ms |
| Layout-shift entry sum, excluding recent input | 0.00259 | 0.00109 |
| Layouts during the pointer window | 0 | 2 |
| Style recalculations during the pointer window | 82 | 81 |
| Task duration during the pointer window | 144.3 ms | 174.5 ms |
| Long tasks observed over the measured page session | 0 | 1 (159 ms) |
| Main JavaScript, gzip | 105.72 kB | 107.23 kB |
| Main CSS, gzip | 12.10 kB | 13.43 kB |

The measured frame cadence held at roughly 60 Hz on this setup. The updated run incurred more work in the pointer window and recorded a long task in the broader sample. This single synthetic run does not attribute that task to any specific phase and cannot establish real-user frame delivery or Core Web Vitals. [Raw measurements](motion/profile.json)

## Commits and production

- e9a75f6 recorded the baseline before application changes.
- ae4a5ae implemented motion orchestration, scroll restoration, and workspace focus fixes.
- dfddc44 added the browser regression coverage.
- c173dbb used native keyboard input for the cross-engine case search check.

The changes were pushed to main. The production deployment dpl_3ZgdQNhmvgfcjuTaDoFTsXYU87uj built the application files from dfddc44 in the existing Vercel project. The canonical landing and sample entry returned HTTP 200 and referenced the same index-DfYWQPiu.js asset as the local production build. Chrome also verified the complete simulated workflow against that public deployment. [Live site](https://cleanlc.vercel.app/) · [Sample export case](https://cleanlc.vercel.app/demo/cases/cl-014?sample=1)
