import { useEffect, useState } from 'react';
import { ArrowUpRight, CircleAlert, FileText, GitCompareArrows, Layers3, ListChecks } from 'lucide-react';
import { Link } from 'react-router-dom';
import { documentName, documentTypes, mainCase } from './data';
import { Brand, Launch } from './ui';

const mainPath = '/demo/cases/' + mainCase.id;

function PublicHeader() {
  return <header className="public-header frame">
    <Brand />
    <nav aria-label="Product"><a href="/#workflow">Workflow</a><Link to="/about">About</Link></nav>
    <Launch className="button secondary" />
  </header>;
}

function PublicFooter() {
  return <footer className="public-footer frame">
    <Brand /><p>AetherMind 2026 · Industry and Enterprise Automation</p>
    <Link to="/about">Prototype details <ArrowUpRight size={14} /></Link>
  </footer>;
}

const comparisons = [
  { id: 'invoice-amount', tab: 'Invoice total', field: 'Document value' },
  { id: 'carton-count', tab: 'Cartons', field: 'Package count' },
  { id: 'shipment-date', tab: 'Shipment date', field: 'Shipment date' },
];

function Comparison() {
  const [selected, setSelected] = useState(0);
  const active = comparisons[selected];
  const finding = mainCase.findings.find(({ id }) => id === active.id)!;

  return <section className="comparison" aria-labelledby="comparison-title">
    <div className="comparison-head"><h2 id="comparison-title">Document comparison</h2><span className="comparison-badge mono">SAMPLE CASE</span></div>
    <div className="comparison-body" key={active.id}>
      <div className="comparison-sheets">
        {finding.sources.map((source, index) => <div key={source.document} className="comparison-sheet">
          <div className="sheet-title"><FileText size={20} /><div><strong>{documentName(source.document)}</strong><small className="mono">{index === 0 ? 'REFERENCE DOCUMENT' : 'COMPARISON DOCUMENT'}</small></div></div>
          <div className="sheet-value"><span>{active.field}</span><strong className="mono">{index === 0 ? finding.expected : finding.observed}</strong></div>
        </div>)}
      </div>
      <div className="comparison-wire" aria-hidden="true"><GitCompareArrows size={21} /></div>
      <div className="comparison-finding" aria-live="polite">
        <CircleAlert size={20} />
        <span className="mono">{finding.severity === 'critical' ? 'CRITICAL FINDING' : 'HUMAN REVIEW'}</span>
        <strong>{finding.title}</strong>
        <p>{selected === 0 ? 'USD 2,000.00 difference' : selected === 1 ? '40 cartons difference' : '1 day after deadline'}</p>
      </div>
    </div>
    <div className="comparison-controls" role="group" aria-label="Sample comparisons">{comparisons.map(({ id, tab }, index) =>
      <button type="button" key={id} aria-pressed={index === selected} onClick={() => setSelected(index)}>{tab}</button>,
    )}</div>
  </section>;
}

const steps = [
  { title: 'Assemble the bundle', text: 'Put the letter of credit, invoice, shipping documents and export declarations in one case.', icon: Layers3 },
  { title: 'Compare the documents', text: 'Walk through simulated checks and see exactly which sample fields disagree.', icon: GitCompareArrows },
  { title: 'Review and prepare', text: 'Inspect the evidence, record a human decision and prepare a report for internal handoff.', icon: ListChecks },
];

export function Landing() {
  useEffect(() => {
    document.title = 'CleanLC · Pre-bank export document review';
    const section = document.getElementById(window.location.hash.slice(1));
    if (section) section.scrollIntoView();
    else window.scrollTo(0, 0);
  }, []);

  return <div className="public-site">
    <a href="#product-content" className="skip-link">Skip to product information</a>
    <PublicHeader />
    <main id="product-content">
      <section className="hero">
        <div className="frame hero-grid">
          <div className="hero-copy">
            <h1>Catch<br /> discrepancies <em>before the bank does.</em></h1>
            <p>Compare export documents against the letter of credit and trace every discrepancy to its source. Built for the way Bangladesh’s garment exporters prepare a bank submission.</p>
            <div className="actions"><Launch /><Link className="text-link" to={mainPath + '?sample=1'}>Open sample bundle <ArrowUpRight size={15} /></Link></div>
            <div className="hero-disclosure"><span className="edition-dot" />Interactive preliminary prototype · Fictional data</div>
          </div>
          <Comparison />
        </div>
      </section>
      <div className="document-strip frame"><strong>Documents in scope</strong><ul>{documentTypes.map(({ id, short }) => <li key={id}><FileText size={15} />{short}</li>)}</ul></div>
      <section className="public-section frame" id="workflow">
        <h2>How CleanLC works</h2>
        <div className="workflow-grid">{steps.map(({ title, text, icon: Icon }) => <article key={title}><Icon size={24} /><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>
      <section className="public-value"><div className="frame value-grid">
        <div><h2>Find errors while there’s time to fix them.</h2><p>A late shipment date, a missing invoice declaration or a carton count that differs across documents can delay a submission. CleanLC gives commercial teams a place to trace the difference and agree on the next action.</p></div>
        <div className="value-audience"><h3>For commercial and documentation teams</h3><p>Built around the day-to-day work of garment exporters, logistics coordinators and the people who review their submissions.</p><Launch className="button lime" /></div>
      </div></section>
    </main>
    <PublicFooter />
  </div>;
}

export function About() {
  useEffect(() => { document.title = 'About the prototype · CleanLC'; window.scrollTo(0, 0); }, []);
  return <div className="public-site">
    <PublicHeader />
    <main className="about frame">
      <Link to="/" className="text-link">Product overview <ArrowUpRight size={15} /></Link>
      <h1>About the prototype</h1>
      <p className="about-lead">CleanLC proposes a pre-bank document review workspace for Bangladesh’s garment exporters and commercial departments.</p>
      <div className="about-grid">
        <article><h2>Proposed workflow</h2><p>Bundle intake would lead to OCR, structured field extraction, cross-document comparisons and semantic review. A reviewer would inspect the evidence and decide what to correct before preparing a handoff report.</p></article>
        <article><h2>Compliance scope</h2><p>Future design would consider UCP 600, ISBP 821, and applicable Bangladesh Bank EXP requirements with qualified domain review. The sample examples illustrate fictional documents and LC terms.</p></article>
        <article><h2>Human oversight</h2><p>Commercial staff own the correction decision. The demonstration records a recommendation, reviewer note and review status separately. Bank approval occurs outside this prototype.</p></article>
        <article><h2>Preliminary limits</h2><p>All document previews, comparisons and audit findings are predefined. Local selection displays a filename in memory. No file is read, sent or analyzed, and all review state is temporary.</p></article>
      </div>
      <Launch />
    </main>
    <PublicFooter />
  </div>;
}
