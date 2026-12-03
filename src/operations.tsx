import { useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpDown, CalendarDays, ChevronRight, CircleAlert, FileText, Flag, ListChecks, MoreHorizontal, Plus, Search, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { caseLabels, cases, date, discrepancyCount, documentName, documentTypes, mainCase, money, type CaseStatus, type ExportCase } from './data';
import { useDemo } from './session';
import { PageTitle, SectionHead, Status } from './ui';

const pathFor = (record: ExportCase) => '/demo/cases/' + record.id;

type Sort = { key: 'lc' | 'amount' | 'deadline'; ascending: boolean };

function CaseTable({ records, compact = false, sort, onSort, onInspect }: {
  records: ExportCase[];
  compact?: boolean;
  sort?: Sort;
  onSort?: (key: Sort['key']) => void;
  onInspect?: (record: ExportCase) => void;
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
      <tbody onKeyDown={(event) => {
        if (!['ArrowUp', 'ArrowDown'].includes(event.key) || !(event.target instanceof HTMLAnchorElement) || !event.target.matches('.case-link')) return;
        const links = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>('.case-link'));
        const next = links[links.indexOf(event.target) + (event.key === 'ArrowDown' ? 1 : -1)];
        if (next) { event.preventDefault(); next.focus(); }
      }}>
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
            <td className="case-arrow">{onInspect ? <details className="case-context-menu" onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) event.currentTarget.open = false;
            }} onKeyDown={(event) => {
              if (event.key === 'Escape') { event.currentTarget.open = false; event.currentTarget.querySelector('summary')?.focus(); }
            }} onMouseDown={(event) => {
              const action = (event.target as HTMLElement).closest<HTMLElement>('button, a');
              if (action) { event.preventDefault(); action.focus(); }
            }}>
              <summary className="icon-button" aria-label={'Actions for ' + record.lc}><MoreHorizontal size={17} /></summary>
              <div><button type="button" onClick={(event) => { onInspect(record); const menu = event.currentTarget.closest('details'); if (menu) { menu.open = false; menu.querySelector('summary')?.focus(); } }}>Show case details</button><Link to={pathFor(record) + '/audit'}>Open audit review</Link><Link to={pathFor(record) + '/report'}>View audit report</Link></div>
            </details> : <ChevronRight size={16} aria-hidden="true" />}</td>
          </tr>;
        })}
      </tbody>
    </table>
  </div>;
}


