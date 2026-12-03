# CleanLC design research

Public product pages, screenshots, and documentation reviewed on December 4, 2026.

## Industry products

| Product and public source | What the source shows | Design decision for CleanLC |
| --- | --- | --- |
| [Traydstream TraydCheck](https://traydstream.com/solutions/traydcheck) | The product page groups document verification, rule checking, and risk. Feature-led sections make scope clear. The public presentation emphasizes automation benefits. | Show one finding with its actual document evidence before explaining the proposed technology. |
| [Surecomp RIVO for corporates](https://surecomp.com/rivo-for-corporates/) and [RIVO support](https://rivo-support.surecomp.com/hc/en-us/categories/4409672588177-RIVO-for-Corporates) | Role-based product navigation and instrument-specific guides provide lifecycle context, including export LC amendments. The number of instrument workflows adds choices before reaching the right task. | Keep export cases as the entry point and make the amendment preview contextual to the selected finding. |
| [Komgo](https://www.komgo.io/) and [Komgo FAQ](https://www.komgo.io/faq) | Product messaging centers on one corporate-to-bank connection for multiple finance instruments. The network story communicates breadth, with little evidence on the public pages about an export discrepancy review screen. | Center CleanLC on the exporter’s internal preparation and human handoff. |
| [Rossum document validation](https://docs.coupa.com/en/product-documentation/rossum/welcome-to-rossum-knowledge-base/user-guides/document-validation-screen-in-rossum) and [getting started](https://docs.coupa.com/en/product-documentation/rossum/welcome-to-rossum-knowledge-base/first-steps-with-rossum/getting-started-with-rossum) | Document imagery accompanies field validation, colored states, keyboard review, and adjustable toolbars. Left-rail settings and menu options reflect a broad configuration surface. | Put the document and expected/observed values on the same screen. Choose a compact toolbar for the prototype and keep human review visible. |
| [ABBYY Vantage](https://www.abbyy.com/vantage/) | The public product taxonomy separates input, classification, extraction, validation, and analytics. The breadth makes the process legible at product level and adds technical terminology. | Use five short stages to show what the future system would do. Keep extraction vocabulary out of routine navigation. |
| [Nanonets approvals](https://docs.nanonets.com/do/docs/approvals) and [file approval](https://docs.nanonets.com/do/docs/unapprove-file) | Public help distinguishes flagged review and mandatory review, and documents a thumbnail strip and next-file flow. Workflow stages can change the available action. | Use separate labels for severity, recommendation disposition, and completed human review. |

## Design references

| Reference | Observed pattern | Application |
| --- | --- | --- |
| [Linear](https://linear.app/) and [Triage](https://linear.app/docs/triage) | Public previews use a compact sidebar and detail context. Triage documentation gives the queue a clear purpose and shows optional keyboard actions. The density assumes familiarity. | Use a shallow sidebar and a short staged case flow. Add text labels to critical controls. |
| [Stripe Dashboard docs](https://docs.stripe.com/dashboard/basics) | The documented dashboard makes resource navigation and transaction search central, with keyboard shortcuts as a secondary path. | Give references and amounts tabular treatment and keep search adjacent to the case table. |
| [Mercury](https://mercury.com/) | The public site gives the live demo a direct entry in its navigation, alongside a broad banking taxonomy. | Link directly to a fictional bundle while keeping the product overview concise. |
| [Ramp Accounts Payable](https://ramp.com/accounts-payable) | Short, task-based product demonstrations explain upload, approvals, and dashboard navigation. The public marketing page also includes performance messaging and forms. | Demonstrate one actual interaction immediately with a compact evidence viewer and direct demo entry. |
| [GOV.UK file upload](https://design-system.service.gov.uk/components/file-upload/) and [error summary](https://design-system.service.gov.uk/components/error-summary/) | The guidance pairs drag and drop with a labeled native file input and connects errors to their source. | Make each slot individually operable and link every finding directly to a named evidence row. |

## Design opportunities

- Organize work around LC references, shipment deadlines, and document bundles. Display ports and USD amounts explicitly.
- Treat the LC as one source of evidence and tie each expected and observed value to a document. Keep original fictional values visible after a review decision.
- Put the simulation label alongside the controls that could otherwise suggest real processing or bank approval.
- Use a warm paper background, deep evergreen navigation, and red or amber markings in the document itself. Visual hierarchy comes from spacing, typography, ruled lines, and alignment.

## Limits

The review used publicly accessible material and its screenshots or demonstration descriptions. Private dashboards, onboarding completion, mobile layout behavior, vendor animation timing, and vendor accessibility were outside the evidence available. The Mercury demo returned a JavaScript shell in the research tool. Conpend and TradeSun were inaccessible from that tool and were excluded from the six-product comparison. Vendor performance and compliance claims are outside this comparison.
