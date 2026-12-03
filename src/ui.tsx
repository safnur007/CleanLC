import { useEffect, useId, useRef, type ReactNode } from 'react';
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

export function Modal({ title, onClose, children, onCancel, initialFocus, className = '' }: { title: string; onClose: () => void; onCancel?: () => void; children: ReactNode; initialFocus?: string; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const exit = useRef<Animation | null>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    dialog?.showModal();
    if (initialFocus) dialog?.querySelector<HTMLElement>(initialFocus)?.focus();
    return () => {
      exit.current?.cancel();
      dialog?.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, [initialFocus]);

  function dismiss(next: () => void) {
    if (exit.current) return;
    const dialog = ref.current;
    if (!dialog || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      next();
      return;
    }
    const animation = dialog.animate([
      { transform: 'translateY(0) scale(1)' },
      { transform: 'translateY(5px) scale(.986)', opacity: 0 },
    ], { duration: 155, easing: 'ease-out', fill: 'forwards' });
    exit.current = animation;
    animation.finished.then(next, () => undefined);
  }

  return <dialog ref={ref} aria-labelledby={titleId} onCancel={(event) => {
    event.preventDefault();
    dismiss(onCancel ?? onClose);
  }} className={'modal ' + className}>
    <header><h2 id={titleId}>{title}</h2><button type="button" className="icon-button" aria-label="Close dialog" onClick={() => dismiss(onClose)}><X size={19} /></button></header>
    {children}
  </dialog>;
}
