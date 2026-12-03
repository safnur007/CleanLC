import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight, ClipboardList, Columns2, FileText, Flag, Minus, Plus } from 'lucide-react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { documentName, documentPages, documentTypes, type DocId, type Evidence, type ExportCase, type Finding } from './data';
import { DocumentPaper, type Preview } from './document-preview';
import { decisionLabels, initialReview, useDemo, type Review } from './session';
import { Missing, useCase } from './shell';
import { Modal, PageTitle, Status } from './ui';

function previewFor(record: ExportCase, source: Evidence): Preview {
  const page = documentPages(record, source.document).findIndex((item) => item.fields.some(({ id }) => id === source.field));
  return { ...source, page: Math.max(page, 0) };
}

function DocumentRail({ record, active, select }: { record: ExportCase; active: DocId; select: (document: DocId) => void }) {
  const { files } = useDemo();
  return <nav className="document-rail" aria-label="Document navigator">
    <div className="rail-title"><strong>Documents</strong><span className="mono muted">{documentTypes.length}</span></div>
    <div className="rail-files">{documentTypes.map(({ id, label, short }) => {
      const findings = record.findings.filter((finding) => finding.severity !== 'clear' && finding.sources.some((source) => source.document === id)).length;
      const pages = documentPages(record, id).length;
      const staged = Boolean(files[record.id][id]);
      return <button title={label + ' · ' + (staged ? 'Staged' : 'Sample preview only')} type="button" aria-pressed={id === active} key={id} onClick={() => select(id)}>
        <FileText size={15} /><span><strong>{short}</strong><small>{pages} {pages === 1 ? 'page' : 'pages'} · {staged ? 'Staged' : 'Sample'}</small></span>{findings > 0 && <span className="rail-count mono" aria-label={findings + ' findings'}>{findings}</span>}
      </button>;
    })}</div>
    <div className="rail-meta"><span>Case reference</span><strong className="mono">{record.lc}</strong><span>Destination</span><strong>{record.port}</strong></div>
  </nav>;
}

