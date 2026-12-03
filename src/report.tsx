import { ArrowLeft, Printer } from 'lucide-react';
import { Link } from 'react-router-dom';
import { date, discrepancyCount, documentTypes, money, type ExportCase } from './data';
import { decisionLabels, initialReview, useDemo } from './session';
import { Missing, useCase } from './shell';
import { PageTitle, Status } from './ui';

function CaseReport({ record }: { record: ExportCase }) {
  const { results } = useDemo();
  const reviews = results[record.id] ?? {};
  const reviewed = record.findings.filter(({ id }) => reviews[id]?.reviewed).length;
  const flagged = discrepancyCount(record);
  const toReview = record.findings.length - reviewed;
  return <>
    <PageTitle title="Audit report" description="Preview the internal handoff for this fictional export case." action={<button className="button primary" type="button" onClick={() => window.print()}><Printer size={17} />Print / save PDF</button>} />
    <article className="report-paper">
      <div className="report-header"><div className="report-brand"><img alt="" width="36" height="36" src="/brand/mark.svg" />CleanLC</div><span className="mono">DEMO-RPT-{record.id.toUpperCase()}</span></div>
      <p className="report-disclosure">SIMULATED SAMPLE · NOT A BANK-APPROVED DOCUMENT</p>
      <h2>Pre-bank audit report</h2>
      <dl className="report-details detail-list">
        <div><dt>LC reference</dt><dd className="mono">{record.lc}</dd></div>
        <div><dt>Export value</dt><dd className="mono">{money(record.amount)}</dd></div>
        <div><dt>Exporter</dt><dd>{record.exporter}</dd></div>
        <div><dt>Buyer</dt><dd>{record.buyer}</dd></div>
        <div><dt>Destination</dt><dd>{record.port}</dd></div>
        <div><dt>Latest shipment</dt><dd className="mono">{date(record.deadline)}</dd></div>
      </dl>
      <div className="report-totals"><div><strong>{flagged}</strong><span>Unresolved discrepancies</span></div><div><strong>{reviewed}/{record.findings.length}</strong><span>Human reviews recorded</span></div><div><strong>{toReview}</strong><span>Checks awaiting review</span></div></div>
      <section className="report-section"><h3>Documents in sample audit</h3><ul className="report-docs">{documentTypes.map(({ id, label }) => <li key={id}>{label}</li>)}</ul></section>
      <section className="report-section"><h3>Findings and review status</h3>
        <ol className="report-findings">{record.findings.map((finding) => {
          const review = reviews[finding.id] ?? initialReview;
          return <li key={finding.id}>
            <div className="report-finding-title"><strong>{finding.title}</strong><Status severity={finding.severity} /></div>
            <p className="mono">Expected · {finding.expected} <span className="inline-separator">/</span> Observed · {finding.observed}</p>
            <p>{review.reviewed ? 'Human review recorded' : 'Human review pending'}{finding.severity !== 'clear' && ' · ' + decisionLabels[review.decision] + ' · Source discrepancy unresolved'}</p>
            {review.note && <p className="review-note">Reviewer note · {review.note}</p>}
            <p><strong>Next action</strong> · {finding.suggestion}</p>
          </li>;
        })}</ol>
      </section>
      <footer className="report-footer">Preliminary prototype · All source documents and findings are fictional.</footer>
    </article>
    <Link to={'/demo/cases/' + record.id + '/audit'} className="text-link audit-back"><ArrowLeft size={16} />Back to audit review</Link>
  </>;
}

export function Report() {
  const record = useCase();
  return record ? <CaseReport record={record} /> : <Missing isCase />;
}
