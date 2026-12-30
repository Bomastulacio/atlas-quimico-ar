import { z } from 'zod';

export const CasaCambioSchema = z.enum(['contadoconliqui', 'bolsa', 'oficial', 'usd_brl']);
export type CasaCambio = z.infer<typeof CasaCambioSchema>;
export type DolarSelector = 'contadoconliqui' | 'bolsa' | 'oficial';

export const TipoCambioRegistroSchema = z.object({
  casa: CasaCambioSchema,
  nombre: z.string().min(1),
  moneda_base: z.string().min(3),
  moneda_destino: z.string().min(3),
  compra: z.number().positive().nullable(),
  venta: z.number().positive(),
  fuente: z.string().min(1),
  fuente_url: z.string().url(),
  fecha_actualizacion: z.string().min(10),
});
export type TipoCambioRegistro = z.infer<typeof TipoCambioRegistroSchema>;

export const TipoCotizacionSchema = z.enum(['directa_local', 'matriz_global', 'no_cotiza']);
export type TipoCotizacion = z.infer<typeof TipoCotizacionSchema>;

export const MonedaOrigenSchema = z.enum(['ARS', 'USD', 'BRL']);
export type MonedaOrigen = z.infer<typeof MonedaOrigenSchema>;

export const EmpresaMercadoSchema = z.object({
  empresa_id: z.string().min(2),
  tipo_cotizacion: TipoCotizacionSchema,
  entidad_cotizante: z.string().min(1).nullable(),
  ticker: z.string().min(1).nullable(),
  ticker_feed: z.string().min(1).nullable(),
  bolsa: z.string().min(1).nullable(),
  moneda_origen: MonedaOrigenSchema.nullable(),
  acciones_circulacion: z.number().int().positive().nullable(),
  ultimo_precio: z.number().positive().nullable(),
  cierre_previo: z.number().positive().nullable(),
  variacion_dia_pct: z.number().finite().nullable(),
  market_cap_origen: z.number().positive().nullable(),
  nota_cotizacion: z.string().min(10),
  fuente_acciones: z.string().min(1).nullable(),
  fuente_precio: z.string().min(1).nullable(),
  mercado_actualizado_en: z.string().min(10).nullable(),
});
export type EmpresaMercado = z.infer<typeof EmpresaMercadoSchema>;

export const MercadoSnapshotSchema = z.object({
  generado_en: z.string().min(10),
  fuente_edge_url: z.string().url(),
  tipos_cambio: z.array(TipoCambioRegistroSchema).min(3),
  empresas: z.array(EmpresaMercadoSchema).min(1),
});
export type MercadoSnapshot = z.infer<typeof MercadoSnapshotSchema>;

export {
  computeValuationArsUsd,
  formatMarketCap,
  type ValuacionCalculada,
} from '@/lib/marketValuation';
