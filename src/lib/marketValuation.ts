import type { DolarSelector, EmpresaMercado, TipoCambioRegistro } from '@/schemas';

export interface ValuacionCalculada {
  marketCapArs: number;
  marketCapUsd: number;
  precioArs: number;
  precioUsd: number;
  tasaAplicadaArsPorUsd: number;
}

/**
 * Convierte de manera determinista el Market Cap y precio por acción a ARS y USD
 * usando el tipo de cambio argentino elegido (CCL, MEP u Oficial) y USD/BRL si cotiza en B3.
 * Módulo puro sin dependencia de Zod para no arrastrar esquemas de validación al navegador.
 */
export function computeValuationArsUsd(
  mercado: EmpresaMercado,
  tiposCambio: TipoCambioRegistro[],
  dolarCasa: DolarSelector
): ValuacionCalculada | null {
  if (
    mercado.tipo_cotizacion === 'no_cotiza' ||
    !mercado.moneda_origen ||
    !mercado.ultimo_precio ||
    !mercado.market_cap_origen
  ) {
    return null;
  }

  const fxArs =
    tiposCambio.find((t) => t.casa === dolarCasa) ??
    tiposCambio.find((t) => t.casa === 'contadoconliqui');
  if (!fxArs || fxArs.venta <= 0) return null;

  const arsPerUsd = fxArs.venta;

  if (mercado.moneda_origen === 'ARS') {
    return {
      marketCapArs: mercado.market_cap_origen,
      marketCapUsd: mercado.market_cap_origen / arsPerUsd,
      precioArs: mercado.ultimo_precio,
      precioUsd: mercado.ultimo_precio / arsPerUsd,
      tasaAplicadaArsPorUsd: arsPerUsd,
    };
  }

  if (mercado.moneda_origen === 'USD') {
    return {
      marketCapUsd: mercado.market_cap_origen,
      marketCapArs: mercado.market_cap_origen * arsPerUsd,
      precioUsd: mercado.ultimo_precio,
      precioArs: mercado.ultimo_precio * arsPerUsd,
      tasaAplicadaArsPorUsd: arsPerUsd,
    };
  }

  // Cotización en BRL (ej. B3 Brasil: UNIP6.SA) -> pasar primero a USD vía BRL=X y luego a ARS
  const fxBrl = tiposCambio.find((t) => t.casa === 'usd_brl');
  if (!fxBrl || fxBrl.venta <= 0) return null;
  const brlPerUsd = fxBrl.venta;
  const marketCapUsd = mercado.market_cap_origen / brlPerUsd;
  const precioUsd = mercado.ultimo_precio / brlPerUsd;

  return {
    marketCapUsd,
    marketCapArs: marketCapUsd * arsPerUsd,
    precioUsd,
    precioArs: precioUsd * arsPerUsd,
    tasaAplicadaArsPorUsd: arsPerUsd,
  };
}

/**
 * Formatea cifras grandes de capitalización bursátil en notación argentina clara (M / mil M / billones).
 */
export function formatMarketCap(valor: number, moneda: 'USD' | 'ARS'): string {
  const prefix = moneda === 'USD' ? 'USD ' : 'ARS ';
  if (valor >= 1_000_000_000_000) {
    return `${prefix}${(valor / 1_000_000_000_000).toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} B`;
  }
  if (valor >= 1_000_000_000) {
    return `${prefix}${(valor / 1_000_000_000).toLocaleString('es-AR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} mil M`;
  }
  return `${prefix}${(valor / 1_000_000).toLocaleString('es-AR', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} M`;
}
