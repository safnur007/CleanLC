import { useState, type PointerEvent } from 'react';
import { ArrowDown, ArrowDownRight, ArrowUpRight, Check, ChevronRight, CircleAlert, ClipboardCheck, FileText, ScanLine } from 'lucide-react';
import { Link } from 'react-router-dom';
import { documentName, documentTypes, mainCase, money, type DocId, type Finding } from './data';
import { DocumentPaper } from './document-preview';
import { Status } from './ui';

const sample = { ...mainCase, id: 'cl-048', lc: 'LC-BD-26-048', amount: 48600 };
const valueFinding: Finding = {
  ...mainCase.findings[0],
  expected: money(48600),
  observed: money(49200),
  explanation: 'The sample invoice exceeds the credited amount by USD 600.00.',
  suggestion: 'Confirm the invoice with the issuer and reconcile the USD 600.00 difference before presenting the documents.',
  correction: money(48600),
};
const examples = [
  { label: 'Invoice total', finding: valueFinding, difference: 'USD 600 difference' },
  { label: 'Cartons', finding: mainCase.findings[1], difference: '40 cartons difference' },
  { label: 'Shipment date', finding: mainCase.findings[2], difference: '1 day after deadline' },
];
const examplePath = '/demo/cases/' + mainCase.id;

function moveScene(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== 'mouse' || !matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
  const { currentTarget: scene } = event;
  const rect = scene.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - .5;
  const y = (event.clientY - rect.top) / rect.height - .5;
  scene.style.setProperty('--pointer-x', String(50 + x * 70) + '%');
  scene.style.setProperty('--pointer-y', String(50 + y * 65) + '%');
  scene.style.setProperty('--tilt-x', String(-y * 4) + 'deg');
  scene.style.setProperty('--tilt-y', String(x * 5) + 'deg');
  scene.style.setProperty('--depth-x', String(x * 8) + 'px');
}

function resetScene(event: PointerEvent<HTMLDivElement>) {
  for (const name of ['--pointer-x', '--pointer-y', '--tilt-x', '--tilt-y', '--depth-x']) {
    event.currentTarget.style.removeProperty(name);
  }
}

export function HeroScene({ tilt = false, interactiveReview = false }: { tilt?: boolean; interactiveReview?: boolean }) {
  const [documentId, setDocument] = useState<DocId>('invoice');
  const [selection, setSelection] = useState(0);
  const [reviewed, setReviewed] = useState<string[]>([]);
  const finding = examples[selection].finding;
  const done = reviewed.includes(finding.id);
  const field = finding.sources.find((source) => source.document === documentId)?.field;

  function chooseFinding(index: number) {
    setSelection(index);
    setDocument(examples[index].finding.sources[1].document);
  }

  return <div className={'perspective-scene' + (tilt ? ' tilt' : '')} onPointerMove={tilt ? moveScene : undefined} onPointerLeave={tilt ? resetScene : undefined}>
    <div className="product-preview">
      <div className="preview-top">
        <span className="preview-name"><img alt="" src="/brand/mark.svg" /> CleanLC</span>
        <span className="preview-crumbs">Export cases <ChevronRight size={12} /> <b className="mono">{sample.id.toUpperCase()}</b> <ChevronRight size={12} /> Audit review</span>
        <span className="data-label"><span className="edition-dot" /> Sample case</span>
      </div>
      <div className="preview-grid">
        <div className="preview-files" role="group" aria-label={interactiveReview ? 'Try sample documents' : 'Preview sample documents'}>
          <div className="preview-pane-title">Documents <span className="mono muted">06</span></div>
          {documentTypes.map(({ id, short }) => <button type="button" key={id} aria-pressed={documentId === id} onClick={() => setDocument(id)}><FileText size={15} /><span>{short}</span>{finding.sources.some((source) => source.document === id) && <i aria-label="Contains finding" />}</button>)}
          <div className="preview-file-foot mono">{sample.lc}<br />Chattogram → Hamburg</div>
        </div>
        <div className="preview-document">
          <div className="preview-pane-title"><span><FileText size={13} /> {documentName(documentId)}</span><span className="mono muted">01 / {documentId === 'lc' ? '02' : '01'}</span></div>
          <div className="preview-desk"><DocumentPaper key={documentId} record={sample} preview={{ document: documentId, page: 0, field }} severity={finding.severity} compact overrides={documentId === 'invoice' ? { amount: valueFinding.observed } : documentId === 'bl' ? { cartons: examples[1].finding.observed } : undefined} /></div>
        </div>
        <div className="preview-inspector">
          <div className="preview-pane-title">Finding inspector <span className="mono muted">{selection + 1} / 3</span></div>
          <div className="preview-inspector-content" key={finding.id}>
            <Status severity={finding.severity} />
            <h3>{finding.title}</h3>
            <div className="preview-value"><span>Expected</span><strong className="mono">{finding.expected}</strong></div>
            <div className="preview-value observed"><span>Observed</span><strong className="mono">{finding.observed}</strong></div>
            <p>{finding.explanation}</p>
            {interactiveReview ? <><div className="preview-correction"><span>Suggested action</span><p>{finding.suggestion}</p></div><button type="button" className="button primary" aria-pressed={done} onClick={() => setReviewed(done ? reviewed.filter((id) => id !== finding.id) : [...reviewed, finding.id])}><Check size={14} />{done ? 'Reopen sample review' : 'Mark sample as reviewed'}</button><p role="status">{done ? 'Sample review recorded.' : 'Human review pending.'}</p></> :
              <a href="/#comparison" className="text-link">Explore the comparison <ArrowUpRight size={13} /></a>}
          </div>
        </div>
      </div>
      {interactiveReview && <div className="scene-switches" role="group" aria-label="Select a finding for the sample review">{examples.map(({ label }, index) => <button type="button" key={label} aria-pressed={index === selection} onClick={() => chooseFinding(index)}>{label}</button>)}</div>}
    </div>
  </div>;
}

