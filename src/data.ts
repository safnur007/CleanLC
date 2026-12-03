export const documentTypes = [
  { id: 'lc', label: 'Letter of Credit', short: 'LC / MT700', name: 'Letter-of-Credit' },
  { id: 'invoice', label: 'Commercial Invoice', short: 'Invoice', name: 'Commercial-Invoice' },
  { id: 'packing', label: 'Packing List', short: 'Packing list', name: 'Packing-List' },
  { id: 'bl', label: 'Bill of Lading', short: 'Bill of lading', name: 'Bill-of-Lading' },
  { id: 'exp', label: 'EXP Form', short: 'EXP form', name: 'EXP-Form' },
  { id: 'origin', label: 'Certificate of Origin', short: 'Origin', name: 'Certificate-of-Origin' },
] as const;

export type DocId = typeof documentTypes[number]['id'];
export type Severity = 'critical' | 'review' | 'clear';
export type CaseStatus = 'critical' | 'review' | 'ready';

export type Evidence = { document: DocId; field: string };
export type Finding = {
  id: string;
  title: string;
  severity: Severity;
  expected: string;
  observed: string;
  sources: [Evidence, Evidence];
  explanation: string;
  suggestion: string;
  correction: string;
};

export type ExportCase = {
  id: string;
  lc: string;
  exporter: string;
  buyer: string;
  destination: string;
  port: string;
  amount: number;
  deadline: string;
  shipped: string;
  cartons: string;
  gross: string;
  net: string;
  goods: string;
  hs: string;
  status: CaseStatus;
  prepared: DocId[];
  findings: Finding[];
};

export const findingLabels: Record<Severity, string> = {
  critical: 'Critical discrepancy',
  review: 'Requires human review',
  clear: 'No discrepancy',
};
export const caseLabels: Record<CaseStatus, string> = {
  critical: 'Discrepancies found',
  review: 'Awaiting review',
  ready: 'Ready for human approval',
};

export const money = (amount: number) =>
  'USD ' + new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 }).format(amount);
export const date = (value: string) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value));

const evidence = (document: DocId, field: string): Evidence => ({ document, field });

const invoice: Finding = {
  id: 'invoice-amount',
  title: 'Invoice amount mismatch',
  severity: 'critical',
  expected: money(86400),
  observed: money(88400),
  sources: [evidence('lc', 'amount'), evidence('invoice', 'amount')],
  explanation: 'The fictional commercial invoice shows USD 2,000.00 more than the LC amount. An unexplained difference can delay a document presentation.',
  suggestion: 'Reconcile the billed amount with the export order. If USD 86,400.00 is correct, ask the invoice issuer to reissue the invoice. If USD 88,400.00 is correct, discuss an LC amendment with the commercial team.',
  correction: money(86400),
};

const cartons: Finding = {
  id: 'carton-count',
  title: 'Carton quantity mismatch',
  severity: 'review',
  expected: '1,200 cartons',
  observed: '1,240 cartons',
  sources: [evidence('packing', 'cartons'), evidence('bl', 'cartons')],
  explanation: 'The packing list and carrier record disagree by 40 cartons. The team needs to confirm what was loaded.',
  suggestion: 'Compare the carrier tally with the signed packing record before requesting a correction.',
  correction: '1,200 cartons',
};

const shipment: Finding = {
  id: 'shipment-date',
  title: 'Shipment after LC deadline',
  severity: 'critical',
  expected: 'By 08 Dec 2026',
  observed: '09 Dec 2026',
  sources: [evidence('lc', 'deadline'), evidence('bl', 'shipped')],
  explanation: 'The on-board date shown on the sample bill of lading is one day later than the latest shipment date in the fictional LC.',
  suggestion: 'Verify the recorded on-board date with the carrier. If the date stands, discuss a revised LC shipment deadline with the appropriate parties.',
  correction: 'Discuss a revised LC deadline',
};

