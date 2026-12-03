import { useEffect, useRef, type ReactNode } from 'react';
import { ArrowRight, Check, CircleAlert, Clock3, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { caseLabels, findingLabels, type CaseStatus, type Severity } from './data';

export function Brand() {
  return <Link className="brand" to="/" aria-label="CleanLC home"><img src="/brand/mark.svg" alt="" width="36" height="36" /><span>Clean<span>LC</span></span></Link>;
}

export function Launch({ className = 'button primary' }: { className?: string }) {
  return <Link className={className} to="/demo">Launch interactive demo <ArrowRight size={17} /></Link>;
}

export function Status({ severity, status }: { severity?: Severity; status?: CaseStatus }) {
  const tone = severity ?? (status === 'ready' ? 'clear' : status) ?? 'review';
  const Icon = tone === 'critical' ? CircleAlert : tone === 'clear' ? Check : Clock3;
  return <span className={'status ' + tone}><Icon size={13} aria-hidden="true" />{severity ? findingLabels[severity] : caseLabels[status ?? 'review']}</span>;
}

export function PageTitle({ title, description, action }: { title: string; description: ReactNode; action?: ReactNode }) {
  return <header className="page-title"><div><h1>{title}</h1><div className="page-description">{description}</div></div>{action && <div className="page-action">{action}</div>}</header>;
}

export function SectionHead({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="section-head"><h2>{title}</h2>{children}</div>;
}

export function Modal({ title, onClose, children, onCancel }: { title: string; onClose: () => void; onCancel?: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);

  return <dialog ref={ref} aria-labelledby="modal-title" onCancel={(event) => {
    event.preventDefault();
    (onCancel ?? onClose)();
  }} className="modal">
    <header><h2 id="modal-title">{title}</h2><button type="button" className="icon-button" aria-label="Close dialog" onClick={onClose}><X size={19} /></button></header>
    {children}
  </dialog>;
}
