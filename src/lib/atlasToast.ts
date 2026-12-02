export type AtlasToastTone = 'success' | 'info';

export interface AtlasToastDetail {
  id: number;
  message: string;
  tone: AtlasToastTone;
}

export const ATLAS_TOAST_EVENT = 'atlas:toast';

let nextToastId = 1;

/**
 * Emite una notificación flotante breve y no bloqueante sin requerir contexto React global.
 */
export function showAtlasToast(message: string, tone: AtlasToastTone = 'success'): void {
  if (typeof window === 'undefined') return;
  const detail: AtlasToastDetail = {
    id: nextToastId++,
    message,
    tone,
  };
  window.dispatchEvent(new CustomEvent<AtlasToastDetail>(ATLAS_TOAST_EVENT, { detail }));
}