const clause: Finding = {
  id: 'required-clause',
  title: 'Required declaration missing',
  severity: 'critical',
  expected: 'PO reference declared',
  observed: 'Declaration omitted',
  sources: [evidence('lc', 'clause'), evidence('invoice', 'declaration')],
  explanation: 'This fictional LC asks for a purchase-order reference on the invoice. The sample invoice omits that declaration.',
  suggestion: 'Request a revised invoice carrying the purchase-order reference once the order has been confirmed.',
  correction: 'Add PO reference CL-014',
};

const exp: Finding = {
  id: 'exp-reference',
  title: 'EXP reference differs',
  severity: 'review',
  expected: 'EXP-26-0414',
  observed: 'EXP-26-0441',
  sources: [evidence('exp', 'ref'), evidence('invoice', 'exp')],
  explanation: 'The invoice cites a different reference from the attached fictional EXP declaration. This could make it difficult to match the two records.',
  suggestion: 'Verify the declaration belongs to this shipment and reconcile the reference with the commercial team.',
  correction: 'EXP-26-0414',
};

const weight: Finding = {
  id: 'gross-weight',
  title: 'Gross weight differs',
  severity: 'review',
  expected: '8,200 kg',
  observed: '8,260 kg',
  sources: [evidence('packing', 'gross'), evidence('bl', 'gross')],
  explanation: 'The carrier document lists 60 kg more gross weight than the packing list in this bundle.',
  suggestion: 'Ask logistics to confirm the booked weight against the packing record before requesting an update.',
  correction: '8,200 kg',
};

const clearPort = (port: string): Finding => ({
  id: 'port-match',
  title: 'Port of discharge matches',
  severity: 'clear',
  expected: port,
  observed: port,
  sources: [evidence('lc', 'port'), evidence('bl', 'port')],
  explanation: 'The LC and bill of lading name the same port of discharge in this fictional check.',
  suggestion: 'Record the sample check as reviewed when you have inspected both sources.',
  correction: port,
});

const fullBundle = documentTypes.map(({ id }) => id);

export const cases: ExportCase[] = [
  {
    id: 'cl-014', lc: 'LC-BD-26-014', exporter: 'Meghna Stitchworks Ltd.', buyer: 'Hafen Thread GmbH',
    destination: 'Germany', port: 'Hamburg, Germany', amount: 86400, deadline: '2026-12-08', shipped: '2026-12-09',
    cartons: '1,200 cartons', gross: '8,200 kg', net: '7,650 kg', goods: 'Cotton jersey crew-neck T-shirts',
    hs: '6109.10', status: 'critical', prepared: ['lc', 'invoice', 'packing', 'bl'],
    findings: [invoice, cartons, shipment, clause, exp, weight, clearPort('Hamburg, Germany')],
  },
  {
    id: 'cl-019', lc: 'LC-BD-26-019', exporter: 'Padma Loomworks Ltd.', buyer: 'Alder & Weft BV',
    destination: 'Netherlands', port: 'Rotterdam, Netherlands', amount: 52750, deadline: '2026-12-12', shipped: '2026-12-07',
    cartons: '640 cartons', gross: '4,650 kg', net: '4,100 kg', goods: 'Woven cotton shirts',
    hs: '6205.20', status: 'review', prepared: ['lc', 'invoice', 'packing', 'bl', 'exp'],
    findings: [{
      ...weight, expected: '4,650 kg', observed: '4,710 kg', correction: '4,650 kg',
    }, clearPort('Rotterdam, Netherlands')],
  },
  {
    id: 'cl-022', lc: 'LC-BD-26-022', exporter: 'Delta Selvage Ltd.', buyer: 'Fenwick Harbor Apparel',
    destination: 'United Kingdom', port: 'Felixstowe, United Kingdom', amount: 109200, deadline: '2026-12-15', shipped: '2026-12-11',
    cartons: '1,560 cartons', gross: '9,800 kg', net: '9,100 kg', goods: 'Men’s cotton denim trousers',
    hs: '6203.42', status: 'ready', prepared: fullBundle,
    findings: [clearPort('Felixstowe, United Kingdom')],
  },
];

