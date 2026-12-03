import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight, ClipboardList, FileText, Flag } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { documentName, documentPages, documentTypes, type DocId, type Evidence, type ExportCase, type Finding } from './data';
import { decisionLabels, initialReview, useDemo, type Review } from './session';
import { Missing, useCase } from './shell';
import { Modal, PageTitle, Status } from './ui';

type Preview = { document: DocId; page: number; field?: string };

function previewFor(record: ExportCase, source: Evidence): Preview {
  const page = documentPages(record, source.document).findIndex((item) => item.fields.some(({ id }) => id === source.field));
  return { ...source, page: Math.max(page, 0) };
}

function EvidenceViewer({ record, preview, finding, onChange }: {
  record: ExportCase; preview: Preview; finding: Finding; onChange: (value: Preview) => void;
}) {
  const pages = documentPages(record, preview.document);
  const page = pages[preview.page];
  const selectedEvidence = finding.sources.find((item) => item.document === preview.document);

  return <section className="evidence-viewer" aria-label="Document preview">
    <div className="document-tabs" role="group" aria-label="Sample documents">{documentTypes.map(({ id, short }) => <button type="button" key={id} aria-pressed={id === preview.document} onClick={() => {
      const source = finding.sources.find((item) => item.document === id);
      onChange(source ? previewFor(record, source) : { document: id, page: 0 });
    }}>{short}</button>)}</div>
    <div className="doc-stage">
      <div className="doc-toolbar"><span><FileText size={16} />{documentName(preview.document)}</span><div className="page-controls">
        <button type="button" className="icon-button" aria-label="Previous document page" disabled={preview.page === 0} onClick={() => onChange({ ...preview, page: preview.page - 1, field: selectedEvidence?.field })}><ChevronLeft size={17} /></button>
        <span className="mono">Page {preview.page + 1} of {pages.length}</span>
        <button type="button" className="icon-button" aria-label="Next document page" disabled={preview.page + 1 === pages.length} onClick={() => onChange({ ...preview, page: preview.page + 1, field: selectedEvidence?.field })}><ChevronRight size={17} /></button>
      </div></div>
      <article className="paper" key={preview.document + ':' + preview.page} aria-label={page.title}>
        <div className="paper-top"><span>{record.exporter}</span><span className="paper-stamp mono">FICTIONAL SAMPLE</span></div>
        <h2>{page.title}</h2><p className="mono paper-reference">{record.lc} / {record.id.toUpperCase()}</p>
        <dl>{page.fields.map((item) => {
          const marked = preview.field === item.id;
          return <div key={item.id} className={marked ? 'evidence-mark ' + finding.severity : ''}>
            <dt>{item.label}</dt><dd className="mono">{marked ? <mark key={finding.id + preview.document + item.id}>{item.value}<span className="sr-only"> (highlighted evidence)</span></mark> : item.value}</dd>
          </div>;
        })}</dl>
        <div className="paper-foot"><span>Sample document preview</span><span className="mono">{String(preview.page + 1).padStart(2, '0')}</span></div>
      </article>
    </div>
  </section>;
}

function Amendment({ record, finding, review, close }: { record: ExportCase; finding: Finding; review: Review; close: () => void }) {
  return <Modal title="Sample amendment request" onClose={close}>
    <p className="report-disclosure">Simulated internal draft · For human review only</p>
    <dl className="detail-list">
      <div><dt>LC reference</dt><dd className="mono">{record.lc}</dd></div>
      <div><dt>Export case</dt><dd>{record.exporter}</dd></div>
      <div><dt>Finding</dt><dd>{finding.title}</dd></div>
      <div><dt>Original value</dt><dd className="mono">{finding.observed}</dd></div>
      <div><dt>Proposed change</dt><dd>{finding.correction}</dd></div>
      <div><dt>Suggestion status</dt><dd>{decisionLabels[review.decision]}</dd></div>
    </dl>
    <p>{finding.suggestion}</p>{review.note && <p className="review-note">Reviewer note · {review.note}</p>}
    <div className="actions modal-actions"><button type="button" onClick={close} className="button primary">Back to audit</button></div>
  </Modal>;
}

