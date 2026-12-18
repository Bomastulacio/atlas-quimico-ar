import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, Info, X } from './AtlasIcons';
import { ATLAS_TOAST_EVENT, type AtlasToastDetail } from '@/lib/atlasToast';

const TOAST_DURATION_MS = 2600;
const TOAST_EASE = [0.23, 1, 0.32, 1] as const;

/**
 * Host minimalista estilo Sonner para micro-confirmaciones de exportación PNG/WebM y cotizaciones.
 * Pausa el temporizador al hacer hover o cuando la pestaña queda oculta.
 */
export function AtlasToastHost() {
  const [toasts, setToasts] = useState<AtlasToastDetail[]>([]);
  const pausedRef = useRef(false);
  const timersRef = useRef<Map<number, { timerId: number; remaining: number; startedAt: number }>>(
    new Map()
  );
  const prefersReduced = useReducedMotion();

  const dismiss = (id: number) => {
    const entry = timersRef.current.get(id);
    if (entry) {
      window.clearTimeout(entry.timerId);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const scheduleDismiss = (id: number, delay: number) => {
    const existing = timersRef.current.get(id);
    if (existing) window.clearTimeout(existing.timerId);
    const startedAt = Date.now();
    const timerId = window.setTimeout(() => dismiss(id), delay);
    timersRef.current.set(id, { timerId, remaining: delay, startedAt });
  };

  const pauseAll = () => {
    if (pausedRef.current) return;
    pausedRef.current = true;
    const now = Date.now();
    for (const [id, entry] of timersRef.current.entries()) {
      window.clearTimeout(entry.timerId);
      const elapsed = now - entry.startedAt;
      timersRef.current.set(id, {
        ...entry,
        remaining: Math.max(300, entry.remaining - elapsed),
      });
    }
  };

  const resumeAll = () => {
    if (!pausedRef.current) return;
    pausedRef.current = false;
    for (const [id, entry] of timersRef.current.entries()) {
      scheduleDismiss(id, entry.remaining);
    }
  };

  useEffect(() => {
    const onToast = (ev: Event) => {
      const detail = (ev as CustomEvent<AtlasToastDetail>).detail;
      if (!detail || !detail.message) return;
      setToasts((prev) => [...prev.slice(-1), detail]);
      if (!pausedRef.current) {
        scheduleDismiss(detail.id, TOAST_DURATION_MS);
      } else {
        timersRef.current.set(detail.id, {
          timerId: 0,
          remaining: TOAST_DURATION_MS,
          startedAt: Date.now(),
        });
      }
    };

    const onVisibility = () => {
      if (document.hidden) pauseAll();
      else resumeAll();
    };

    window.addEventListener(ATLAS_TOAST_EVENT, onToast);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener(ATLAS_TOAST_EVENT, onToast);
      document.removeEventListener('visibilitychange', onVisibility);
      for (const entry of timersRef.current.values()) {
        window.clearTimeout(entry.timerId);
      }
      timersRef.current.clear();
    };
  }, []);

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      onMouseEnter={pauseAll}
      onMouseLeave={resumeAll}
      className="pointer-events-none fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-[60] flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2 sm:bottom-5 sm:right-5"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.2, ease: TOAST_EASE }}
            className="atlas-surface-panel pointer-events-auto flex items-center gap-2.5 rounded-sm bg-white/95 px-3.5 py-2 text-[13px] font-medium text-ink backdrop-blur-md"
          >
            {toast.tone === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-react" />
            ) : (
              <Info className="h-4 w-4 shrink-0 text-cobalt" />
            )}
            <span className="whitespace-nowrap">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Cerrar notificación"
              className="ml-0.5 inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-sm text-ink-muted transition-colors duration-150 hover:bg-stone-bg hover:text-ink"
            >
              <X className="h-3 w-3" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
