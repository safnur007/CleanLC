import { useEffect, useRef } from 'react';

const motionQuery = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
export function usePointerScene(enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = ref.current;
    if (!enabled || !scene) return;
    const windowLayer = scene.querySelector<HTMLElement>('.product-preview');
    const paperLayer = scene.querySelector<HTMLElement>('.preview-paper-layer');
    const lightLayer = scene.querySelector<HTMLElement>('.scene-illumination > span');
    if (!windowLayer || !paperLayer || !lightLayer) return;
    const layers = { windowLayer, paperLayer, lightLayer };
    const media = matchMedia(motionQuery);
    let bounds: DOMRect | undefined;
    let frame = 0;
    let last = 0;
    let targetX = 0, targetY = 0, x = 0, y = 0;
    let pointer: { x: number; y: number } | null = null;

    function paint(now: number) {
      frame = 0;
      if (!scene) return;
      if (pointer && !bounds) bounds = scene.getBoundingClientRect();
      if (pointer && bounds) {
        targetX = Math.max(-1, Math.min(1, (pointer.x - bounds.left) / bounds.width * 2 - 1));
        targetY = Math.max(-1, Math.min(1, (pointer.y - bounds.top) / bounds.height * 2 - 1));
      }
      const blend = 1 - Math.exp(-Math.min(now - (last || now - 16), 50) / 94);
      last = now;
      x += (targetX - x) * blend;
      y += (targetY - y) * blend;
      const settling = Math.abs(targetX - x) + Math.abs(targetY - y) > .018;
      if (!settling) { x = targetX; y = targetY; }
      if (!pointer && !settling) { reset(); return; }
      layers.windowLayer.style.transform = 'rotateX(' + (-y * 1.8).toFixed(2) + 'deg) rotateY(' + (x * 2.15).toFixed(2) + 'deg)';
      layers.paperLayer.style.transform = 'translate3d(' + (x * 6).toFixed(2) + 'px,' + (y * 4).toFixed(2) + 'px,0)';
      layers.lightLayer.style.transform = 'translate3d(' + (x * 115).toFixed(1) + 'px,' + (y * 65).toFixed(1) + 'px,0)';
      if (settling) frame = requestAnimationFrame(paint);
      else last = 0;
    }

    function schedule() {
      if (!frame && media.matches && !document.hidden) frame = requestAnimationFrame(paint);
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || !media.matches) return;
      pointer = { x: event.clientX, y: event.clientY };
      schedule();
    }

    function leave() {
      pointer = null;
      targetX = targetY = 0;
      bounds = undefined;
      schedule();
    }

    function invalidate() {
      bounds = undefined;
      if (pointer) schedule();
    }

    function reset() {
      cancelAnimationFrame(frame);
      frame = last = 0;
      pointer = null;
      bounds = undefined;
      targetX = targetY = x = y = 0;
      Object.values(layers).forEach((layer) => layer.style.removeProperty('transform'));
    }

    const observer = 'ResizeObserver' in window ? new ResizeObserver(invalidate) : null;
    observer?.observe(scene);
    scene.addEventListener('pointermove', move, { passive: true });
    scene.addEventListener('pointerleave', leave);
    scene.addEventListener('pointercancel', leave);
    window.addEventListener('scroll', invalidate, { passive: true });
    window.addEventListener('resize', invalidate);
    document.addEventListener('visibilitychange', reset);
    media.addEventListener('change', reset);
    return () => {
      reset();
      observer?.disconnect();
      scene.removeEventListener('pointermove', move);
      scene.removeEventListener('pointerleave', leave);
      scene.removeEventListener('pointercancel', leave);
      window.removeEventListener('scroll', invalidate);
      window.removeEventListener('resize', invalidate);
      document.removeEventListener('visibilitychange', reset);
      media.removeEventListener('change', reset);
    };
  }, [enabled]);

  return ref;
}
