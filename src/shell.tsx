import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronRight, ClipboardCheck, FileStack, FileText, LayoutDashboard, ListChecks, Menu, RotateCcw, X } from 'lucide-react';
import { Link, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import { cases, mainCase } from './data';
import { DemoContext, useDemoState } from './session';
import { Brand, Modal } from './ui';
import { CommandPalette, CommandTrigger } from './command-palette';

export function useCase() {
  const { id } = useParams();
  return cases.find((record) => record.id === id);
}

export function Missing({ isCase = false, insideWorkspace = isCase }: { isCase?: boolean; insideWorkspace?: boolean }) {
  const Container = insideWorkspace ? 'div' : 'main';
  return <Container className="empty missing"><h1>{isCase ? 'Export case unavailable' : 'Page unavailable'}</h1><p>Open the sample workspace to continue.</p><Link className="button primary" to="/demo">Back to workspace <ArrowRight size={16} /></Link></Container>;
}

export function DemoShell() {
  const session = useDemoState();
  const location = useLocation();
  const navigate = useNavigate();
  const record = useCase();
  const [menuAt, setMenuAt] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [palette, setPalette] = useState(false);
  const [notice, setNotice] = useState('');
  const menu = menuAt === location.key;
  const main = useRef<HTMLElement>(null);
  const previous = useRef(location.pathname);

  useEffect(() => {
    if (previous.current !== location.pathname) {
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
      previous.current = location.pathname;
    }
  }, [location.pathname]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((!event.ctrlKey && !event.metaKey) || event.key.toLowerCase() !== 'k' || event.altKey) return;
      if (!palette && document.querySelector('dialog[open]')) return;
      event.preventDefault();
      setPalette(!palette);
    }
    window.addEventListener('keydown', shortcut);
    return () => window.removeEventListener('keydown', shortcut);
  }, [palette]);

  const path = location.pathname;
  const active = record ?? session.lastAudit ?? mainCase;
  const section = path.endsWith('/report') ? 'Audit report' : path.endsWith('/audit') ? 'Audit review' : record ? 'Document bundle' : path === '/demo' ? 'Operations' : 'Export cases';
  const casePath = '/demo/cases/' + active.id;
  const reviewRoute = section === 'Audit review' || section === 'Audit report';
  const casesRoute = path.startsWith('/demo/cases') && !reviewRoute;

  useEffect(() => {
    document.title = section + ' · CleanLC';
  }, [section]);

  return <DemoContext.Provider value={session}>
    <div className="workspace">
      <a href="#main-content" className="skip-link">Skip to workspace content</a>
      <aside className="sidebar">
        <div className="sidebar-brand"><Brand /><button type="button" className="menu-toggle icon-button" aria-label={menu ? 'Close navigation' : 'Open navigation'} aria-controls="workspace-navigation" aria-expanded={menu} onClick={() => setMenuAt(menu ? null : location.key)}>{menu ? <X size={20} /> : <Menu size={20} />}</button></div>
        <div className={'sidebar-body' + (menu ? ' open' : '')} id="workspace-navigation">
          <span className="nav-caption mono">WORKSPACE</span>
          <nav className="side-links" aria-label="Workspace">
            <Link to="/demo" className={path === '/demo' && !location.search ? 'active' : ''} aria-current={path === '/demo' && !location.search ? 'page' : undefined}><LayoutDashboard size={17} />Operations</Link>
            <Link to="/demo/cases" className={casesRoute ? 'active' : ''} aria-current={casesRoute ? 'location' : undefined}><FileStack size={18} />Export cases</Link>
            <span className="nav-caption mono">REVIEW</span>
            <Link to="/demo?view=review" className={path === '/demo' && location.search.includes('view=review') ? 'active' : ''}><ListChecks size={17} />Review queue</Link>
            <Link to={casePath + '/audit'} className={section === 'Audit review' ? 'active' : ''} aria-current={section === 'Audit review' ? 'location' : undefined}><ClipboardCheck size={18} />Audit review</Link>
            <Link to={casePath + '/report'} className={section === 'Audit report' ? 'active' : ''} aria-current={section === 'Audit report' ? 'location' : undefined}><FileText size={17} />Reports</Link>
          </nav>
          <div className="sidebar-bottom">
            <button type="button" onClick={() => { setMenuAt(null); setResetOpen(true); }}><RotateCcw size={16} />Reset demo</button>
            <Link to="/"><ArrowLeft size={16} />Product website</Link>
            <div className="sidebar-edition"><span className="edition-dot" /><div><strong>Sample workspace</strong><small>AetherMind 2026 prototype</small></div></div>
          </div>
        </div>
      </aside>
      <div className="workspace-body">
        <div className="topbar">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/demo">Workspace</Link><ChevronRight size={13} />
            {record && <><Link to={reviewRoute ? casePath : '/demo/cases'}>{reviewRoute ? record.id.toUpperCase() : 'Export cases'}</Link><ChevronRight size={13} /></>}
            <strong aria-current="page">{section}</strong>
          </nav>
          <div className="topbar-actions"><span className="data-label"><span className="edition-dot" />Simulated data</span><CommandTrigger onClick={() => setPalette(true)} /></div>
        </div>
        <main className="workspace-main" id="main-content" tabIndex={-1} ref={main}><div key={path} className="view"><Outlet /></div></main>
      </div>
      {palette && <CommandPalette casePath={casePath} onClose={() => setPalette(false)} onReset={() => setResetOpen(true)} onLoad={() => session.loadSample(active)} />}
      {resetOpen && <Modal title="Reset the sample workspace?" onClose={() => setResetOpen(false)}>
        <p>Selected filenames, review decisions and reviewer notes will return to their starting state.</p>
        <div className="actions modal-actions"><button className="button secondary" type="button" onClick={() => setResetOpen(false)}>Cancel</button><button className="button primary" type="button" onClick={() => {
          session.reset();
          setResetOpen(false);
          setNotice('Demo reset. The sample workspace is ready.');
          navigate('/demo');
        }}>Reset sample workspace</button></div>
      </Modal>}
      <div role="status" className={notice ? 'toast' : 'sr-only'}>{notice}</div>
    </div>
  </DemoContext.Provider>;
}