function EvidenceViewer({ record, preview, finding, compare, toggleCompare, onChange }: {
  record: ExportCase; preview: Preview; finding: Finding; compare: boolean; toggleCompare: () => void; onChange: (value: Preview) => void;
}) {
  const [zoom, setZoom] = useState(100);
  const stage = useRef<HTMLDivElement>(null);
  const pages = documentPages(record, preview.document);
  const selectedEvidence = finding.sources.find((item) => item.document === preview.document);

  useEffect(() => {
    if (!preview.field) return;
    const evidence = stage.current?.querySelector('mark');
    const scroller = stage.current;
    if (!evidence || !scroller) return;
    const field = evidence.getBoundingClientRect();
    const viewport = scroller.getBoundingClientRect();
    const change = field.top < viewport.top + 14 ? field.top - viewport.top - 14
      : field.bottom > viewport.bottom - 14 ? field.bottom - viewport.bottom + 14 : 0;
    if (change) scroller.scrollBy({ top: change, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }, [preview.field, preview.document, finding.id, compare]);

  return <section className="evidence-viewer" aria-label="Document preview">
    <div className="doc-toolbar">
      <span><FileText size={15} />{compare ? 'Source comparison' : documentName(preview.document)}</span>
      <div className="doc-controls">
        {!compare && <div className="page-controls">
          <button type="button" className="icon-button" aria-label="Previous document page" disabled={preview.page === 0} onClick={() => onChange({ ...preview, page: preview.page - 1, field: selectedEvidence?.field })}><ChevronLeft size={16} /></button>
          <span className="mono">Page {preview.page + 1} of {pages.length}</span>
          <button type="button" className="icon-button" aria-label="Next document page" disabled={preview.page + 1 === pages.length} onClick={() => onChange({ ...preview, page: preview.page + 1, field: selectedEvidence?.field })}><ChevronRight size={16} /></button>
        </div>}
        <div className="page-controls zoom-controls">
          <button type="button" title="Zoom out" aria-label="Zoom out" className="icon-button" disabled={zoom <= 75} onClick={() => setZoom(zoom - 25)}><Minus size={14} /></button>
          <button type="button" title="Reset document zoom" className="zoom-label mono" onClick={() => setZoom(100)}>{zoom}%</button>
          <button type="button" title="Zoom in" aria-label="Zoom in" className="icon-button" disabled={zoom >= 150} onClick={() => setZoom(zoom + 25)}><Plus size={14} /></button>
        </div>
        <button type="button" title="Compare evidence side by side" className="icon-button compare-toggle" aria-label="Compare evidence side by side" aria-pressed={compare} onClick={toggleCompare}><Columns2 size={17} /></button>
      </div>
    </div>
    <div className={'doc-stage ' + (compare ? 'compare-stage' : '')} ref={stage}>
      <div className="paper-group" style={{ zoom: zoom / 100 }}>
        {compare ? finding.sources.map((source, index) => <div className="paper-column" key={source.document}><div className="paper-column-label mono">{index === 0 ? 'EXPECTED SOURCE' : 'OBSERVED SOURCE'}</div><DocumentPaper record={record} preview={previewFor(record, source)} severity={finding.severity} compact /></div>) :
        <DocumentPaper key={preview.document + ':' + preview.page} record={record} preview={preview} severity={finding.severity} />}
      </div>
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
      <dl className="value-comparison finding-values" key={finding.id}><div><dt>Expected value</dt><dd className="mono">{finding.expected}</dd></div><div className={finding.severity}><dt>Observed value</dt><dd className="mono">{finding.observed}</dd></div></dl>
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
          {finding.severity !== 'clear' && <button type="button" className="button secondary" onClick={(event) => { event.currentTarget.focus(); setAmendment(true); }}>Preview amendment <ArrowUpRight size={15} /></button>}
        </div>
        <span className="review-status" data-reviewed={review.reviewed} role="status">{review.reviewed ? 'Human review recorded' : 'Human review pending'}{finding.severity !== 'clear' && ' · ' + decisionLabels[review.decision]}</span>
      </div>
    </div>
    {amendment && <Amendment record={record} finding={finding} review={review} close={() => setAmendment(false)} />}
  </section>;
}


function CaseAudit({ record, initialIndex }: { record: ExportCase; initialIndex: number }) {
  const [index, setIndex] = useState(initialIndex);
  const finding = record.findings[index];
  const [preview, setPreview] = useState(() => previewFor(record, finding.sources[1]));
  const [pane, setPane] = useState<'findings' | 'document'>('findings');
  const [compare, setCompare] = useState(false);
  const location = useLocation();
  const reportPath = '/demo/cases/' + record.id + '/report';
  const panes = useRef<HTMLDivElement>(null);
  const [inspectorWidth, setInspectorWidth] = useState<number>();
  const drag = useRef<{ x: number; width: number } | null>(null);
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

  function selectDocument(document: DocId) {
    const source = finding.sources.find((item) => item.document === document);
    setCompare(false);
    setPreview(source ? previewFor(record, source) : { document, page: 0 });
  }

  const currentWidth = () => inspectorWidth ?? panes.current?.querySelector('.finding-panel')?.getBoundingClientRect().width ?? 370;
  const resize = (width: number) => setInspectorWidth(Math.min(480, Math.max(275, Math.round(width))));

  return <div className="audit-workspace">
    <PageTitle title="Audit review" description={<><span className="mono">{record.lc}</span> <span className="inline-separator">/</span> {record.exporter} <span className="inline-separator">/</span> Predefined sample findings</>} action={<Link className="button primary" to={reportPath}><ClipboardList size={16} />View audit report <ArrowRight size={15} /></Link>} />
    {location.state?.completed && <p className="audit-notice" role="status"><Check size={16} />Simulated audit complete. Select a finding to inspect its evidence.</p>}
    <div className="mobile-pane" role="group" aria-label="Audit view"><button type="button" aria-pressed={pane === 'findings'} onClick={() => setPane('findings')}>Findings</button><button type="button" aria-pressed={pane === 'document'} onClick={() => setPane('document')}>Document</button></div>
    <div className={'audit-grid show-' + pane} ref={panes} style={inspectorWidth ? { '--inspector-width': inspectorWidth + 'px' } as CSSProperties : undefined}>
      <DocumentRail record={record} active={preview.document} select={selectDocument} />
      <EvidenceViewer record={record} preview={preview} finding={finding} compare={compare} toggleCompare={() => setCompare(!compare)} onChange={setPreview} />
      <div className="audit-resize" role="separator" aria-label="Finding inspector width" aria-orientation="vertical" aria-valuemin={275} aria-valuemax={480} aria-valuenow={inspectorWidth ?? 380} tabIndex={0} onPointerDown={(event) => {
        if (event.button !== 0) return;
        drag.current = { x: event.clientX, width: currentWidth() };
        event.currentTarget.setPointerCapture(event.pointerId);
      }} onPointerMove={(event) => {
        if (drag.current) resize(drag.current.width + drag.current.x - event.clientX);
      }} onLostPointerCapture={() => { drag.current = null; }} onKeyDown={(event) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        resize(event.key === 'Home' ? 275 : event.key === 'End' ? 480 : currentWidth() + (event.key === 'ArrowLeft' ? 24 : -24));
      }} />
      <FindingPanel record={record} finding={finding} index={index} onSelect={select} onEvidence={(source) => {
        setCompare(false);
        setPreview(previewFor(record, source));
        if (window.matchMedia('(max-width: 720px)').matches) { focusEvidence.current = true; setPane('document'); }
      }} />
    </div>
    <Link to={'/demo/cases/' + record.id} className="text-link audit-back"><ArrowLeft size={16} />Back to document bundle</Link>
  </div>;
}

export function Audit() {
  const record = useCase();
  const [params] = useSearchParams();
  if (!record) return <Missing isCase />;
  const selected = params.get('finding');
  return <CaseAudit key={record.id + ':' + selected} record={record} initialIndex={Math.max(0, record.findings.findIndex((finding) => finding.id === selected))} />;
}
