import { getPlantLocalActivity } from './plantActivity';

export interface PlantLinkInput {
  planta_id: string;
  producto_id: string;
  empresa_id?: string | null;
  nombre?: string;
  localidad?: string;
}

export type ProductAnchor = 'diagrama' | 'proceso-3d' | 'plantas' | 'datos' | null;

export function buildProductPlantUrl(
  planta: PlantLinkInput,
  options?: {
    procesoId?: string | null;
    anchor?: ProductAnchor;
  }
): string {
  const params = new URLSearchParams();
  params.set('planta', planta.planta_id);

  const preferredProceso =
    options?.procesoId ??
    getPlantLocalActivity({
      planta_id: planta.planta_id,
      nombre: planta.nombre ?? '',
      localidad: planta.localidad ?? '',
      producto_id: planta.producto_id,
    }).preferredProcesoId;

  if (preferredProceso) {
    params.set('ruta', preferredProceso);
  }
  if (planta.empresa_id) {
    params.set('empresa', planta.empresa_id);
  }

  const anchor = options?.anchor ?? null;
  const hash = anchor ? `#${anchor}` : '';
  return `/productos/${planta.producto_id}?${params.toString()}${hash}`;
}

export function buildProductRouteUrl(
  productoId: string,
  options?: {
    procesoId?: string | null;
    plantaId?: string | null;
    empresaId?: string | null;
    anchor?: ProductAnchor;
  }
): string {
  const params = new URLSearchParams();
  if (options?.plantaId) params.set('planta', options.plantaId);
  if (options?.procesoId) params.set('ruta', options.procesoId);
  if (options?.empresaId) params.set('empresa', options.empresaId);

  const qs = params.toString();
  const anchor = options?.anchor ?? null;
  const hash = anchor ? `#${anchor}` : '';
  return `/productos/${productoId}${qs ? `?${qs}` : ''}${hash}`;
}
