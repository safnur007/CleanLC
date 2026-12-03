# CleanLC design system

## Concepts considered

| Concept | Originality and hierarchy | Usability and credibility | Demonstration |
| --- | --- | --- | --- |
| **Trade ledger** | Ivory paper, evergreen ink, ruled lists, and document annotation. The paper and inspector share one working surface. | Familiar financial-document conventions. Severity stays local to evidence and state. | The same side-by-side comparison explains both the homepage and the live review. |
| **Control tower** | Midnight-blue console with a chronological shipment board and high-contrast counters. | Clear deadline monitoring, with greater visual load around evidence and a weaker print relationship. | Strong overview, with more effort to move into the document itself. |
| **Document folio** | White document-first interface with grey archive tabs and rust editorial marks. | Excellent reading and print hierarchy. Weaker navigation contrast and operations overview. | Strong document close-up, with a less distinct public hero. |

Select **Trade ledger**. The original page-fold mark, document staging area, and ruled ledger connect the existing paperwork workflow with a digital review tool. Color is reserved for hierarchy and operational status.

## Visual language

- Warm canvas `#f6f5ef`, white paper `#ffffff`, evergreen `#0c2922`, ink `#132621`, muted ink `#53655f`, rule `#d9dfd7`, and citron `#d9ec9b`.
- Critical uses dark red `#9b3033` on blush. Review uses brown amber `#77521f` on pale gold. Clear uses green `#246448` on soft mint. Each status has a written label.
- The interface uses locally bundled Manrope with a system fallback. Georgia is reserved for the public headline accent, sample paper, and report masthead. A system monospace aligns references, dates, amounts, and document annotations.
- Space in 4, 8, 12, 16, 24, 32, 48, 64, and 96 pixel steps. Use 6–10 pixel corners, thin borders, and elevation for paper layers and dialogs. Tables, lists, and section rules do most of the grouping.
- The square folded document mark and paired bars form the CleanLC monogram. Icons use a consistent 1.7 pixel stroke and support labeled navigation and controls.

## Surfaces and interaction

- **Public site** pairs direct positioning and the demo CTA with a selectable fictional document comparison. Below are supported documents, workflow, users, intended value, and another entry into the application.
- **Workspace** uses a compact fixed-width evergreen navigation rail, a quiet status bar, a wide operations ledger, and deadline and severity panels. Search and filters live alongside the case table.
- **Bundle intake** uses six named slots and a case summary. A native file selector and drop area update the displayed filename. The sample button fills all six slots.
- **Review** keeps paper and document tabs on the left, and findings, values, explanation, sources, and decisions on the right. Source buttons select a precise evidence row. On narrow screens, explicit Findings and Document controls switch the work surface.
- **Report** uses the same decision state and shows unresolved items independently of completed reviews. Print mode removes navigation and retains the simulation label.
- Keep entry, route, progress, and evidence transitions short. Never hide a primary action until an animation completes. Respect reduced motion and preserve native keyboard behavior for form controls and dialogs.
