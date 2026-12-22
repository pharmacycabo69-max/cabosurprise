import { useEffect, type RefObject } from "react";

/**
 * On phones the floating buttons would cover the choices the visitor is making. While `ref` is on screen,
 * <html data-quiet> hides them (see globals.css).
 */
export function useQuietWhileVisible(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let on = false;
    const set = (next: boolean) => {
      if (next === on) return;
      on = next;
      const root = document.documentElement;
      const count = Number(root.dataset.quiet ?? 0) + (on ? 1 : -1);
      if (count > 0) root.dataset.quiet = String(count);
      else delete root.dataset.quiet;
    };
    const io = new IntersectionObserver(([e]) => set(e.isIntersecting));
    io.observe(el);
    return () => {
      io.disconnect();
      set(false);
    };
  }, [ref]);
}