export const mainCase = cases[0];
export const documentName = (id: DocId) => documentTypes.find((document) => document.id === id)!.label;
export const sampleFilename = (id: DocId, record: ExportCase) =>
  documentTypes.find((document) => document.id === id)!.name + '_' + record.id.toUpperCase() + '.pdf';

export const discrepancyCount = (record: ExportCase) =>
  record.findings.filter((finding) => finding.severity !== 'clear').length;

type Field = { id: string; label: string; value: string };
type Page = { title: string; fields: Field[] };

const field = (id: string, label: string, value: string): Field => ({ id, label, value });

export function documentPages(record: ExportCase, id: DocId): Page[] {
  const main = record.id === mainCase.id;
  const booking = record.id === 'cl-019';
  const suffix = record.id.slice(-3);
  const expRef = main ? 'EXP-26-0414' : 'EXP-26-04' + suffix.slice(-2);
  const goods = field('goods', 'Description of goods', record.goods);
  const port = field('port', 'Port of discharge', record.port);
  const cartonCount = field('cartons', 'Package count', record.cartons);
  const gross = field('gross', 'Gross weight', record.gross);
  const net = field('net', 'Net weight', record.net);
  const parties = [
    field('exporter', 'Exporter', record.exporter),
    field('buyer', 'Buyer', record.buyer),
  ];
  const page = (title: string, fields: Field[]): Page => ({ title, fields });

  switch (id) {
    case 'lc':
      return [
        page('MT700 · Credit details', [
          field('ref', '20 · Credit reference', record.lc), ...parties,
          field('amount', '32B · Currency and amount', money(record.amount)),
          field('deadline', '44C · Latest shipment date', 'By ' + date(record.deadline)), port,
        ]),
        page('MT700 · Documents and conditions', [
          goods, field('clause', '47A · Invoice declaration', 'PO reference declared'),
          field('supporting', '46A · Supporting documents', 'Invoice, packing list, bill of lading, EXP form, origin certificate'),
          field('presentation', '48 · Presentation period', '21 days from shipment (sample LC term)'),
        ]),
      ];
    case 'invoice':
      return [page('Commercial invoice', [
        field('ref', 'Invoice number', 'INV-DHK-26-' + suffix), ...parties, goods,
        field('amount', 'Invoice total', money(main ? 88400 : record.amount)),
        field('exp', 'EXP reference', main ? 'EXP-26-0441' : expRef),
        field('declaration', 'Purchase order declaration', main ? 'Declaration omitted' : 'PO reference declared'),
      ])];
    case 'packing':
      return [page('Packing list', [field('ref', 'Packing reference', 'PKL-26-' + suffix), ...parties, goods, cartonCount, gross, net])];
    case 'bl':
      return [page('Bill of lading', [
        field('ref', 'Bill of lading reference', 'BL-CGP-26-' + suffix), ...parties,
        field('load', 'Port of loading', 'Chattogram, Bangladesh'), port,
        field('shipped', 'On-board date', date(record.shipped)),
        field('cartons', 'Package count', main ? '1,240 cartons' : record.cartons),
        field('gross', 'Gross weight', main ? '8,260 kg' : booking ? '4,710 kg' : record.gross),
      ])];
    case 'exp':
      return [page('Export declaration', [
        field('ref', 'EXP reference', expRef), ...parties, goods,
        field('amount', 'Declared export value', money(record.amount)), port,
      ])];
    case 'origin':
      return [page('Certificate of origin', [
        field('ref', 'Certificate reference', 'CO-BD-26-' + suffix), ...parties, goods,
        field('hs', 'HS code', record.hs), field('origin', 'Country of origin', 'Bangladesh'),
      ])];
  }
}
