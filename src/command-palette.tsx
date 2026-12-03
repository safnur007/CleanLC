import { ArrowDown, ArrowRight, ArrowUp, ClipboardCheck, Command, FileStack, FileText, Flag, LayoutDashboard, ListChecks, RotateCcw, Search } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mainCase } from './data';
import { Modal } from './ui';

type PaletteCommand = {
  label: string;
  category: 'Navigation' | 'Sample workflow';
  Icon: typeof Search;
  to?: string;
  action?: () => void;
};
const samplePath = '/demo/cases/' + mainCase.id;

export function CommandPalette({ onClose, onReset, onLoad, casePath }: {
  onClose: () => void; onReset: () => void; onLoad: () => void; casePath: string;
}) {
  const navigate = useNavigate();
  const listId = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active]);
  const commands: PaletteCommand[] = [
    { label: 'Open dashboard', category: 'Navigation', Icon: LayoutDashboard, to: '/demo' },
    { label: 'Open export cases', category: 'Navigation', Icon: FileStack, to: '/demo/cases' },
    { label: 'Open review queue', category: 'Navigation', Icon: ListChecks, to: '/demo?view=review' },
    { label: 'View reports', category: 'Navigation', Icon: FileText, to: casePath + '/report' },
    { label: 'Start sample audit', category: 'Sample workflow', Icon: ClipboardCheck, to: samplePath + '?sample=1' },
    { label: 'Load sample documents', category: 'Sample workflow', Icon: FileStack, to: casePath + '?sample=1', action: onLoad },
    { label: 'View critical discrepancies', category: 'Sample workflow', Icon: Flag, to: '/demo/cases?severity=critical' },
    { label: 'Reset demo', category: 'Sample workflow', Icon: RotateCcw, action: onReset },
  ];
  const filtered = commands.filter(({ label, category }) => (label + ' ' + category).toLowerCase().includes(query.trim().toLowerCase()));

  function run(item?: PaletteCommand) {
    if (!item) return;
    onClose();
    item.action?.();
    if (item.to) navigate(item.to);
  }

  return <Modal title="Command palette" className="command-modal" initialFocus=".command-search input" onClose={onClose}>
    <label className="command-search"><Search size={20} /><span className="sr-only">Search commands</span><input value={query} placeholder="Search commands…" aria-controls={listId} role="combobox" aria-expanded={filtered.length > 0} aria-autocomplete="list" aria-activedescendant={filtered.length ? listId + '-' + active : undefined} onChange={(event) => {
      setQuery(event.target.value); setActive(0);
    }} onKeyDown={(event) => {
      if (event.key === 'Enter') { event.preventDefault(); run(filtered[active]); }
      if (!filtered.length || !['ArrowDown', 'ArrowUp'].includes(event.key)) return;
      event.preventDefault();
      setActive((previous) => (previous + (event.key === 'ArrowDown' ? 1 : -1) + filtered.length) % filtered.length);
    }} /></label>
    <div className="command-list" id={listId} role="listbox" aria-label="Commands" ref={list}>
      {filtered.map(({ label, category, Icon, ...item }, index) => <div key={label} role="presentation">
        {category !== filtered[index - 1]?.category && <div className="command-category" aria-hidden="true">{category}</div>}
        <button type="button" role="option" tabIndex={-1} id={listId + '-' + index} aria-selected={index === active} aria-label={category + ': ' + label} onPointerMove={() => setActive(index)} onClick={() => run({ label, category, Icon, ...item })}><Icon size={17} /> <span>{label}</span> {index === active && <ArrowRight size={15} />}</button>
      </div>)}
    </div>
    {!filtered.length && <p className="command-empty" role="status">No matching commands.</p>}
    <div className="command-help"><span><kbd><ArrowUp size={12} /></kbd><kbd><ArrowDown size={12} /></kbd> Navigate</span><span><kbd>↵</kbd> Select</span><span><kbd>Esc</kbd> Close</span></div>
  </Modal>;
}

export function CommandTrigger({ onClick }: { onClick: () => void }) {
  const isMac = navigator.platform.toLowerCase().includes('mac');
  const shortcut = isMac ? '⌘ K' : 'Ctrl K';
  return <button className="command-trigger button secondary" type="button" aria-label={'Commands ' + shortcut} title="Open command palette" aria-keyshortcuts="Control+K Meta+K" onClick={onClick}><Command size={15} /><span>Commands</span>{' '}<kbd>{shortcut}</kbd></button>;
}
