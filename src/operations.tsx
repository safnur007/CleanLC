import { useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpDown, CalendarDays, ChevronRight, FileText, Plus, Search } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { cases, date, discrepancyCount, documentName, mainCase, money, type CaseStatus, type ExportCase, type Severity } from './data';
import { useDemo } from './session';
import { PageTitle, SectionHead, Status } from './ui';

const pathFor = (record: ExportCase) => '/demo/cases/' + record.id;

type Sort = { key: 'lc' | 'amount' | 'deadline'; ascending: boolean };

function CaseTable({ records, compact = false, sort, onSort }: {
  records: ExportCase[];
  compact?: boolean;
  sort?: Sort;
  onSort?: (key: Sort['key']) => void;
}) {
  const { files } = useDemo();
  function sortable(label: string, key: Sort['key']) {
    const Icon = sort?.key !== key ? ArrowUpDown : sort.ascending ? ArrowUp : ArrowDown;
    return onSort ? <button className="table-sort" type="button" onClick={() => onSort(key)}>{label}<Icon size={13} /></button> : label;
  }
  const direction = (key: Sort['key']) => sort?.key === key ? sort.ascending ? 'ascending' : 'descending' : undefined;

  return <div className="case-table-wrap">
    <table className="case-table">
      <thead><tr>
        <th scope="col" aria-sort={direction('lc')}>{sortable('LC reference', 'lc')}</th>
        <th scope="col">Exporter / buyer</th>
        {!compact && <th scope="col">Destination</th>}
        <th scope="col" aria-sort={direction('amount')}>{sortable('Export value', 'amount')}</th>
        <th scope="col" aria-sort={direction('deadline')}>{sortable('Ship by', 'deadline')}</th>
        <th scope="col">Documents</th>
        <th scope="col">Audit status</th>
        {!compact && <th scope="col">Findings</th>}
        <th scope="col"><span className="sr-only">Case link</span></th>
      </tr></thead>
      <tbody>
        {records.map((record) => {
          const prepared = Object.values(files[record.id]).filter(Boolean).length;
          const findings = discrepancyCount(record);
          return <tr key={record.id}>
            <td data-label="LC reference"><Link className="case-link mono" to={pathFor(record)}>{record.lc}</Link></td>
            <td data-label="Exporter / buyer"><strong>{record.exporter}</strong><small>{record.buyer}</small></td>
            {!compact && <td data-label="Destination">{record.destination}</td>}
            <td data-label="Export value" className="mono">{money(record.amount)}</td>
            <td data-label="Ship by" className="mono">{date(record.deadline)}</td>
            <td data-label="Documents"><span className="document-count"><span className="mini-meter" aria-hidden="true"><span style={{ width: (prepared / 6 * 100) + '%' }} /></span><span className="mono">{prepared}/6</span></span></td>
            <td data-label="Audit status"><Status status={record.status} /></td>
            {!compact && <td data-label="Findings" className="mono">{findings}</td>}
            <td className="case-arrow"><Link className="icon-button" to={pathFor(record)} aria-label={'Open ' + record.lc}><ChevronRight size={19} /></Link></td>
          </tr>;
        })}
      </tbody>
    </table>
  </div>;
}

