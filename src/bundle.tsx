import { useEffect, useState } from 'react';
import { ArrowRight, Check, Circle, ClipboardList, FileText, FlaskConical, Play, Upload, X } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { date, documentTypes, money, type ExportCase } from './data';
import { useDemo } from './session';
import { Missing, useCase } from './shell';
import { Modal, PageTitle, SectionHead, Status } from './ui';

const stages = [
  'Preparing the document bundle',
  'Simulating field extraction',
  'Showing cross-document comparisons',
  'Simulating compliance review',
  'Preparing sample findings',
];

function Progress({ onCancel, onComplete }: { onCancel: () => void; onComplete: () => void }) {
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const timers = stages.map((_, index) => window.setTimeout(() => setStage(index + 1), (index + 1) * 370));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  useEffect(() => {
    if (stage === stages.length) onComplete();
  }, [stage, onComplete]);

  return <Modal title="Running demo audit" onClose={onCancel}>
    <p>The sequence illustrates how the proposed audit would work. Results come from this case’s predefined sample.</p>
    <progress aria-label="Simulated audit progress" max={stages.length} value={stage} />
    <ol className="progress-list">{stages.map((label, index) => <li key={label} className={index === stage ? 'current' : ''}>{index < stage ? <Check size={16} /> : <Circle size={13} />}<span>{label}</span><span className="sr-only">{index < stage ? 'Complete' : index === stage ? 'In progress' : 'Pending'}</span></li>)}</ol>
    <div className="sr-only" role="status">{stages[stage] ?? 'Sample audit complete'}</div>
    <div className="actions modal-actions"><button type="button" className="button secondary" onClick={onCancel}>Cancel audit</button></div>
  </Modal>;
}

function Slot({ label, filename, onChange }: { label: string; filename?: string; onChange: (name?: string) => void }) {
  const [dragging, setDragging] = useState(false);
  return <li className={'slot' + (dragging ? ' dragging' : '')} onDragOver={(event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    setDragging(true);
  }} onDragLeave={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
  }} onDrop={(event) => {
    event.preventDefault();
    setDragging(false);
    const name = event.dataTransfer.files[0]?.name;
    if (name) onChange(name);
  }}>
    <span className="file-icon"><FileText size={20} /></span>
    <div className="slot-label"><strong>{label}</strong><span className={filename ? 'mono' : 'muted'}>{filename || 'No file selected'}</span></div>
    <div className="slot-actions">
      <label className="file-picker button secondary">
        <input type="file" aria-label={(filename ? 'Replace ' : 'Choose ') + label} onChange={(event) => {
          const name = event.currentTarget.files?.[0]?.name;
          if (name) onChange(name);
          event.currentTarget.value = '';
        }} /><Upload size={15} />{filename ? 'Replace' : 'Choose file'}
      </label>
      {filename && <button className="icon-button" type="button" aria-label={'Remove ' + label} onClick={() => onChange()}><X size={17} /></button>}
    </div>
  </li>;
}

function BundleDetails({ record }: { record: ExportCase }) {
  const session = useDemo();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [running, setRunning] = useState(false);
  const [notice, setNotice] = useState('');
  const files = session.files[record.id];
  const count = Object.values(files).filter(Boolean).length;
  const path = '/demo/cases/' + record.id;

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 3400);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function load() {
    session.loadSample(record);
    setNotice('Sample bundle loaded. All six documents are staged.');
  }

  function start() {
    setNotice('');
    setRunning(true);
  }

  return <>
    <PageTitle title="Document bundle" description={<><span className="mono">{record.lc}</span> <span className="inline-separator">/</span> {record.exporter}</>} action={<Link to={path + '/audit'} className="button secondary">Open sample findings <ArrowRight size={16} /></Link>} />
    <div className="intake-layout">
      <section className="panel intake-panel">
        <SectionHead title="Export documents"><span className="muted mono">{count} / 6 staged</span></SectionHead>
        <div className="sample-callout"><span className="file-icon"><FlaskConical size={20} /></span><div><strong>Use fictional documents</strong><p>Load all six sample documents to try the full audit.</p></div><button type="button" className="button lime" onClick={load}>Load sample export bundle</button></div>
        <p className="intake-instruction">Choose a file or drop it onto its document slot. The workspace displays its filename only.</p>
        <ul className="file-slots">{documentTypes.map(({ id, label }) => <Slot key={id} label={label} filename={files[id]} onChange={(name) => {
          session.setFile(record, id, name);
          setNotice(name ? name + ' selected for ' + label + '.' : label + ' removed.');
        }} />)}</ul>
      </section>
      <section className="panel bundle-summary"><SectionHead title="Case summary"><ClipboardList size={18} /></SectionHead>
        <div className="summary-body">
          <Status status={record.status} />
          <dl className="detail-list">
            <div><dt>Case</dt><dd className="mono">{record.id.toUpperCase()}</dd></div>
            <div><dt>Buyer</dt><dd>{record.buyer}</dd></div>
            <div><dt>Destination port</dt><dd>{record.port}</dd></div>
            <div><dt>Export value</dt><dd className="mono">{money(record.amount)}</dd></div>
            <div><dt>Shipment deadline</dt><dd className="mono">{date(record.deadline)}</dd></div>
          </dl>
          <label className="bundle-progress"><span>Bundle completion <b className="mono">{count}/6</b></span><progress max="6" value={count} /></label>
          <button type="button" className="button primary full" onClick={start} disabled={count < 6}><Play size={16} />Run demo audit</button>
          <p className="muted summary-note">{count < 6 ? 'Stage all six slots to run the demonstration.' : 'The audit displays predefined findings for this case, regardless of filenames.'}</p>
        </div>
      </section>
    </div>
    {params.get('sample') === '1' && <SampleEntry onLoad={() => {
      load();
      setParams({}, { replace: true });
    }} />}
    {running && <Progress onCancel={() => setRunning(false)} onComplete={() => {
      session.runAudit(record);
      navigate(path + '/audit', { state: { completed: true } });
    }} />}
    <div role="status" className={notice ? 'toast' : 'sr-only'}>{notice}</div>
  </>;
}

function SampleEntry({ onLoad }: { onLoad: () => void }) {
  const callback = useState(() => onLoad)[0];
  useEffect(() => { callback(); }, [callback]);
  return null;
}

export function Bundle() {
  const record = useCase();
  return record ? <BundleDetails key={record.id} record={record} /> : <Missing isCase />;
}
