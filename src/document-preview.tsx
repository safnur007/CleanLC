import { documentPages, type DocId, type ExportCase, type Severity } from './data';

export type Preview = { document: DocId; page: number; field?: string };

export function DocumentPaper({ record, preview, severity, overrides, compact = false }: {
  record: ExportCase; preview: Preview; severity: Severity; overrides?: Record<string, string>; compact?: boolean;
}) {
  const page = documentPages(record, preview.document)[preview.page];
  const fields = compact
    ? page.fields.filter(({ id }) => id === preview.field || (id !== 'exporter' && id !== 'buyer'))
    : page.fields;

  return <article className={'paper' + (compact ? ' compact-paper' : '')} aria-label={page.title}>
    <div className="paper-top"><span>{record.exporter}</span><span className="paper-stamp mono">FICTIONAL SAMPLE</span></div>
    <h2>{page.title}</h2><p className="mono paper-reference">{record.lc} / {record.id.toUpperCase()}</p>
    <dl>{fields.map((item) => {
      const marked = preview.field === item.id;
      const value = overrides?.[item.id] ?? item.value;
      return <div key={item.id} className={marked ? 'evidence-mark ' + severity : ''}>
        <dt>{item.label}</dt><dd className="mono">{marked ? <mark key={preview.document + item.id}>{value}<span className="sr-only"> (highlighted evidence)</span></mark> : value}</dd>
      </div>;
    })}</dl>
    <div className="paper-foot"><span>Sample document preview</span><span className="mono">{String(preview.page + 1).padStart(2, '0')}</span></div>
  </article>;
}