export function Dashboard() {
  const { lastAudit } = useDemo();
  const allFindings = cases.flatMap(({ findings }) => findings);
  const categories: { severity: Severity; label: string; filter: string }[] = [
    { severity: 'critical', label: 'Critical', filter: 'critical' },
    { severity: 'review', label: 'Human review', filter: 'review' },
    { severity: 'clear', label: 'No discrepancy', filter: 'clear' },
  ];
  const breakdown = categories.map((item) => ({
    ...item, count: allFindings.filter((finding) => finding.severity === item.severity).length,
  }));
  const counts = [
    { label: 'Active export cases', count: cases.length, to: '/demo/cases' },
    { label: 'Awaiting review', count: cases.filter(({ status }) => status === 'review').length, to: '/demo/cases?status=review' },
    { label: 'With discrepancies', count: cases.filter((record) => discrepancyCount(record) > 0).length, to: '/demo/cases?severity=flagged' },
    { label: 'Ready for human approval', count: cases.filter(({ status }) => status === 'ready').length, to: '/demo/cases?status=ready' },
  ];
  return <>
    <PageTitle title="Export operations" description="Track export bundles, shipment dates and audit findings in one workspace." action={
      <Link className="button primary" to={pathFor(mainCase) + '?sample=1'}><Plus size={17} />New demo audit</Link>
    } />
    <section className="ledger-stats" aria-label="Export case summary">{counts.map(({ label, count, to }) => <Link to={to} key={label}><span>{label}</span><strong>{String(count).padStart(2, '0')}</strong><ArrowRight size={16} /></Link>)}</section>
    <div className="operations-grid">
      <section className="panel"><SectionHead title="Sample check breakdown"><span className="muted mono">{allFindings.length} checks</span></SectionHead>
        <div className="severity-chart">{breakdown.map(({ severity, label, filter, count }) => <Link key={severity} to={'/demo/cases?severity=' + filter} className={'chart-row ' + severity}><span>{label}</span><span className="chart-track"><span style={{ width: (count / allFindings.length * 100) + '%' }} /></span><strong className="mono">{count}</strong></Link>)}</div>
      </section>
      <section className="panel"><SectionHead title="Upcoming shipment deadlines"><CalendarDays size={17} /></SectionHead>
        <ul className="deadline-list">{cases.map((record) => <li key={record.id}><Link to={pathFor(record)}><span><strong>{record.destination}</strong><small className="mono">{record.lc}</small></span><time className="mono" dateTime={record.deadline}>{date(record.deadline)}</time><ChevronRight size={16} /></Link></li>)}</ul>
      </section>
    </div>
    <section className="panel bundles-panel"><SectionHead title="Recent export bundles"><Link className="text-link" to="/demo/cases">View export cases <ArrowRight size={15} /></Link></SectionHead><CaseTable records={cases} compact /></section>
    <section className="panel activity-panel"><SectionHead title="Recent document activity" />
      <ul className="activity-list">
        {lastAudit && <li><FileText size={17} /><Link to={pathFor(lastAudit) + '/audit'}><strong>Demo audit run</strong><span>{lastAudit.lc}</span></Link><span className="mono">This session</span></li>}
        <li><FileText size={17} /><Link to={pathFor(mainCase)}><strong>{documentName('invoice')} staged</strong><span>{mainCase.lc}</span></Link><span className="mono">04 Dec 2026</span></li>
        <li><FileText size={17} /><Link to={pathFor(cases[2])}><strong>Sample bundle prepared</strong><span>{cases[2].lc}</span></Link><span className="mono">03 Dec 2026</span></li>
      </ul>
    </section>
  </>;
}

export function Cases() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>({ key: 'deadline', ascending: true });
  const status = params.get('status') ?? '';
  const severity = params.get('severity') ?? '';
  const normalized = query.trim().toLowerCase();

  function updateFilter(name: string, value: string) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) next.set(name, value);
      else next.delete(name);
      return next;
    }, { replace: true });
  }

  const visible = cases.filter((record) =>
    (!status || record.status === status) &&
    (!severity || (severity === 'flagged' ? discrepancyCount(record) > 0 : record.findings.some((finding) => finding.severity === severity))) &&
    [record.id, record.lc, record.exporter, record.buyer, record.destination].some((value) => value.toLowerCase().includes(normalized)),
  ).sort((a, b) => {
    const direction = sort.ascending ? 1 : -1;
    if (sort.key === 'amount') return direction * (a.amount - b.amount);
    return direction * a[sort.key].localeCompare(b[sort.key]);
  });

  function clear() {
    setQuery('');
    setParams({}, { replace: true });
    setSort({ key: 'deadline', ascending: true });
  }

  return <>
    <PageTitle title="Export cases" description="Find a fictional case and open its bundle to inspect the documents or run a demo audit." action={<Link className="button primary" to={pathFor(mainCase) + '?sample=1'}><Plus size={17} />New demo audit</Link>} />
    <section className="panel cases-panel">
      <div className="filters">
        <label className="search-field"><span className="sr-only">Search export cases</span><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search LC, exporter, buyer or destination" /></label>
        <label className="filter-field"><span className="sr-only">Audit status</span><select value={status} onChange={(event) => updateFilter('status', event.target.value)}><option value="">All statuses</option>{([['critical', 'Discrepancies found'], ['review', 'Awaiting review'], ['ready', 'Ready for human approval']] satisfies [CaseStatus, string][]).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label className="filter-field"><span className="sr-only">Finding severity</span><select value={severity} onChange={(event) => updateFilter('severity', event.target.value)}><option value="">All severities</option><option value="flagged">Any discrepancy</option><option value="critical">Critical</option><option value="review">Human review</option><option value="clear">Includes a clear check</option></select></label>
        <button className="button secondary" type="button" onClick={clear}>Reset filters</button>
      </div>
      <div className="table-context"><span role="status">{visible.length} of {cases.length} cases</span><label className="mobile-sort">Sort by <select value={sort.key + ':' + sort.ascending} onChange={(event) => {
        const [key, direction] = event.target.value.split(':');
        setSort({ key: key as Sort['key'], ascending: direction === 'true' });
      }}><option value="deadline:true">Earliest deadline</option><option value="deadline:false">Latest deadline</option><option value="lc:true">LC reference</option><option value="amount:true">Lowest value</option><option value="amount:false">Highest value</option></select></label></div>
      {visible.length > 0 ? <CaseTable records={visible} sort={sort} onSort={(key) => setSort({ key, ascending: sort.key !== key || !sort.ascending })} /> : <div className="empty"><Search size={27} /><h2>No matching export cases</h2><p>Try a different reference, exporter or filter.</p><button type="button" className="button secondary" onClick={clear}>Clear filters</button></div>}
    </section>
  </>;
}
