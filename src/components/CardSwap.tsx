import { useEffect, useRef, useState, type ReactNode } from "react";

/* ══ Card swap ════════════════════════════════════════════
   Adapted from Bencho (MIT licensed — bencho.dev/licence,
   https://bencho.dev/blocks/card-swap).
   A stack of cards in depth, each a step further back and up
   to the right, slanted. Press the front card, or drag and fling it,
   and it goes straight to the back while the rest step forward.
   With Auto on it also does that by itself every few seconds,
   pausing while a pointer is on the stack.

   ── A CARD IS ITS SLOT ──────────────────────────────────
   The order is the only state: which card is in front, which is
   behind it. A slot is a fixed transform, so moving a card is
   changing its slot and letting the transition carry it — the card
   sent back takes the back slot's paint order AT ONCE and travels
   there behind the others. That needs the paint order to be the
   z-index and not the depth, so the stage is flat (no preserve-3d)
   and the perspective sits on the stage itself, aimed at the
   block's middle as it was when it sat on .csw. */

const STEP_X = 20;
const STEP_Y = 20;
const STEP_X_MOBILE = 11;
const STEP_Y_MOBILE = 13;
const STEP_Z = 65;
const MAX_VISIBLE = 4;

export interface CardSwapItem {
  id: string;
  content: ReactNode;
  ariaLabel?: string;
}

const slot = (k: number, skewDeg: number, stepX: number, stepY: number) =>
  `translate3d(${k * stepX}px, ${-k * stepY}px, ${-k * STEP_Z}px) skewY(${skewDeg}deg)`;

