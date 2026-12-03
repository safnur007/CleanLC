import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const sections = ['product', 'workflow', 'comparison', 'review', 'compliance'] as const;

export function RouteScroll() {
  const { key, pathname, hash } = useLocation();
  const navigation = useNavigationType();
  const previous = useRef<{ key: string; pathname: string; hash: string } | null>(null);
  const positions = useRef(new Map<string, number>());

  useLayoutEffect(() => {
    const original = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    const save = () => {
      if (previous.current) positions.current.set(previous.current.key, scrollY);
    };
    window.addEventListener('scroll', save, { passive: true });
    return () => {
      history.scrollRestoration = original;
      window.removeEventListener('scroll', save);
    };
  }, []);

  useLayoutEffect(() => {
    const last = previous.current;
    if (last?.key === key) return;
    if (last && !positions.current.has(last.key)) positions.current.set(last.key, scrollY);
    previous.current = { key, pathname, hash };
    const restored = navigation === 'POP' ? positions.current.get(key) : undefined;
    if (restored !== undefined) {
      window.scrollTo({ top: restored, behavior: 'instant' });
      return;
    }
    const id = hash.slice(1);
    const target = id ? document.getElementById(id) : null;
    if (target) {
      const smooth = navigation !== 'POP' && last?.pathname === pathname && !matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (navigation !== 'POP') target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'instant' });
      if (!last && document.fonts.status === 'loading') {
        const initialOffset = scrollY;
        void document.fonts.ready.then(() => {
          if (previous.current?.key === key && Math.abs(scrollY - initialOffset) < 2) {
            target.scrollIntoView({ block: 'start', behavior: 'instant' });
          }
        });
      }
      return;
    }
    if (!last || pathname !== last.pathname || last.hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (last && navigation === 'PUSH' && !pathname.startsWith('/demo')) {
        document.querySelector<HTMLElement>('.public-site main')?.focus({ preventScroll: true });
      }
    }
  }, [hash, key, navigation, pathname]);
  return null;
}

export function usePublicScroll() {
  const { pathname } = useLocation();
  const [state, setState] = useState({ active: 'product', scrolled: false });
  useEffect(() => {
    let frame = 0;
    const targets = sections.map((id) => document.getElementById(id));
    const header = document.querySelector('.public-header');
    const update = () => {
      frame = 0;
      const edge = (header?.getBoundingClientRect().height ?? 64) + 36;
      const visible = targets.reduce<string>((current, element) =>
        element && element.getBoundingClientRect().top <= edge ? element.id : current, 'product');
      const active = pathname === '/about' ? 'about' : ['comparison', 'review'].includes(visible) ? 'workflow' : visible;
      const scrolled = scrollY > 7;
      setState(previous => previous.active === active && previous.scrolled === scrolled ? previous : { active, scrolled });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [pathname]);
  return state;
}