function FindingPanel({ record, finding, index, onSelect, onEvidence }: {
  record: ExportCase; finding: Finding; index: number; onSelect: (index: number) => void; onEvidence: (value: Evidence) => void;
}) {
  const session = useDemo();
  const review = session.results[record.id]?.[finding.id] ?? initialReview;
  const [amendment, setAmendment] = useState(false);
  const update = (value: Partial<Review>) => session.updateReview(record, finding.id, value);

  return <section className="finding-panel panel" aria-label="Audit findings">
    <div className="finding-toolbar"><label><span>Audit findings</span><select value={index} onChange={(event) => onSelect(Number(event.target.value))}>
      {record.findings.map(({ id, title }, option) => <option value={option} key={id}>{option + 1}. {title}</option>)}
    </select></label><div className="page-controls"><button type="button" className="icon-button" aria-label="Previous finding" disabled={index === 0} onClick={() => onSelect(index - 1)}><ChevronLeft size={18} /></button><button type="button" className="icon-button" aria-label="Next finding" disabled={index + 1 === record.findings.length} onClick={() => onSelect(index + 1)}><ChevronRight size={18} /></button></div></div>
    <div className="finding-body">
      <div className="finding-meta"><Status severity={finding.severity} /><span className="mono muted">{index + 1} / {record.findings.length}</span></div>
      <h2>{finding.title}</h2>
      <p>{finding.explanation}</p>
      <dl className="value-comparison"><div><dt>Expected value</dt><dd className="mono">{finding.expected}</dd></div><div className={finding.severity}><dt>Observed value</dt><dd className="mono">{finding.observed}</dd></div></dl>
      <div className="finding-section"><h3>Affected documents</h3><ul className="source-list">{finding.sources.map((source) => <li key={source.document}><button type="button" onClick={() => onEvidence(source)}><FileText size={16} /><span>{documentName(source.document)}</span><ArrowUpRight size={15} /></button></li>)}</ul></div>
      <div className="finding-section"><h3>{finding.severity === 'clear' ? 'Next action' : 'Suggested correction'}</h3><div className="correction"><Flag size={17} /><div>{finding.severity !== 'clear' && <strong>{finding.correction}</strong>}<p>{finding.suggestion}</p></div></div></div>
      <div className="finding-section"><h3>Human review</h3>
        <p className="muted">Record an internal decision for this sample. Source values stay visible.</p>
        {finding.severity !== 'clear' && <div className="actions review-actions">
          <button type="button" className="button secondary" aria-pressed={review.decision === 'accepted'} onClick={() => update({ decision: review.decision === 'accepted' ? 'pending' : 'accepted' })}>Accept for review</button>
          <button type="button" className="button secondary" aria-pressed={review.decision === 'rejected'} onClick={() => update({ decision: review.decision === 'rejected' ? 'pending' : 'rejected' })}>Reject suggestion</button>
        </div>}
        <label className="review-note-label">Reviewer note<textarea maxLength={500} rows={2} value={review.note} onChange={(event) => update({ note: event.target.value })} placeholder="Add a note for the commercial team" /></label>
        <div className="actions">
          <button type="button" className="button primary" aria-pressed={review.reviewed} onClick={() => update({ reviewed: !review.reviewed })}><Check size={16} />{review.reviewed ? 'Reopen review' : 'Mark as reviewed'}</button>
          {finding.severity !== 'clear' && <button type="button" className="button secondary" onClick={() => setAmendment(true)}>Preview amendment <ArrowUpRight size={15} /></button>}
        </div>
        <span className="review-status" role="status">{review.reviewed ? 'Human review recorded' : 'Human review pending'}{finding.severity !== 'clear' && ' · ' + decisionLabels[review.decision]}</span>
      </div>
    </div>
    {amendment && <Amendment record={record} finding={finding} review={review} close={() => setAmendment(false)} />}
  </section>;
}

function CaseAudit({ record }: { record: ExportCase }) {
  const [index, setIndex] = useState(0);
  const finding = record.findings[index];
  const [preview, setPreview] = useState(() => previewFor(record, finding.sources[1]));
  const [pane, setPane] = useState<'findings' | 'document'>('findings');
  const location = useLocation();
  const reportPath = '/demo/cases/' + record.id + '/report';
  const panes = useRef<HTMLDivElement>(null);
  const focusEvidence = useRef(false);

  useEffect(() => {
    if (pane !== 'document' || !focusEvidence.current) return;
    focusEvidence.current = false;
    const evidence = panes.current?.querySelector('mark');
    evidence?.closest('.evidence-viewer')?.scrollIntoView({ block: 'start' });
    evidence?.setAttribute('tabindex', '-1');
    evidence?.focus({ preventScroll: true });
  }, [pane]);

  function select(index: number) {
    setIndex(index);
    setPreview(previewFor(record, record.findings[index].sources[1]));
  }

  return <>
    <PageTitle title="Audit review" description={<><span className="mono">{record.lc}</span> <span className="inline-separator">/</span> {record.exporter} <span className="inline-separator">/</span> Predefined sample findings</>} action={<Link className="button primary" to={reportPath}><ClipboardList size={17} />View audit report <ArrowRight size={16} /></Link>} />
    {location.state?.completed && <p className="audit-notice" role="status"><Check size={16} />Simulated audit complete. Select a finding to inspect its evidence.</p>}
    <div className="mobile-pane" role="group" aria-label="Audit view"><button type="button" aria-pressed={pane === 'findings'} onClick={() => setPane('findings')}>Findings</button><button type="button" aria-pressed={pane === 'document'} onClick={() => setPane('document')}>Document</button></div>
    <div className={'audit-grid show-' + pane} ref={panes}>
      <EvidenceViewer record={record} preview={preview} finding={finding} onChange={setPreview} />
      <FindingPanel record={record} finding={finding} index={index} onSelect={select} onEvidence={(source) => {
        setPreview(previewFor(record, source));
        if (window.matchMedia('(max-width: 680px)').matches) {
          focusEvidence.current = true;
          setPane('document');
        }
      }} />
    </div>
    <Link to={'/demo/cases/' + record.id} className="text-link audit-back"><ArrowLeft size={16} />Back to document bundle</Link>
  </>;
}

export function Audit() {
  const record = useCase();
  return record ? <CaseAudit key={record.id} record={record} /> : <Missing isCase />;
}