export function CardSwap({
  items,
  activeId,
  onActiveChange,
  /* off by default: a stack that reshuffles itself on a timer is a
     thing that keeps moving while you are reading the page */
  auto = false,
  /* seconds between swaps, when it is on */
  every = 4,
  /* subtle slant so wide cards with tabular data stay crisp */
  skewDeg = 3,
  className = "",
}: {
  items: CardSwapItem[];
  activeId?: string;
  onActiveChange?: (id: string) => void;
  auto?: boolean;
  every?: number;
  skewDeg?: number;
  className?: string;
}) {
  const [order, setOrder] = useState<string[]>(() => items.map((c) => c.id));
  const [compactStack, setCompactStack] = useState(false);
  const els = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 639px)");
    const sync = () => setCompactStack(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const stepX = compactStack ? STEP_X_MOBILE : STEP_X;
  const stepY = compactStack ? STEP_Y_MOBILE : STEP_Y;
  const effectiveSkew = compactStack ? Math.min(skewDeg, 1.8) : skewDeg;
  const st = useRef({
    hover: false,
    drag: null as null | {
      id: string;
      real: boolean;
      pid: number;
      x: number;
      y: number;
      dx: number;
      dy: number;
      t: number;
    },
  });

  /* keep order in sync if items list changes */
  useEffect(() => {
    const ids = items.map((i) => i.id);
    setOrder((prev) => {
      if (prev.length === ids.length && ids.every((id) => prev.includes(id))) {
        return prev;
      }
      return ids;
    });
  }, [items]);

  /* bring externally selected item (e.g. selector pill) straight to slot 0 */
  useEffect(() => {
    if (!activeId) return;
    setOrder((prev) => {
      const idx = prev.indexOf(activeId);
      if (idx <= 0) return prev;
      return [...prev.slice(idx), ...prev.slice(0, idx)];
    });
  }, [activeId]);

  /* every card goes back to its slot: no drag survives a swap, so a
     card can never be left holding where a hand once put it */
  const settle = () => {
    for (const el of Object.values(els.current)) {
      if (el) {
        el.style.transition = "";
        el.style.transform = "";
      }
    }
  };

  /* send the front card to the back: it takes the back slot now, from
     wherever it is — the front slot, or where a drag left it */
  const swap = () => {
    settle();
    setOrder((o) => {
      if (o.length <= 1) return o;
      const next = [...o.slice(1), o[0]!];
      if (next[0]) onActiveChange?.(next[0]);
      return next;
    });
  };

  const bringToFront = (id: string) => {
    settle();
    setOrder((o) => {
      const idx = o.indexOf(id);
      if (idx <= 0) return o;
      const next = [...o.slice(idx), ...o.slice(0, idx)];
      if (next[0]) onActiveChange?.(next[0]);
      return next;
    });
  };

  /* ── the drag ────────────────────────────────────────────
     Only the card that was grabbed moves, and the window hears the
     gesture, so it cannot be lost off the edge of the block or picked
     up by a card the pointer passes over. A real press takes over from
     a scripted one. Past a little way the card is on a rubber band, so
     a long drag cannot carry it out of the block. */
  const unhook = useRef(() => {});
  useEffect(() => () => unhook.current(), []);

  const grab = (
    e: React.PointerEvent<HTMLDivElement>,
    id: string,
    front: boolean
  ) => {
    /* let inner links/buttons navigate normally without triggering a card swap */
    if ((e.target as HTMLElement | null)?.closest("a, button")) return;
    if (!front) {
      bringToFront(id);
      return;
    }
    const s = st.current;
    if (s.drag && e.nativeEvent.isTrusted && !s.drag.real) {
      unhook.current();
      s.drag = null;
      settle();
    }
    if (s.drag || e.button !== 0) return;
    const el = e.currentTarget;
    s.drag = {
      id,
      real: e.nativeEvent.isTrusted,
      pid: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      dx: 0,
      dy: 0,
      t: performance.now(),
    };
    el.style.transition = "none";
    const rub = (d: number) => 160 * Math.tanh(d / 160);
    const mine = (ev: PointerEvent) =>
      !!s.drag &&
      ev.pointerId === s.drag.pid &&
      ev.isTrusted === s.drag.real;
    const mv = (ev: PointerEvent) => {
      if (!mine(ev) || !s.drag) return;
      const d = s.drag;
      d.dx = ev.clientX - d.x;
      d.dy = ev.clientY - d.y;
      const x = rub(d.dx);
      const y = rub(d.dy);
      el.style.transform = `${slot(0, effectiveSkew, stepX, stepY)} translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(x * 0.05).toFixed(2)}deg)`;
    };
    const up = (ev: PointerEvent) => {
      if (!mine(ev) || !s.drag) return;
      const d = s.drag;
      s.drag = null;
      unhook.current();
      const far = Math.hypot(d.dx, d.dy);
      const quick = far / Math.max(1, performance.now() - d.t) > 0.6;
      /* a press, or a drag far or quick enough: to the back */
      if (
        ev.type !== "pointercancel" &&
        (far < 6 || far > 70 || (quick && far > 24))
      ) {
        swap();
        return;
      }
      /* not far enough: it springs back into the front slot */
      settle();
    };
    window.addEventListener("pointermove", mv);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    unhook.current = () => {
      window.removeEventListener("pointermove", mv);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      unhook.current = () => {};
    };
  };

  /* the timer: one swap every few seconds, unless a hand is on it */
  useEffect(() => {
    if (!auto) return;
    const id = window.setInterval(() => {
      if (!st.current.hover && !st.current.drag && !document.hidden) swap();
    }, Math.max(1.5, every) * 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, every, order]);

  const itemCount = items.length;
  const visibleSlots = Math.min(MAX_VISIBLE, itemCount);
  const stackPadTop = (visibleSlots - 1) * stepY + Math.round(effectiveSkew * 5) + 12;
  const stackPadRight = (visibleSlots - 1) * stepX;

  return (
    <div
      className={`csw ${className}`.trim()}
      onPointerEnter={() => {
        st.current.hover = true;
      }}
      onPointerLeave={() => {
        st.current.hover = false;
      }}
    >
      <div
        className="csw-stage"
        style={{
          paddingTop: stackPadTop,
          paddingRight: stackPadRight,
        }}
      >
        {/* Sizer invisible en flujo normal para reservar la altura exacta de la tarjeta frontal */}
        <div aria-hidden="true" className="csw-sizer pointer-events-none opacity-0">
          {items.find((i) => i.id === order[0])?.content ?? items[0]?.content}
        </div>

        {items.map((c) => {
          const k = order.indexOf(c.id);
          const safeK = k === -1 ? itemCount - 1 : k;
          const front = safeK === 0;
          const clampedK = Math.min(safeK, visibleSlots - 1);
          const isHidden = safeK >= visibleSlots;
          return (
            <div
              key={c.id}
              ref={(el) => {
                els.current[c.id] = el;
              }}
              className="csw-card"
              data-front={front || undefined}
              data-hidden-slot={isHidden || undefined}
              aria-label={c.ariaLabel}
              aria-hidden={isHidden || undefined}
              /* the slot is a variable the stylesheet turns into the
                 transform; the drag writes the transform itself, which
                 wins until it is cleared */
              style={{
                zIndex: itemCount - safeK,
                right: stackPadRight,
                top: stackPadTop,
                opacity: isHidden ? 0 : Math.max(0.72, 1 - safeK * 0.1),
                ["--t" as string]: slot(clampedK, effectiveSkew, stepX, stepY),
              }}
              onPointerDown={(e) => grab(e, c.id, front)}
            >
              <div className="csw-card-inner">{c.content}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
