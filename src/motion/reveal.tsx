import { useEffect, useRef, type ReactNode } from 'react';

export function LineReveal({ children }: { children: ReactNode }) {
  return <span className="line-mask"><span className="line-ink">{children}</span></span>;
}

export function ScrollReveal({ children, as: Element = 'div', className = '' }: {
  children: ReactNode; as?: 'div' | 'p' | 'span'; className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      node.dataset.entered = 'true';
      observer.unobserve(node);
    }, { rootMargin: '0px 0px -12% 0px', threshold: .01 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <Element ref={(node) => { ref.current = node; }} className={'scroll-reveal ' + className}>{children}</Element>;
}