export function IntakeScene() {
  const [staged, setStaged] = useState(true);
  return <section className={'intake-scene scene-surface' + (staged ? ' staged' : '')} aria-label="Simulated document intake">
    <div className="intake-scene-side">
      <ScanLine size={24} />
      <h3>Export bundle</h3>
      <span className="mono muted">{sample.lc}</span>
      <p>Stage the complete sample set for comparison.</p>
      <progress max={6} value={staged ? 6 : 0} aria-label="Sample documents staged" />
      <button className="button secondary" type="button" onClick={() => setStaged(!staged)}>{staged ? 'Clear sample documents' : 'Stage sample documents'}</button>
    </div>
    <ol className="intake-scene-files">{documentTypes.map(({ id, label }, index) => <li key={id} style={{ animationDelay: (index * 65) + 'ms' }}>
      <span className="mono order">{String(index + 1).padStart(2, '0')}</span><FileText size={17} /><strong>{label}</strong><span className={staged ? 'ready' : 'muted'}>{staged ? <><Check size={14} /> Staged</> : 'Waiting'}</span>
    </li>)}</ol>
  </section>;
}

export function ComparisonScene() {
  const [selection, setSelection] = useState(0);
  const { finding, difference } = examples[selection];
  return <section className="comparison-scene scene-surface" aria-label="Sample cross-document comparison">
    <div className="scene-switches" role="group" aria-label="Compare sample fields">{examples.map(({ label }, index) =>
      <button key={label} type="button" aria-pressed={selection === index} onClick={() => setSelection(index)}>{label}</button>)}</div>
    <div className="compare-plot" key={finding.id}>
      {finding.sources.map((source, index) => <div className="compare-record" key={source.document}>
        <div><FileText size={18} /><span>{documentName(source.document)}</span></div>
        <span className="mono">{index ? 'OBSERVED FIELD' : 'REFERENCE FIELD'}</span>
        <strong className={index ? 'mono discrepant' : 'mono'}>{index ? finding.observed : finding.expected}</strong>
      </div>)}
      <svg className="compare-connectors" viewBox="0 0 800 200" preserveAspectRatio="none" aria-hidden="true">
        <path d="M160 16V61Q160 82 188 82H376Q400 82 400 110V158M640 16V61Q640 82 613 82H423Q400 82 400 110V158" pathLength="1" />
        <circle cx="400" cy="157" r="5" />
      </svg>
      <div className="compare-result" aria-live="polite"><CircleAlert size={17} /><strong>{difference}</strong><span>{finding.explanation}</span></div>
    </div>
  </section>;
}

const milestones = [
  { label: 'Finding opened', text: 'The sample invoice total differs from the amount on the letter of credit.' },
  { label: 'Evidence reviewed', text: 'The documentation officer checks both source values and records a review decision.' },
  { label: 'Report prepared', text: 'The report carries the original finding, the review state and the proposed follow-up.' },
];

export function ResolutionScene() {
  const [stage, setStage] = useState(0);
  return <section className="resolution-scene scene-surface" aria-label="Sample review and reporting">
    <div className="resolution-steps" role="group" aria-label="Review timeline">{milestones.map(({ label }, index) => <button key={label} type="button" aria-pressed={stage === index} onClick={() => setStage(index)}><span>{index < stage ? <Check size={15} /> : <span className="mono">{index + 1}</span>}</span>{label}<ChevronRight size={15} /></button>)}</div>
    <div className="resolution-body" key={stage}>
      <span className="section-label mono">SIMULATED REVIEW</span><h3>{milestones[stage].label}</h3><p>{milestones[stage].text}</p>
      <div className="resolution-note"><ClipboardCheck size={22} /><div><strong>Invoice amount mismatch</strong><span>{stage > 0 ? 'Human review recorded' : 'Human review pending'}</span></div></div>
      {stage < 2 ? <button type="button" className="button secondary" onClick={() => setStage(stage + 1)}>Next step <ArrowDown size={14} /></button> :
        <><dl className="resolution-report"><dt>Pre-bank audit report</dt><dd className="mono">{sample.lc}</dd><dt>Reviewed finding</dt><dd>Invoice amount mismatch</dd><dt>Original difference</dt><dd className="mono">USD 600.00</dd><dt>Next action</dt><dd>Reconcile with invoice issuer</dd></dl><Link className="text-link" to={examplePath + '/report'}>Open sample report <ArrowDownRight size={15} /></Link></>}
    </div>
  </section>;
}
