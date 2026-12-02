export interface TouchPairMetrics {
  dist: number;
  midX: number;
  midY: number;
}

/**
 * Calcula distancia euclidiana y punto medio entre los dos primeros dedos activos.
 */
export function getTouchPairMetrics(touches: TouchList): TouchPairMetrics | null {
  if (touches.length < 2) return null;
  const a = touches[0];
  const b = touches[1];
  if (!a || !b) return null;
  return {
    dist: Math.max(8, Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY)),
    midX: (a.clientX + b.clientX) * 0.5,
    midY: (a.clientY + b.clientY) * 0.5,
  };
}

/**
 * Reenvía desplazamiento vertical de 1 dedo al scroll de la ventana con inercia suave
 * cuando el lienzo usa `touch-action: none` para garantizar pellizco multitáctil sin pointercancel.
 */
export function createScrollPassthroughController() {
  let active = false;
  let startX = 0;
  let startY = 0;
  let lastY = 0;
  let lastTime = 0;
  let velocityY = 0;
  let committedScroll = false;
  let inertiaRaf = 0;

  const stopInertia = () => {
    if (inertiaRaf !== 0) {
      window.cancelAnimationFrame(inertiaRaf);
      inertiaRaf = 0;
    }
  };

  return {
    onTouchStart(touch: Touch) {
      stopInertia();
      active = true;
      committedScroll = false;
      startX = touch.clientX;
      startY = touch.clientY;
      lastY = touch.clientY;
      lastTime = performance.now();
      velocityY = 0;
    },
    onTouchMove(touch: Touch): boolean {
      if (!active) return false;
      const now = performance.now();
      const dxTotal = touch.clientX - startX;
      const dyTotal = touch.clientY - startY;
      const dyStep = touch.clientY - lastY;
      const dt = Math.max(4, now - lastTime);

      if (!committedScroll && Math.abs(dyTotal) > 7 && Math.abs(dyTotal) > Math.abs(dxTotal) * 0.9) {
        committedScroll = true;
      }

      if (committedScroll) {
        window.scrollBy({ top: -dyStep, left: 0, behavior: 'instant' as ScrollBehavior });
        const instVel = -dyStep / dt;
        velocityY = velocityY * 0.55 + instVel * 0.45;
      }

      lastY = touch.clientY;
      lastTime = now;
      return committedScroll;
    },
    onTouchEnd() {
      const shouldCoast = active && committedScroll && Math.abs(velocityY) > 0.25;
      active = false;
      committedScroll = false;

      if (!shouldCoast) return;
      let v = Math.max(-2.8, Math.min(2.8, velocityY));
      let prevTs = performance.now();
      const step = (ts: number) => {
        const dt = Math.min(32, Math.max(4, ts - prevTs));
        prevTs = ts;
        window.scrollBy({ top: v * dt, left: 0, behavior: 'instant' as ScrollBehavior });
        v *= Math.exp(-dt * 0.0045);
        if (Math.abs(v) > 0.04) {
          inertiaRaf = window.requestAnimationFrame(step);
        } else {
          inertiaRaf = 0;
        }
      };
      inertiaRaf = window.requestAnimationFrame(step);
    },
    cancel() {
      active = false;
      committedScroll = false;
      stopInertia();
    },
  };
}