export function Dashboard() {
  const { lastAudit, results, files } = useDemo();
  const [params, setParams] = useSearchParams();
  const activeView = params.get('view') === 'review' ? 'review' : 'overview';
  const queue = cases.flatMap((record) => record.findings
    .filter((finding) => finding.severity !== 'clear' && !results[record.id]?.[finding.id]?.reviewed)
    .map((finding) => ({ record, finding })))
    .sort((a, b) => Number(b.finding.severity === 'critical') - Number(a.finding.severity === 'critical'));
  const critical = queue.filter(({ finding }) => finding.severity === 'critical').length;
  const incomplete = cases.reduce((count, record) => count + documentTypes.filter(({ id }) => !files[record.id][id]).length, 0);
  const [criticalOnly, setCriticalOnly] = useState(false);
  const [queueQuery, setQueueQuery] = useState('');
  const [queueOrder, setQueueOrder] = useState('severity');
  const [queueGrouped, setQueueGrouped] = useState(false);
  const visibleQueue = queue.filter(({ record, finding }) =>
    (!criticalOnly || finding.severity === 'critical') &&
    [record.lc, record.exporter, finding.title].some((value) => value.toLowerCase().includes(queueQuery.trim().toLowerCase())),
  ).sort((a, b) => queueOrder === 'deadline' ? a.record.deadline.localeCompare(b.record.deadline) : 0);
  const visible = activeView === 'review' ? visibleQueue : queue.slice(0, 4);
  const groups = activeView === 'review' && queueGrouped
    ? cases.map((record) => ({ label: record.exporter, list: visible.filter((entry) => entry.record.id === record.id) })).filter(({ list }) => list.length)
    : [{ label: '', list: visible }];

  return <>
    <PageTitle title="Export operations" description="Review open findings and track upcoming export submissions." action={
      <Link className="button primary" to={pathFor(mainCase) + '?sample=1'}><Plus size={16} />New demo audit</Link>
    } />
    <div className="operations-summary" aria-label="Export workspace summary">
      <Link to="/demo/cases"><FileText size={15} /><strong>{cases.length}</strong> Active cases</Link>
      <Link to="/demo/cases?severity=critical"><Flag size={15} /><strong>{critical}</strong> Critical findings</Link>
      <Link to={pathFor(mainCase)}><ListChecks size={15} /><strong>{incomplete}</strong> Unstaged documents</Link>
    </div>
    <div className="worklist-tabs" role="group" aria-label="Operations view">
      <button type="button" aria-pressed={activeView === 'overview'} onClick={() => setParams({})}>Overview</button>
      <button type="button" aria-pressed={activeView === 'review'} onClick={() => setParams({ view: 'review' })}>Review queue <span className="mono">{queue.length}</span></button>
    </div>
    <div className="operations-layout">
      <section className="operations-worklist">
        <SectionHead title="Review queue"><span className="mono muted">{visibleQueue.length} OPEN</span></SectionHead>
        {activeView === 'review' && <div className="queue-filters"><label className="search-field"><Search size={16} /><span className="sr-only">Search review queue</span><input value={queueQuery} onChange={(event) => setQueueQuery(event.target.value)} placeholder="Search findings" /></label><label className="filter-field"><span className="sr-only">Sort review queue</span><select value={queueOrder} onChange={(event) => setQueueOrder(event.target.value)}><option value="severity">Severity</option><option value="deadline">Shipment deadline</option></select></label><button type="button" className="button secondary" aria-pressed={criticalOnly} onClick={() => setCriticalOnly(!criticalOnly)}>Critical only</button><button type="button" className="button secondary" aria-pressed={queueGrouped} onClick={() => setQueueGrouped(!queueGrouped)}>Group by case</button></div>}
        <div className="queue-groups" onKeyDown={(event) => {
          if (!['ArrowUp', 'ArrowDown'].includes(event.key) || !(event.target instanceof HTMLAnchorElement) || !event.target.matches('.queue-link')) return;
          const links = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>('.queue-link'));
          const next = links[links.indexOf(event.target) + (event.key === 'ArrowDown' ? 1 : -1)];
          if (next) { event.preventDefault(); next.focus(); }
        }}>{groups.map(({ label, list }) => <div key={label}>
          {label && <h3 className="queue-group-title">{label}</h3>}
          <ul className="queue-list">{list.map(({ record, finding }) => <li key={record.id + finding.id}>
            <Link className="queue-link" to={pathFor(record) + '/audit?finding=' + finding.id}><CircleAlert size={16} className={finding.severity} /><span><strong>{finding.title}</strong><small>{record.exporter} <span className="mono">· {record.lc}</span></small></span><Status severity={finding.severity} /></Link>
            <details className="case-context-menu queue-menu" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) event.currentTarget.open = false; }} onMouseDown={(event) => {
              const action = (event.target as HTMLElement).closest<HTMLAnchorElement>('a');
              if (action) { event.preventDefault(); action.focus(); }
            }}>
              <summary className="icon-button" aria-label={'Actions for ' + finding.title}><MoreHorizontal size={16} /></summary>
              <div><Link to={pathFor(record)}>Open document bundle</Link><Link to={pathFor(record) + '/report'}>View audit report</Link></div>
            </details>
          </li>)}</ul>
        </div>)}</div>
        {!visible.length && <p className="queue-empty">No findings match this view.</p>}
        {activeView === 'overview' && <Link className="text-link queue-more" to="/demo?view=review">Open review queue <ArrowRight size={14} /></Link>}
      </section>
      <aside className="operations-side">
        <section><SectionHead title="Shipment deadlines"><CalendarDays size={16} /></SectionHead>
          <ul className="deadline-list">{cases.map((record) => <li key={record.id}><Link to={pathFor(record)}><span><strong>{record.destination}</strong><small className="mono">{record.lc}</small></span><time className="mono" dateTime={record.deadline}>{date(record.deadline)}</time></Link></li>)}</ul>
        </section>
        <section className="activity-panel"><SectionHead title="Recent activity" />
          <ul className="activity-list">
            {lastAudit && <li><FileText size={16} /><Link to={pathFor(lastAudit) + '/audit'}><strong>Demo audit run</strong><span>{lastAudit.lc}</span></Link><span className="mono">This session</span></li>}
            <li><FileText size={16} /><Link to={pathFor(mainCase)}><strong>{documentName('invoice')} staged</strong><span>{mainCase.lc}</span></Link><span className="mono">04 Dec</span></li>
            <li><FileText size={16} /><Link to={pathFor(cases[2])}><strong>Sample bundle prepared</strong><span>{cases[2].lc}</span></Link><span className="mono">03 Dec</span></li>
          </ul>
        </section>
      </aside>
    </div>
    {activeView === 'overview' && <section className="bundles-panel"><SectionHead title="Active export cases"><Link className="text-link" to="/demo/cases">View export cases <ArrowRight size={15} /></Link></SectionHead><CaseTable records={cases} compact /></section>}
  </>;
}
export function Cases() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [inspected, setInspected] = useState<ExportCase | null>(null);
  const [group, setGroup] = useState(false);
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
    setGroup(false);
    setParams({}, { replace: true });
    setSort({ key: 'deadline', ascending: true });
  }

  const tableSort = (key: Sort['key']) => setSort({ key, ascending: sort.key !== key || !sort.ascending });
  const statuses: CaseStatus[] = ['critical', 'review', 'ready'];
  return <>
    <PageTitle title="Export cases" description="Find a fictional case and open its bundle to inspect the documents or run a demo audit." action={<Link className="button primary" to={pathFor(mainCase) + '?sample=1'}><Plus size={17} />New demo audit</Link>} />
    <section className="panel cases-panel">
      <div className="filters">
        <label className="search-field"><span className="sr-only">Search export cases</span><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search LC, exporter, buyer or destination" /></label>
        <label className="filter-field"><span className="sr-only">Audit status</span><select value={status} onChange={(event) => updateFilter('status', event.target.value)}><option value="">All statuses</option>{([['critical', 'Discrepancies found'], ['review', 'Awaiting review'], ['ready', 'Ready for human approval']] satisfies [CaseStatus, string][]).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label className="filter-field"><span className="sr-only">Finding severity</span><select value={severity} onChange={(event) => updateFilter('severity', event.target.value)}><option value="">All severities</option><option value="flagged">Any discrepancy</option><option value="critical">Critical</option><option value="review">Human review</option><option value="clear">Includes a clear check</option></select></label>
        <button className="button secondary" type="button" aria-pressed={group} onClick={() => setGroup(!group)}>Group by status</button><button className="button secondary" type="button" onClick={clear}>Reset filters</button>
      </div>
      <div className="table-context"><span role="status">{visible.length} of {cases.length} cases</span><label className="mobile-sort">Sort by <select value={sort.key + ':' + sort.ascending} onChange={(event) => {
        const [key, direction] = event.target.value.split(':');
        setSort({ key: key as Sort['key'], ascending: direction === 'true' });
      }}><option value="deadline:true">Earliest deadline</option><option value="deadline:false">Latest deadline</option><option value="lc:true">LC reference</option><option value="amount:true">Lowest value</option><option value="amount:false">Highest value</option></select></label></div>
      {visible.length > 0 ? group ? <div className="grouped-cases">{statuses.map((item) => {
        const records = visible.filter((record) => record.status === item);
        return records.length > 0 && <section key={item} aria-label={caseLabels[item]}><SectionHead title={caseLabels[item]}><span className="mono muted">{records.length} cases</span></SectionHead><CaseTable records={records} sort={sort} onSort={tableSort} onInspect={setInspected} /></section>;
      })}</div> : <CaseTable records={visible} sort={sort} onSort={tableSort} onInspect={setInspected} /> : <div className="empty"><Search size={27} /><h2>No matching export cases</h2><p>Try a different reference, exporter or filter.</p><button type="button" className="button secondary" onClick={clear}>Clear filters</button></div>}
    </section>
    {inspected && <section className="case-inspector" aria-label="Case details" key={inspected.id}>
      <SectionHead title={inspected.exporter}><button className="icon-button" type="button" aria-label="Close case details" onClick={() => setInspected(null)}><X size={18} /></button></SectionHead>
      <div className="case-inspector-body"><Status status={inspected.status} /><dl className="detail-list">
        <div><dt>LC reference</dt><dd className="mono">{inspected.lc}</dd></div><div><dt>Buyer</dt><dd>{inspected.buyer}</dd></div>
        <div><dt>Destination</dt><dd>{inspected.port}</dd></div><div><dt>Export value</dt><dd className="mono">{money(inspected.amount)}</dd></div>
        <div><dt>Shipment deadline</dt><dd>{date(inspected.deadline)}</dd></div><div><dt>Flagged findings</dt><dd className="mono">{discrepancyCount(inspected)}</dd></div>
      </dl><Link className="button primary" to={pathFor(inspected)}>Open bundle <ArrowRight size={15} /></Link></div>
    </section>}
  </>;
}
