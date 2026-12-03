# CleanLC baseline motion and quality audit

Baseline checkout: `1bd4d32`. Chrome 157 rendered the local Vite production build, the public CleanLC site and Linear in distinct tabs at 1440 × 900. The test sent four short wheel steps, two fast downward steps and three reverse steps. It exercised the workflow anchor and pointer motion over the product scene. The [desktop](motion/before/local.jpg), [production](motion/before/production.jpg), [mobile](motion/before/mobile.jpg), and [audit](motion/before/audit.jpg) captures record the existing interface. The public Linear reference showed text resolving before its product surface gained contrast. CleanLC’s headline, copy and product surface instead moved through the same short vertical gesture. [Linear](https://linear.app/) · [Linear’s design refresh](https://linear.app/now/behind-the-latest-design-refresh)

## Findings before implementation

| Area and severity | Observed behavior | Root cause | Expected change | Source |
| --- | --- | --- | --- | --- |
| Hero timing · High | Both headline lines traveled as one 14px block. The product arrived as one layer. | One shared CSS keyframe translated the entire headline, copy and scene. | Mask each line separately. Stage the window, document navigation, paper, and finding on coordinated tracks. | `src/landing.tsx`, `src/styles/landing.css`, `src/product-scenes.tsx` |
| Scroll and history · High | The tested anchor aligned at 62px under a 64px header. Public hash links trigger document navigation and route effects explicitly reset scroll. | Native anchors, route effects and browser history share ownership. The fixed scroll margin is smaller than the actual header. | Keep native scrolling and give navigation one route-aware position controller with sticky offset and deliberate history restoration. | `src/landing.tsx`, `src/shell.tsx`, `src/styles/landing.css` |
| Pointer movement · High | Scene tilt tracked mouse events with an easing tail. Multiple inline values were set for each event. | Every move measured the scene and retargeted a CSS transition. | Coalesce pointer input, interpolate once per frame, and stop at neutral or while hidden. | `src/product-scenes.tsx`, `src/styles/landing.css` |
| Feature choreography · Medium | Large features reveal from one container observer, while document markers, labels and illustrated states share timing. | One 16% section threshold and an entrance selector scoped to the entire scene. | Use short in-view bands for heading, description, and scene entry. Stage documents, evidence, paths, and results in order. | `src/landing.tsx`, `src/styles/landing.css` |
| Navigation feedback · Medium | Public navigation has hover states, but scroll position is communicated only by header tint. The mobile menu appears instantly. | The header tracks a single Boolean; mobile uses a display switch. | Track the current section, animate the active indicator and menu, and preserve Escape and keyboard focus. | `src/landing.tsx`, `src/styles/landing.css` |
| Evidence changes · Medium | The audit highlights the selected field. The inspector’s value transition is minimal and automatic viewer scrolling only checks below-viewport evidence. | Evidence scrolling captures one boundary, and inspector values reuse the same visual nodes. | Reveal evidence from either direction, preserve comparison mode, and give changed values a short transition without moving focus. | `src/audit.tsx`, `src/document-preview.tsx`, `src/styles/workbench.css` |
| Motion regression coverage · High | Existing tests verify pointer variables and workflow outcomes. They do not measure movement, history restoration, or replay after route changes. | Assertions target state more than visible timing and navigation semantics. | Assert masks settle, document controls stay usable, anchor/back/forward positions are correct, and motion honors preference changes. | `tests/redesign.spec.mjs`, `tests/demo.spec.mjs` |

## Baseline measurements

| 1440 × 900 | rAF samples | Median | p95 | Max | Layout-shift entry sum | Long tasks observed |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Local CleanLC | 119 | 16.7ms | 16.8ms | 16.9ms | 0.00259 | 0 |
| Public CleanLC | 119 | 16.7ms | 16.8ms | 17.7ms | 0.00260 | 0 |
| Linear reference | 119 | 16.7ms | 16.9ms | 99.7ms | 0 | 11 |

The CleanLC burst included movement over the hero and pointer exit. Linear’s burst covers a different workload and serves as a design observation, not a comparative performance benchmark. The frame sample is browser callback cadence on this machine. The shift column sums entries that exclude recent input. Neither is a field metric. The two CleanLC sessions logged zero page errors and zero console warnings. Linear logged 16 unused-preload warnings.

## Implementation decision

Use CSS for choreography, IntersectionObserver for independently triggered reveals, a single on-demand pointer interpolation loop, and browser-native scrolling. The GSAP and Lenis documentation was checked. Playback here has finite sequences, no pinning, and no need to intercept wheel or touch input. Native anchors with a router-owned scroll coordinator preserve platform wheel, trackpad, scrollbar and keyboard behavior. No new application package is needed. [ScrollTrigger reference](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) · [Lenis reference](https://github.com/darkroomengineering/lenis) · [Browser scrolling](https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView)
