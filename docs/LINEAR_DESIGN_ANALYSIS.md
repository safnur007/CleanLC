# Linear design analysis for CleanLC

The original CleanLC was captured from the local Vite production build at 1440 × 950 and at 390px. See the [before captures](redesign/before/). Linear was measured and photographed in Chrome at 1440px, 1920px and 390px. Reference captures were kept as local QA evidence. CleanLC ships its own typography, mark, illustrations and software.

## References inspected

- [Linear homepage](https://linear.app/) for the fixed navigation, product-led opening, technical drawings, and large workflow scenes.
- [A design reset](https://linear.app/now/a-design-reset) for the motivation behind balancing accumulated visual complexity.
- [How we redesigned the Linear UI](https://linear.app/now/how-we-redesigned-the-linear-ui) for its public before/after UI and the emphasis on aligned, calmer chrome.
- [The latest design refresh](https://linear.app/now/behind-the-latest-design-refresh) for the role of quieter headers, reusable layout conventions and consistency.
- [Brand guidelines](https://linear.app/brand) for monochrome hierarchy and the boundaries around Linear’s proprietary assets.
- [Planning product page](https://linear.app/product/plan) and [Triage documentation](https://linear.app/docs/triage) for public workflow and application representations.

## Observed in the browser

| Characteristic | Observation | CleanLC adaptation |
| --- | --- | --- |
| Canvas and type | Body background RGB 8/9/10, text RGB 247/248/248, Inter Variable. Section copy sometimes uses RGB 138/143/152. | Charcoal canvas, desaturated black-blue workspace, white text, light slate metadata and high-contrast indigo focus. |
| Desktop heading | At 1440px and 1920px the main heading measured 64px, 64px line-height, weight 510, −1.408px tracking, inside a 1282px rendered box. Sections typically measured 48px at weight 510. | Inter Variable, 69–79px hero, softer weight, headline broken deliberately at a sentence boundary. Section headlines top out at 55px. |
| Navigation | Desktop header about 73px, several 32px-high actions, 13px navigation labels, restrained divider. Desktop navigation items collapse at 390px. | 64px sticky navigation with a tighter brand, in-page anchors and a direct demo entry. |
| Surface geometry | Feature scenes use thin rules and tonal surfaces. Navigation actions can be rounded, but large demonstration surfaces stay rectilinear. | 6–12px corners for controls and real application frames. Keep document geometry square and include annotated trading fields. |
| Page composition | Editorial titles precede wide presentations. Content is aligned to a common left edge. Feature sections alternate text density and visual crops. | Lead with a centered editorial lockup and a wide audit application, followed by a connected document-rail introduction, alternating scenes and a case-specific closing visual. |
| Motion | The initial browser capture showed navigation before the main hero reveal. Scrolling reveals staged interface layers, while the header holds its position. Computed navigation transition was 100ms with cubic-bezier(0.25, 0.46, 0.45, 0.94). | Use 140–180ms control feedback, 220–280ms panel actions, restrained scroll entry and a controlled 2–3° pointer response. The meaningful UI stays readable while it moves. |
| Product interface | Public demos and screenshots show strong row alignment, quiet chrome and distinctly separated context. | Build a document navigator, evidence canvas and finding inspector. A searchable command menu and queue make the shell useful beyond navigation. |

The first version used forest green and cream consistently, but the side-by-side hero diagram explained a single comparison through a narrow boxed graphic. The workspace introduced a wide band of large numeric metrics, then bordered cards at similar visual weight. Audit review separated document and findings yet buried document switching in horizontal tabs and put all evidence exploration in a single-document view. Those structures made the screens feel closer to a brochure and a dashboard than to one purpose-built review tool.

This redesign gives the documentation itself the strongest visual priority, with a long canvas for annotated report fields, an operational list that starts with actionable exceptions, and compact panels dedicated to review. A new illustrated sample case shows a USD 600 difference using static data, while existing audit fixtures and the established sample journey remain available.

## Limits

Measurements describe the public site at capture time. This review used the public website, documents and demonstration surfaces. Proprietary implementation details and private workspace behavior were outside its scope. The easing and duration table distinguishes computed header values from the proposed CleanLC motion timings.
