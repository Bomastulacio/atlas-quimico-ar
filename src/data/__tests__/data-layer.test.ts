import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { COMPANY_LOGOS, getCompanyLogo } from '@/lib/companyLogos';
import { CATEGORY_MEDIA } from '@/lib/categoryMedia';
import { PROVINCE_FLAGS, getProvinceFlag } from '@/lib/provinceFlags';
import { PRODUCT_SPECIMENS, getProductSpecimen } from '@/lib/productSpecimens';
import { getPlantLocalActivity } from '@/lib/plantActivity';
import { buildProductPlantUrl } from '@/lib/productLinks';
import { buildProductPageView } from '@/data/productPageConfig';
import {
  getCadenaValorTransversalData,
  getChainCardSummaries,
  getCoberturaDetallada,
  getComercioExterior,
  getComparadorProductosData,
  getComparadorProvinciasData,
  getDepartamentos,
  getEmpresaMercado,
  getEmpresasConPlantas,
  getFichaEmpresa,
  getFichaProducto,
  getGeoAntartidaIslas,
  getGeoContinental,
  getGeoDepartamentos,
  getGeoManifest,
  getManifest,
  getMapaDepartamentosData,
  getMapaProvinciasData,
  getMercadoSnapshot,
  getPfdPorProceso,
  getPfdProcesos,
  getProceso,
  getProduccion,
  getProductos,
  getProductosPorProvincia,
  getProvincia,
  getProvincias,
  getResumenCobertura,
  getSearchIndex,
  isExampleDataset,
} from '@/data';
import { computeValuationArsUsd, formatMarketCap } from '@/schemas';

describe('Capa única de acceso a datos (src/data)', () => {
  it('declara el origen verificado (supabase) en modo real sin marcadores de ejemplo', () => {
    expect(['sheets_local', 'supabase']).toContain(getManifest().origen);
    expect(isExampleDataset()).toBe(false);
  });

  it('carga las 24 jurisdicciones oficiales Georef (23 provincias + CABA) con cobertura completa 24/24', () => {
    const provincias = getProvincias();
    expect(provincias).toHaveLength(24);
    for (const p of provincias) {
      expect(p.cobertura_datos).toBe('completa');
    }
    expect(getProvincia('94')?.iso_3166_2).toBe('AR-V');
    expect(getProvincia('02')?.iso_3166_2).toBe('AR-C');
  });

  it('resuelve producto dominante y secundarios por provincia', () => {
    const buenosAires = getProductosPorProvincia('06');
    expect(buenosAires.dominante?.producto_id).toBe('urea');
    expect(buenosAires.secundarios.map((p) => p.producto_id)).toContain('petroquimica');
    expect(buenosAires.secundarios.map((p) => p.producto_id)).toContain('galvanizado-caliente');

    const santaFe = getProductosPorProvincia('82');
    expect(santaFe.dominante?.producto_id).toBe('soja');
    expect(santaFe.secundarios.map((p) => p.producto_id)).toContain('biodiesel');
  });

  it('valida las 32 cadenas completas con procesos, pasos y comercio exterior verificados', () => {
    const expectedIds = [
      'aluminio',
      'litio',
      'urea',
      'algodon',
      'soja',
      'petroquimica',
      'biodiesel',
      'metanol',
      'polipropileno',
      'bioetanol-maiz',
      'bioetanol-cana',
      'soda-solvay',
      'cal-industrial',
      'oro-plata',
      'celulosa-kraft',
      'glp-gas-natural',
      'sal-industrial',
      'cemento-clinker',
      'citricos-limoneno',
      'resina-colofonia',
      'tanino-quebracho',
      'aceite-oliva',
      'farmoquimica-ifa',
      'galvanizado-caliente',
      'siderurgia-acero',
      'acido-sulfurico-fosfatados',
      'vidrio-industrial',
      'rendering-sebo-oleoquimica',
      'malteria-cerveceria',
      'lacteos-leche-polvo',
      'azucar-cana-cogeneracion',
      'yerba-mate-te',
      'bebidas-analcoholicas',
      'generacion-termoelectrica',
      'frigorificos-carnes',
      'pinturas-recubrimientos',
      'vitivinicultura-mosto-tartarico',
      'pesca-harina-aceite-omega3',
      'lana-lanolina',
      'ferroaleaciones-carburo-calcio',
      'arroz-cogeneracion',
      'quimica-rio-tercero',
      'jugos-alto-valle-aromas',
      'boratos-acido-borico',
      'mani-aceite-cogeneracion',
      'textil-tintoreria-acabado',
      'ciclo-nuclear-quimico',
    ];
    expect(getProductos()).toHaveLength(47);

    for (const id of expectedIds) {
      const ficha = getFichaProducto(id);
      expect(ficha).toBeDefined();
      expect(ficha?.producto.estado_mvp).toBe('validado');
      expect(ficha?.procesos.length).toBeGreaterThanOrEqual(1);
      expect(ficha?.procesos[0].pasos.length).toBeGreaterThanOrEqual(5);
      expect(ficha?.plantas.length).toBeGreaterThanOrEqual(1);
      expect(ficha?.comercioExterior.length).toBeGreaterThanOrEqual(3);
    }

    expect(getFichaProducto('litio')?.procesos.map((p) => p.proceso.proceso_id)).toEqual([
      'litio-salmuera-carbonatacion',
      'litio-dle-adsorcion',
    ]);
    expect(getFichaProducto('petroquimica')?.procesos.map((p) => p.proceso.proceso_id)).toEqual([
      'petroquimica-steam-cracking-polietileno',
      'petroquimica-cloro-alcali-pvc',
      'petroquimica-reformado-btx-ensenada',
      'petroquimica-estireno-poliestireno-sbr',
      'petroquimica-refinacion-conversion-campana',
      'petroquimica-refinacion-la-plata',
    ]);
    expect(getFichaProducto('glp-gas-natural')?.procesos.map((p) => p.proceso.proceso_id)).toEqual([
      'glp-fraccionamiento-austral',
      'glp-acondicionamiento-vaca-muerta',
      'glp-tratamiento-crudo-vaca-muerta',
    ]);
    expect(getFichaProducto('cemento-clinker')?.procesos.map((p) => p.proceso.proceso_id)).toEqual([
      'cemento-horno-seco-san-luis',
      'cemento-molienda-escoria-ramallo',
    ]);

    expect(getProceso('aluminio-hall-heroult')?.pasos).toHaveLength(6);
    expect(getProduccion('aluminio')).toHaveLength(5);
    expect(getComercioExterior('aluminio')).toHaveLength(10);
  });

  it('mantiene transparencia explícita sin_datos donde no existe dato público auditado', () => {
    const petro = getFichaProducto('petroquimica');
    expect(petro?.produccion[0].medicion.estado).toBe('sin_datos');
    expect(petro?.produccion[0].medicion.valor).toBeNull();

    const algodon = getFichaProducto('algodon');
    expect(algodon?.plantas[0].capacidad.estado).toBe('sin_datos');

    const ureaComex24 = getComercioExterior('urea').find(
      (c) => c.registro_id === 'comex-urea-310210-2024-usd'
    );
    expect(ureaComex24?.exportacion.estado).toBe('sin_datos');
    expect(ureaComex24?.exportacion.valor).toBeNull();
  });

  it('calcula el resumen de cobertura provincial y departamental', () => {
    const resumen = getResumenCobertura();
    expect(resumen.totalProvincias).toBe(24);
    expect(resumen.porNivel.completa).toBe(24);
    expect(resumen.porNivel.sin_datos).toBe(0);
    expect(resumen.departamentosConDatos).toBe(106);
    expect(getDepartamentos()).toHaveLength(106);
  });

  it('alinea 1:1 los 24 códigos Georef del GeoJSON IGN con las provincias y las 100 plantas', () => {
    const continental = getGeoContinental();
    const antartida = getGeoAntartidaIslas();
    const manifestGeo = getGeoManifest();
    const mapaData = getMapaProvinciasData();

    expect(continental.features).toHaveLength(24);
    expect(antartida.features).toHaveLength(1);
    expect(antartida.features[0].properties.id).toBe('94');
    expect(manifestGeo.hash_raw).toMatch(/^sha256:[a-f0-9]{64}$/);

    const geoIds = new Set(continental.features.map((f) => f.properties.id));
    for (const item of mapaData) {
      expect(geoIds.has(item.provincia.provincia_id)).toBe(true);
    }

    const totalPlantas = mapaData.reduce((acc, p) => acc + p.plantas.length, 0);
    expect(totalPlantas).toBe(189);
  });

  it('alinea 1:1 los 106 departamentos confiables con el GeoJSON oficial IGN y el índice de búsqueda', () => {
    const deptGeo = getGeoDepartamentos();
    const deptData = getMapaDepartamentosData();
    const manifestGeo = getGeoManifest();

    expect(deptGeo.features).toHaveLength(106);
    expect(deptData).toHaveLength(106);
    expect(manifestGeo.departamentos_oficial?.hash_raw).toMatch(/^sha256:[a-f0-9]{64}$/);

    const geoDeptIds = new Set(deptGeo.features.map((f) => f.properties.id));
    for (const item of deptData) {
      expect(item.departamento.tiene_datos_confiables).toBe(true);
      expect(geoDeptIds.has(item.departamento.departamento_id)).toBe(true);
      expect(item.productos.length).toBeGreaterThanOrEqual(1);
    }

    const searchDeptItems = getSearchIndex().filter((i) => i.kind === 'departamento');
    expect(searchDeptItems).toHaveLength(106);
  });

  it('expone el directorio verificable de empresas con plantas, productos y trazabilidad (Etapa 8)', () => {
    const empresas = getEmpresasConPlantas();
    expect(empresas).toHaveLength(171);
    const operadorasConPlanta = empresas.filter((item) => item.plantas.length > 0);
    expect(operadorasConPlanta).toHaveLength(152);
    for (const item of empresas) {
      if (item.plantas.length > 0) {
        expect(item.productos.length).toBeGreaterThanOrEqual(1);
        expect(item.provincias.length).toBeGreaterThanOrEqual(1);
      }
      expect(item.empresa.procedencia.hash).toMatch(/^sha256:[a-f0-9]{64}$/);
      expect(item.empresa.procedencia.cita_ubicacion.length).toBeGreaterThan(5);
    }

    const searchEmpItems = getSearchIndex().filter((i) => i.kind === 'empresa');
    expect(searchEmpItems).toHaveLength(171);
  });

  it('consolida el indicador de cobertura territorial por región y las 24 jurisdicciones (Etapa 8)', () => {
    const cov = getCoberturaDetallada();
    expect(cov.provincias).toHaveLength(24);
    expect(cov.totales.provinciasConDatos).toBe(24);
    expect(cov.totales.provinciasSinDatos).toBe(0);
    expect(cov.totales.empresasVerificadas).toBe(171);
    expect(cov.totales.plantasGeorreferenciadas).toBe(189);
    expect(cov.totales.plantasSinCapacidadPublica).toBeGreaterThanOrEqual(1);

    const sumaRegiones = cov.porRegion.reduce((acc, r) => acc + r.total, 0);
    expect(sumaRegiones).toBe(24);
    const sumaConDatos = cov.porRegion.reduce((acc, r) => acc + r.conDatos, 0);
    expect(sumaConDatos).toBe(24);
  });

  it('valida el snapshot bursátil y las conversiones ARS/USD por tipo de dólar (CCL, MEP, Oficial)', () => {
    const snap = getMercadoSnapshot();
    expect(snap.empresas).toHaveLength(16);
    expect(snap.tipos_cambio.map((t) => t.casa)).toEqual(
      expect.arrayContaining(['contadoconliqui', 'bolsa', 'oficial', 'usd_brl'])
    );

    const aluar = getEmpresaMercado('aluar-saic')!;
    expect(aluar.tipo_cotizacion).toBe('directa_local');
    expect(aluar.ticker).toBe('ALUA');
    const valCcl = computeValuationArsUsd(aluar, snap.tipos_cambio, 'contadoconliqui')!;
    const valOficial = computeValuationArsUsd(aluar, snap.tipos_cambio, 'oficial')!;
    expect(valCcl.marketCapArs).toBeCloseTo(aluar.market_cap_origen!, 0);
    expect(valCcl.marketCapUsd).toBeGreaterThan(100_000_000);
    expect(valOficial.marketCapUsd).not.toEqual(valCcl.marketCapUsd);
    expect(formatMarketCap(valCcl.marketCapUsd, 'USD')).toMatch(/^USD /);
    expect(formatMarketCap(valCcl.marketCapArs, 'ARS')).toMatch(/^ARS /);

    // Matriz global en BRL (Unipar) debe convertir vía BRL=X a USD y luego a ARS
    const unipar = getEmpresaMercado('unipar-indupa')!;
    expect(unipar.tipo_cotizacion).toBe('matriz_global');
    const valUnipar = computeValuationArsUsd(unipar, snap.tipos_cambio, 'contadoconliqui')!;
    expect(valUnipar.marketCapUsd).toBeGreaterThan(100_000_000);
    expect(valUnipar.marketCapArs).toBeGreaterThan(valUnipar.marketCapUsd);

    // Empresa cerrada no inventa valuación
    const profertil = getEmpresaMercado('profertil-sa')!;
    expect(profertil.tipo_cotizacion).toBe('no_cotiza');
    expect(computeValuationArsUsd(profertil, snap.tipos_cambio, 'contadoconliqui')).toBeNull();
  });

  it('construye los datos del comparador de productos, provincias y cadena de valor transversal (Etapa 9)', () => {
    const prodComp = getComparadorProductosData();
    expect(prodComp).toHaveLength(47);
    const al = prodComp.find((p) => p.producto.producto_id === 'aluminio')!;
    expect(al.proceso?.energia_especifica.estado).toBe('dato');
    expect(al.ultimoComexUsd?.saldo_comercial.estado).toBe('dato');
    expect(al.empresas.some((e) => e.mercado?.ticker === 'ALUA')).toBe(true);

    // Petroquímica mantiene producción sin_datos explícitamente
    const petro = prodComp.find((p) => p.producto.producto_id === 'petroquimica')!;
    expect(petro.ultimoProduccion?.medicion.estado).toBe('sin_datos');

    const provComp = getComparadorProvinciasData();
    expect(provComp).toHaveLength(24);
    // Todas las 24 jurisdicciones cuentan con cobertura completa verificada
    expect(provComp.every((p) => p.provincia.cobertura_datos === 'completa')).toBe(true);

    const cadena = getCadenaValorTransversalData();
    expect(cadena.troncos).toHaveLength(6);
    const agroTronco = cadena.troncos.find((t) => t.troncoId === 'agroalimentario-sucroalcoholero')!;
    expect(agroTronco.productoIds).toContain('vitivinicultura-mosto-tartarico');
    expect(agroTronco.productoIds).toContain('azucar-cana-cogeneracion');
    expect(agroTronco.productoIds).toContain('bioetanol-cana');
    expect(agroTronco.productoIds).toContain('lacteos-leche-polvo');
    expect(agroTronco.productoIds).toContain('jugos-alto-valle-aromas');
    expect(agroTronco.productoIds).toContain('mani-aceite-cogeneracion');
    const neaTronco = cadena.troncos.find((t) => t.troncoId === 'celulosa-nea')!;
    expect(neaTronco.productoIds).toContain('yerba-mate-te');
    const upRiver = cadena.troncos.find((t) => t.troncoId === 'oleaginoso-up-river')!;
    expect(upRiver.productoIds).toEqual(['frigorificos-carnes', 'soja', 'rendering-sebo-oleoquimica', 'biodiesel']);
    expect(
      upRiver.vinculos.some(
        (v) =>
          v.tipo === 'encadenamiento_aguas_abajo' &&
          v.desdeProductoId === 'frigorificos-carnes' &&
          v.haciaProductoId === 'rendering-sebo-oleoquimica'
      )
    ).toBe(true);
    expect(
      upRiver.vinculos.some(
        (v) =>
          v.tipo === 'encadenamiento_aguas_abajo' &&
          v.desdeProductoId === 'soja' &&
          v.haciaProductoId === 'biodiesel'
      )
    ).toBe(true);
    expect(
      upRiver.vinculos.some(
        (v) =>
          v.tipo === 'encadenamiento_aguas_abajo' &&
          v.desdeProductoId === 'rendering-sebo-oleoquimica' &&
          v.haciaProductoId === 'biodiesel'
      )
    ).toBe(true);
  });

  it('valida los 68 PFDs ISO 10628 completos y rutas territoriales diferenciadas por provincia/depto', () => {
    const pfds = getPfdProcesos();
    expect(pfds).toHaveLength(68);

    for (const pfd of pfds) {
      expect(pfd.equipos.length).toBeGreaterThanOrEqual(7);
      expect(pfd.corrientes.length).toBeGreaterThanOrEqual(9);
      expect(pfd.limites_bateria.some((l) => l.lado === 'entrada')).toBe(true);
      expect(pfd.limites_bateria.some((l) => l.lado === 'salida')).toBe(true);

      // Integridad topológica ISO 10628: ningún equipo huérfano ni sin entrada/salida
      const inDeg = new Map(pfd.equipos.map((e) => [e.tag, 0]));
      const outDeg = new Map(pfd.equipos.map((e) => [e.tag, 0]));
      for (const cor of pfd.corrientes) {
        if (cor.origen_tag) outDeg.set(cor.origen_tag, (outDeg.get(cor.origen_tag) ?? 0) + 1);
        if (cor.destino_tag) inDeg.set(cor.destino_tag, (inDeg.get(cor.destino_tag) ?? 0) + 1);
      }
      for (const eq of pfd.equipos) {
        expect(inDeg.get(eq.tag), `${pfd.proceso_id}:${eq.tag} sin entrada`).toBeGreaterThanOrEqual(1);
        expect(outDeg.get(eq.tag), `${pfd.proceso_id}:${eq.tag} sin salida`).toBeGreaterThanOrEqual(1);
      }
    }

    const provincias = getMapaProvinciasData();
    const jujuy = provincias.find((p) => p.provincia.provincia_id === '38')!;
    const catamarca = provincias.find((p) => p.provincia.provincia_id === '10')!;
    const buenosAires = provincias.find((p) => p.provincia.provincia_id === '06')!;
    expect(jujuy.rutasPorProducto.litio.map((r) => r.procesoId)).toEqual(['litio-salmuera-carbonatacion']);
    expect(catamarca.rutasPorProducto.litio.map((r) => r.procesoId)).toEqual(['litio-dle-adsorcion']);
    expect(buenosAires.rutasPorProducto.petroquimica.map((r) => r.procesoId)).toEqual(
      expect.arrayContaining([
        'petroquimica-steam-cracking-polietileno',
        'petroquimica-cloro-alcali-pvc',
        'petroquimica-reformado-btx-ensenada',
      ])
    );

    const deptos = getMapaDepartamentosData();
    const susques = deptos.find((d) => d.departamento.departamento_id === '38084')!;
    const antofagasta = deptos.find((d) => d.departamento.departamento_id === '10028')!;
    const ensenada = deptos.find((d) => d.departamento.departamento_id === '06245')!;
    const bahiaBlanca = deptos.find((d) => d.departamento.departamento_id === '06056')!;
    expect(susques.rutasPorProducto.litio[0].procesoId).toBe('litio-salmuera-carbonatacion');
    expect(antofagasta.rutasPorProducto.litio[0].procesoId).toBe('litio-dle-adsorcion');
    // Independencia territorial por localidad vía unidades_planta (Ensenada BTX + Refinería La Plata ≠ Bahía Blanca PE/PVC)
    expect(ensenada.rutasPorProducto.petroquimica.map((r) => r.procesoId)).toEqual([
      'petroquimica-reformado-btx-ensenada',
      'petroquimica-refinacion-la-plata',
    ]);
    expect(bahiaBlanca.rutasPorProducto.petroquimica.map((r) => r.procesoId)).toEqual([
      'petroquimica-steam-cracking-polietileno',
      'petroquimica-cloro-alcali-pvc',
    ]);

    // Independencia territorial por localidad para las 4 rutas nuevas (Añelo ≠ Río Grande, Ramallo ≠ Olavarría, PGSM/Zárate)
    const anelo = deptos.find((d) => d.departamento.departamento_id === '58014')!;
    const rioGrande = deptos.find((d) => d.departamento.departamento_id === '94008')!;
    const ramallo = deptos.find((d) => d.departamento.departamento_id === '06665')!;
    const zarate = deptos.find((d) => d.departamento.departamento_id === '06882')!;
    const sanLorenzo = deptos.find((d) => d.departamento.departamento_id === '82119')!;
    expect(anelo.rutasPorProducto['glp-gas-natural'].map((r) => r.procesoId)).toEqual([
      'glp-acondicionamiento-vaca-muerta',
      'glp-tratamiento-crudo-vaca-muerta',
    ]);
    expect(anelo.rutasPorProducto['glp-gas-natural'].map((r) => r.procesoId)).not.toContain(
      'glp-fraccionamiento-austral'
    );
    expect(rioGrande.rutasPorProducto['glp-gas-natural'].map((r) => r.procesoId)).toEqual([
      'glp-fraccionamiento-austral',
    ]);
    expect(ramallo.rutasPorProducto['cemento-clinker'].map((r) => r.procesoId)).toEqual([
      'cemento-molienda-escoria-ramallo',
    ]);
    expect(zarate.rutasPorProducto.petroquimica.map((r) => r.procesoId)).toEqual([
      'petroquimica-estireno-poliestireno-sbr',
    ]);
    expect(sanLorenzo.rutasPorProducto.petroquimica.map((r) => r.procesoId)).toEqual([
      'petroquimica-estireno-poliestireno-sbr',
      'petroquimica-reformado-btx-ensenada',
    ]);
    const campana = deptos.find((d) => d.departamento.departamento_id === '06126')!;
    expect(campana.rutasPorProducto.petroquimica.map((r) => r.procesoId)).toEqual([
      'petroquimica-refinacion-conversion-campana',
    ]);

    const pfdPetro = getPfdPorProceso('petroquimica-steam-cracking-polietileno')!;
    expect(pfdPetro.corrientes.some((c) => c.tipo === 'reciclo')).toBe(true);
    expect(pfdPetro.corrientes.some((c) => c.flujo_especifico.estado === 'sin_datos')).toBe(true);

    const pfdUrea = getPfdPorProceso('urea-haber-bosch-sintesis')!;
    const nh3Stream = pfdUrea.corrientes.find((c) => c.numero === 9)!;
    expect(nh3Stream.flujo_especifico.estado).toBe('dato');
    expect(nh3Stream.flujo_especifico.valor).toBeCloseTo(0.578, 3);

    const procUrea = getProceso('urea-haber-bosch-sintesis')!;
    expect(procUrea.pfd?.proceso_id).toBe('urea-haber-bosch-sintesis');
    expect(Object.keys(procUrea.pfdFuentes)).toEqual(
      expect.arrayContaining(['eu-bref-lvic-aaf-2007', 'epa-ap42-ch8-inorganic', 'profertil-eecc-2025'])
    );
  });

  it('resuelve la ficha nacional multiprovincial de YPF S.A. con CUIT y unidades_planta (Etapa 11)', () => {
    const ypf = getFichaEmpresa('ypf-sa')!;
    expect(ypf).toBeDefined();
    expect(ypf.empresa.cuit).toBe('30-54668997-9');
    expect(ypf.provincias.map((p) => p.provincia_id).sort()).toEqual(['06', '50', '58']);
    expect(ypf.plantas).toHaveLength(5);
    expect(ypf.unidadesCount).toBe(11);
    expect(ypf.complejosPorProvincia).toHaveLength(3);
    expect(ypf.mercado?.ticker).toBe('YPF');
    expect(ypf.fuentesCitadas.some((f) => f.fuente_id === 'ypf-sec-20f-2025')).toBe(true);
  });

  it('valida 168 CUITs verificados con módulo 11, trazabilidad BCRA y 3 sin_datos legales', () => {
    const empresas = getEmpresasConPlantas().map((e) => e.empresa);
    const conCuit = empresas.filter((e) => e.cuit !== null);
    const sinCuit = empresas.filter((e) => e.cuit === null).map((e) => e.empresa_id).sort();

    expect(conCuit).toHaveLength(168);
    expect(sinCuit).toEqual([
      'grupo-san-francisco-sa',
      'polo-citricola-concordia',
      'rio-tinto-litio-ar',
    ]);

    const weights = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
    for (const emp of conCuit) {
      expect(emp.cuit).toMatch(/^\d{2}-\d{8}-\d$/);
      const digits = emp.cuit!.replaceAll('-', '').split('').map(Number);
      const sum = weights.reduce((acc, w, idx) => acc + digits[idx] * w, 0);
      const rem = 11 - (sum % 11);
      const checkDigit = rem === 11 ? 0 : rem === 10 ? 9 : rem;
      expect(digits[10]).toBe(checkDigit);
    }

    const druetta = getFichaEmpresa('druetta-hnos-sa')!;
    expect(druetta.empresa.cuit).toBe('30-65543889-7');
    expect(druetta.fuentesCitadas.some((f) => f.fuente_id === 'bcra-cuit-druetta-hnos-sa')).toBe(true);

    expect(getFichaEmpresa('molinos-agro-sa')?.empresa.cuit).toBe('30-71511877-3');
    expect(getFichaEmpresa('dow-pbbpolisur')?.empresa.cuit).toBe('30-56025419-5');
  });

  it('resuelve estructura societaria multi-CUIT y red B2B pública verificable (Etapa 12)', () => {
    const rioTinto = getFichaEmpresa('rio-tinto-litio-ar')!;
    expect(rioTinto.empresa.rol_societario).toBe('holding');
    expect(rioTinto.sociedadesVinculadas.map((s) => s.empresa_id).sort()).toEqual([
      'minera-del-altiplano-sa',
      'rincon-mining-rigi',
      'sales-de-jujuy-sa',
    ]);

    const aluar = getFichaEmpresa('aluar-saic')!;
    expect(aluar.sociedadesVinculadas.map((s) => s.empresa_id).sort()).toEqual([
      'hidroelectrica-futaleufu-sa',
      'infa-sau',
    ]);
    const b2bFutaleufu = aluar.vinculosComoCliente.find(
      (v) => v.vinculo_id === 'b2b-futaleufu-aluar-energia'
    );
    expect(b2bFutaleufu?.volumen.estado).toBe('dato');
    expect(b2bFutaleufu?.volumen.valor).toBe(2716304);
    expect(b2bFutaleufu?.volumen.unidad).toBe('MWh/año');

    const ypf = getFichaEmpresa('ypf-sa')!;
    expect(ypf.sociedadesVinculadas.map((s) => s.empresa_id).sort()).toEqual([
      'compania-mega-sa',
      'oldelval-sa',
      'opessa-ypf',
      'otasa-sa',
      'termap-sa',
      'ypf-energia-electrica-sa',
    ]);
    expect(ypf.vinculosComoProveedor.some((v) => v.cliente_empresa_id === 'profertil-sa')).toBe(true);
    expect(
      ypf.vinculosComoCliente.map((v) => v.proveedor_empresa_id)
    ).toEqual(expect.arrayContaining(['oldelval-sa', 'termap-sa', 'opessa-ypf']));

    const profertil = getFichaEmpresa('profertil-sa')!;
    expect(
      profertil.vinculosComoCliente.map((v) => v.proveedor_empresa_id)
    ).toEqual(expect.arrayContaining(['ypf-sa', 'ypf-energia-electrica-sa']));

    const dow = getFichaEmpresa('dow-pbbpolisur')!;
    expect(
      dow.vinculosComoCliente.some(
        (v) => v.vinculo_id === 'b2b-mega-dow-etano' && v.proveedor_empresa_id === 'compania-mega-sa'
      )
    ).toBe(true);
  });

  it('consolida holdings, sedes multiprovinciales y logística ferroviaria multi-CUIT (Etapa 13)', () => {
    const minera = getFichaEmpresa('minera-del-altiplano-sa')!;
    const sales = getFichaEmpresa('sales-de-jujuy-sa')!;
    const rincon = getFichaEmpresa('rincon-mining-rigi')!;
    expect(minera.plantas.map((p) => p.planta_id)).toEqual(['fenix-hombre-muerto']);
    expect(sales.plantas.map((p) => p.planta_id)).toEqual(['olaroz-sales-de-jujuy']);
    expect(rincon.plantas.map((p) => p.planta_id)).toEqual(['rincon-salta']);

    const rioHolding = getFichaEmpresa('rio-tinto-litio-ar')!;
    expect(rioHolding.plantas).toHaveLength(3);
    expect(rioHolding.provincias.map((p) => p.provincia_id).sort()).toEqual(['10', '38', '66']);

    expect(getFichaEmpresa('ldc-argentina-sa')!.provincias.map((p) => p.provincia_id).sort()).toEqual(['82', '86']);
    expect(getFichaEmpresa('petrocuyo-saic')!.provincias.map((p) => p.provincia_id).sort()).toEqual(['06', '50']);
    expect(getFichaEmpresa('unitan-saica')!.provincias.map((p) => p.provincia_id).sort()).toEqual(['22', '34']);

    const pampa = getFichaEmpresa('pampa-energia-sa')!;
    expect(pampa.empresa.cuit).toBe('30-52655265-9');
    expect(pampa.provincias.map((p) => p.provincia_id).sort()).toEqual(['06', '82']);
    expect(pampa.plantas).toHaveLength(2);
    expect(pampa.unidadesCount).toBe(7);
    expect(pampa.mercado?.ticker).toBe('PAMP');
    expect(pampa.sociedadesVinculadas.map((s) => s.empresa_id).sort()).toEqual(['tgs-sa', 'transener-sa']);

    const loma = getFichaEmpresa('loma-negra-ciasa')!;
    expect(loma.empresa.cuit).toBe('30-50053085-1');
    expect(loma.provincias.map((p) => p.provincia_id).sort()).toEqual(['06', '10', '58']);
    expect(loma.plantas).toHaveLength(4);
    expect(loma.mercado?.ticker).toBe('LOMA');
    expect(loma.sociedadesVinculadas.map((s) => s.empresa_id)).toEqual(['ferrosur-roca-sa']);
    expect(
      loma.vinculosComoCliente.some(
        (v) => v.vinculo_id === 'b2b-ferrosur-lomanegra-ferrocarril' && v.volumen.valor === 3100
      )
    ).toBe(true);
  });

  it('valida los 161 logos PNG originales (y fallback sin marca en empresas sin sitio propio) y departamentos multi-planta (Etapa 14)', () => {
    const empresas = getEmpresasConPlantas().map((e) => e.empresa);
    expect(empresas).toHaveLength(171);
    const empresasSinSitioPropio = new Set([
      'marfra-sa',
      'evasio-marmetto-sa',
      'harinas-patagonicas-srl',
      'pelama-chubut-sa',
      'unilan-trelew-sa',
      'electrometalurgica-andina-saic',
      'copra-sa',
      'agrofortuc-srl',
      'procesadora-boratos-argentinos-sa',
      'olega-sa',
    ]);
    for (const emp of empresas) {
      const logo = getCompanyLogo(emp.empresa_id);
      if (empresasSinSitioPropio.has(emp.empresa_id)) {
        expect(logo).toBeNull();
        continue;
      }
      expect(logo, `Falta logo PNG para ${emp.empresa_id}`).not.toBeNull();
      const pngPath = path.resolve(process.cwd(), 'public', logo!.src.replace(/^\//, ''));
      expect(fs.existsSync(pngPath), `No existe archivo PNG en disco: ${pngPath}`).toBe(true);
    }
    expect(Object.keys(COMPANY_LOGOS)).toHaveLength(161);

    const depts = getMapaDepartamentosData();
    const multiPlant = depts.filter((d) => d.plantas.length >= 2).map((d) => d.departamento.departamento_id).sort();
    expect(multiPlant).toEqual([
      '02028',
      '06056',
      '06245',
      '06270',
      '06364',
      '06665',
      '06882',
      '10049',
      '14042',
      '14056',
      '14161',
      '18105',
      '18168',
      '22077',
      '26007',
      '26077',
      '30015',
      '30021',
      '30098',
      '34014',
      '38084',
      '42105',
      '46014',
      '46042',
      '50063',
      '50070',
      '58014',
      '58035',
      '62042',
      '66105',
      '66147',
      '70042',
      '82021',
      '82063',
      '82084',
      '82119',
      '90014',
      '94008',
    ]);
  });

  it('verifica empresas relacionadas y red B2B del Polo Petroquímico (TGS, Central Puerto, Solalban, Transener)', () => {
    const cepu = getFichaEmpresa('central-puerto-sa')!;
    expect(cepu.empresa.cuit).toBe('33-65030549-9');
    expect(cepu.mercado?.ticker).toBe('CEPU');
    expect(cepu.vinculosComoProveedor.map((v) => v.vinculo_id)).toEqual(
      expect.arrayContaining(['b2b-cepu-ypf-vapor-cilc', 'b2b-cepu-dow-eolica'])
    );

    const solalban = getFichaEmpresa('solalban-energia-sa')!;
    expect(solalban.empresa.cuit).toBe('30-71050505-1');
    expect(solalban.empresa.empresa_matriz_id).toBe('unipar-indupa');
    expect(solalban.empresa.participacion_matriz_pct).toBe(58);
    expect(solalban.vinculosComoProveedor.some((v) => v.vinculo_id === 'b2b-solalban-unipar-energia')).toBe(
      true
    );

    const tgs = getFichaEmpresa('tgs-sa')!;
    expect(tgs.plantas.map((p) => p.planta_id)).toContain('tgs-complejo-cerri');
    expect(tgs.plantas.map((p) => p.departamento_id).sort()).toEqual(['06056', '58014']);
    expect(tgs.mercado?.ticker).toBe('TGSU2');
    const b2bEtano = tgs.vinculosComoProveedor.find((v) => v.vinculo_id === 'b2b-tgs-dow-etano');
    expect(b2bEtano?.volumen.estado).toBe('dato');
    expect(b2bEtano?.volumen.valor).toBe(334596);

    const pampa = getFichaEmpresa('pampa-energia-sa')!;
    expect(
      pampa.vinculosComoCliente.some((v) => v.vinculo_id === 'b2b-transener-pampa-transmision')
    ).toBe(true);
  });

  it('verifica empresas, plantas midstream y red B2B de Vaca Muerta (VMOS, Vista, Tecpetrol, PAE, Pluspetrol, OTASA)', () => {
    const vmos = getFichaEmpresa('vmos-sa')!;
    expect(vmos.empresa.cuit).toBe('30-71871335-4');
    expect(vmos.empresa.rol_societario).toBe('vpu_rigi');
    expect(vmos.vinculosComoProveedor.map((v) => v.cliente_empresa_id).sort()).toEqual([
      'chevron-argentina-srl',
      'gyp-neuquen-sa',
      'pampa-energia-sa',
      'pan-american-energy',
      'pluspetrol-sa',
      'shell-argentina-sa',
      'tecpetrol-sa',
      'vista-energy-ar',
      'ypf-sa',
    ]);

    const vista = getFichaEmpresa('vista-energy-ar')!;
    expect(vista.empresa.cuit).toBe('33-51595089-9');
    expect(vista.mercado?.ticker).toBe('VIST');
    expect(vista.vinculosComoCliente.find((v) => v.vinculo_id === 'b2b-oldelval-vista-oleoducto')?.volumen.valor).toBe(111000);
    expect(vista.vinculosComoCliente.find((v) => v.vinculo_id === 'b2b-vmos-vista-oleoducto')?.volumen.valor).toBe(50000);
    expect(vista.vinculosComoCliente.find((v) => v.vinculo_id === 'b2b-otasa-vista-oleoducto')?.volumen.valor).toBe(33000);

    expect(getFichaEmpresa('tecpetrol-sa')?.empresa.cuit).toBe('30-59266547-2');
    expect(getFichaEmpresa('pan-american-energy')?.empresa.cuit).toBe('30-69554247-6');
    expect(getFichaEmpresa('pluspetrol-sa')?.empresa.cuit).toBe('30-67822401-0');

    const otasa = getFichaEmpresa('otasa-sa')!;
    expect(otasa.empresa.cuit).toBe('30-65839870-5');
    expect(otasa.empresa.empresa_matriz_id).toBe('ypf-sa');
    expect(otasa.empresa.participacion_matriz_pct).toBe(36);

    const tgs = getFichaEmpresa('tgs-sa')!;
    const tratayen = tgs.plantas.find((p) => p.planta_id === 'tgs-tratayen-anelo')!;
    expect(tratayen.departamento_id).toBe('58014');
    expect(tratayen.capacidad.estado).toBe('dato');
    expect(tratayen.capacidad.valor).toBe(28);

    const mega = getFichaEmpresa('compania-mega-sa')!;
    const loma = mega.plantas.find((p) => p.planta_id === 'mega-loma-la-lata')!;
    expect(loma.departamento_id).toBe('58035');
    expect(loma.capacidad.estado).toBe('sin_datos');

    const shell = getFichaEmpresa('shell-argentina-sa')!;
    expect(shell.empresa.cuit).toBe('30-69557093-3');
    expect(shell.plantas.map((p) => p.planta_id)).toEqual(['shell-sierras-blancas-anelo']);

    const chevron = getFichaEmpresa('chevron-argentina-srl')!;
    expect(chevron.empresa.cuit).toBe('30-52347924-1');
    expect(chevron.vinculosComoCliente.map((v) => v.vinculo_id)).toEqual(
      expect.arrayContaining(['b2b-vmos-chevron-oleoducto', 'b2b-oldelval-chevron-oleoducto'])
    );

    const gyp = getFichaEmpresa('gyp-neuquen-sa')!;
    expect(gyp.empresa.cuit).toBe('30-71082077-1');
    expect(gyp.empresa.tipo_capital).toBe('estatal');
    expect(gyp.vinculosComoCliente.map((v) => v.vinculo_id)).toContain('b2b-vmos-gyp-oleoducto');

    const anelo = getMapaDepartamentosData().find((d) => d.departamento.departamento_id === '58014')!;
    expect(anelo.plantas.map((p) => p.planta_id).sort()).toEqual([
      'pluspetrol-la-calera-anelo',
      'shell-sierras-blancas-anelo',
      'tecpetrol-fortin-de-piedra-anelo',
      'tgs-tratayen-anelo',
      'vista-bajada-del-palo-oeste-anelo',
      'ypf-loma-campana-anelo',
    ]);
  });

  it('verifica Refinería Campana (AXION energy / PAE), Air Liquide Argentina y sus 6 vínculos B2B', () => {
    const pae = getFichaEmpresa('pan-american-energy')!;
    expect(pae.empresa.cuit).toBe('30-69554247-6');
    expect(pae.plantas.map((p) => p.planta_id)).toEqual(['pae-axion-refineria-campana']);
    expect(pae.unidadesCount).toBe(5);
    expect(pae.vinculosComoCliente.map((v) => v.proveedor_empresa_id).sort()).toEqual([
      'air-liquide-argentina-sa',
      'central-puerto-sa',
      'oldelval-sa',
      'termap-sa',
      'vmos-sa',
      'ypf-sa',
    ]);
    const cepuRenov = pae.vinculosComoCliente.find((v) => v.vinculo_id === 'b2b-cepu-pae-renovable-campana')!;
    expect(cepuRenov.volumen.estado).toBe('dato');
    expect(cepuRenov.volumen.valor).toBe(60000);

    const airLiquide = getFichaEmpresa('air-liquide-argentina-sa')!;
    expect(airLiquide.empresa.cuit).toBe('30-50085213-1');
    expect(airLiquide.vinculosComoProveedor.map((v) => v.vinculo_id)).toContain('b2b-airliquide-pae-hidrogeno-campana');
  });

  it('valida las 6 fotografias industriales editoriales (WebP + JPG) por rubro (Etapa 16)', () => {
    const categorias = ['metalurgia', 'mineria_quimica', 'fertilizantes', 'agroindustria', 'petroquimica', 'bioenergia'] as const;
    for (const cat of categorias) {
      const media = CATEGORY_MEDIA[cat];
      expect(media).toBeDefined();
      const webpPath = path.resolve(process.cwd(), 'public', media.webp.replace(/^\//, ''));
      const jpgPath = path.resolve(process.cwd(), 'public', media.jpg.replace(/^\//, ''));
      expect(fs.existsSync(webpPath), `Falta WebP ${webpPath}`).toBe(true);
      expect(fs.existsSync(jpgPath), `Falta JPG ${jpgPath}`).toBe(true);
    }
  });

  it('valida las 24 banderas provinciales oficiales en PNG (96x64) con trazabilidad', () => {
    const provincias = getProvincias();
    expect(Object.keys(PROVINCE_FLAGS)).toHaveLength(24);
    for (const prov of provincias) {
      const flag = getProvinceFlag(prov.provincia_id);
      expect(flag, `Falta bandera para ${prov.provincia_id} (${prov.nombre})`).not.toBeNull();
      expect(flag!.width).toBe(96);
      expect(flag!.height).toBe(64);
      expect(flag!.sha256).toMatch(/^sha256:[a-f0-9]{64}$/);
      const pngPath = path.resolve(process.cwd(), 'public', flag!.src.replace(/^\//, ''));
      expect(fs.existsSync(pngPath), `Falta PNG ${pngPath}`).toBe(true);
    }
  });

  it('valida las 47 muestras visuales de productos en WebP + PNG (320x320)', () => {
    const productos = getProductos();
    expect(Object.keys(PRODUCT_SPECIMENS)).toHaveLength(47);
    for (const prod of productos) {
      const spec = getProductSpecimen(prod.producto_id);
      expect(spec, `Falta muestra visual para ${prod.producto_id}`).not.toBeNull();
      expect(spec!.width).toBe(320);
      expect(spec!.height).toBe(320);
      expect(spec!.sha256).toMatch(/^sha256:[a-f0-9]{64}$/);
      const webpPath = path.resolve(process.cwd(), 'public', spec!.webp.replace(/^\//, ''));
      const pngPath = path.resolve(process.cwd(), 'public', spec!.png.replace(/^\//, ''));
      expect(fs.existsSync(webpPath), `Falta WebP ${webpPath}`).toBe(true);
      expect(fs.existsSync(pngPath), `Falta PNG ${pngPath}`).toBe(true);
    }
  });

  it('valida integridad de rutas DLE/Refinación, productos_zonas, KPIs sin Sin datos y paridad GeoJSON', () => {
    // 1) Litio DLE vs Solar
    const litio = getFichaProducto('litio')!;
    const fenix = litio.plantas.find((p) => p.planta_id === 'fenix-hombre-muerto')!;
    const rincon = litio.plantas.find((p) => p.planta_id === 'rincon-salta')!;
    const olaroz = litio.plantas.find((p) => p.planta_id === 'olaroz-sales-de-jujuy')!;
    expect(getPlantLocalActivity(fenix, litio.producto).badge).toBe('Litio · DLE');
    expect(getPlantLocalActivity(fenix, litio.producto).preferredProcesoId).toBe('litio-dle-adsorcion');
    expect(getPlantLocalActivity(rincon, litio.producto).badge).toBe('Litio · DLE');
    expect(getPlantLocalActivity(rincon, litio.producto).preferredProcesoId).toBe('litio-dle-adsorcion');
    expect(getPlantLocalActivity(olaroz, litio.producto).badge).toBe('Litio · Solar');

    // 2) Refinería Campana URL canónica y actividad
    const petro = getFichaProducto('petroquimica')!;
    const campana = petro.plantas.find((p) => p.planta_id === 'pae-axion-refineria-campana')!;
    expect(getPlantLocalActivity(campana, petro.producto).badge).toBe('Refinación · AXION');
    expect(buildProductPlantUrl(campana)).toBe(
      '/productos/petroquimica?planta=pae-axion-refineria-campana&ruta=petroquimica-refinacion-conversion-campana&empresa=pan-american-energy'
    );

    // 3) Cada planta tiene su (producto_id, departamento_id) respaldado en productos_zonas y KPIs sin "Sin datos"
    for (const prod of getProductos()) {
      const ficha = getFichaProducto(prod.producto_id)!;
      const zonaDeptos = new Set(ficha.zonas.map((z) => z.departamento_id));
      for (const pl of ficha.plantas) {
        if (pl.departamento_id) {
          expect(
            zonaDeptos.has(pl.departamento_id),
            `Falta productos_zonas para ${prod.producto_id} en ${pl.departamento_id} (${pl.planta_id})`
          ).toBe(true);
        }
      }
      const view = buildProductPageView(ficha);
      expect(view.kpis.length).toBeGreaterThanOrEqual(2);
      for (const k of view.kpis) {
        expect(k.value).not.toBe('Sin datos');
        expect(k.value).not.toMatch(/^0\s+t$/);
        expect(k.sublabel.toLowerCase()).not.toContain('nunca estimamos');
      }
    }

    // 4) Correcciones puntuales de KPIs (bioetanol-maiz en m3 y soja nacional 51,11 Mt)
    const viewBio = buildProductPageView(getFichaProducto('bioetanol-maiz')!);
    expect(viewBio.kpis[0]!.value).toContain('m3');
    const viewSoja = buildProductPageView(getFichaProducto('soja')!);
    expect(viewSoja.kpis[0]!.value).toContain('51,11 Mt');

    // 5) Paridad estricta de flag activo en las 24 provincias entre departamentos.json y public/geo/provincias/*.json
    const activeDepts = new Set(getDepartamentos().map((d) => d.departamento_id));
    for (const prov of getProvincias()) {
      const shardPath = path.resolve(process.cwd(), 'public', 'geo', 'provincias', `${prov.provincia_id}.json`);
      const shard = JSON.parse(fs.readFileSync(shardPath, 'utf8')) as {
        features: Array<{ properties: { id: string; activo: boolean } }>;
      };
      for (const feat of shard.features) {
        expect(
          feat.properties.activo,
          `Shard ${prov.provincia_id}.json depto ${feat.properties.id} desincronizado`
        ).toBe(activeDepts.has(feat.properties.id));
      }
    }

    // 5b) Contrato de supabase/seed.sql con las 14 tablas relacionales + atlas_manifest
    const seedSql = fs.readFileSync(path.resolve(process.cwd(), 'supabase', 'seed.sql'), 'utf8');
    for (const table of [
      'atlas_manifest',
      'fuentes',
      'provincias',
      'departamentos',
      'productos',
      'productos_zonas',
      'procesos',
      'pasos_proceso',
      'conexiones_proceso',
      'empresas',
      'plantas',
      'unidades_planta',
      'vinculos_b2b',
      'produccion',
      'comercio_exterior',
    ]) {
      expect(seedSql, `Falta bloque INSERT INTO public.${table} en supabase/seed.sql`).toContain(
        `INSERT INTO public.${table}`
      );
    }
    expect(seedSql).toContain('energia_especifica_valor');
    expect(seedSql).not.toContain('INSERT INTO public.pfd_procesos');

    // 6) Regresión Tanda 1A: Ternium Ramallo (polo 2 plantas + escoria Loma Negra), YPF CILP (Ensenada 3 plantas + YPF Luz), Signar Dock Sud (Avellaneda)
    const ternium = getFichaEmpresa('ternium-argentina-sa')!;
    expect(ternium.empresa.cuit).toBe('30-51688824-1');
    expect(ternium.mercado?.ticker).toBe('TXAR');
    expect(ternium.plantas.map((p) => p.planta_id)).toEqual(['ternium-general-savio-ramallo']);
    expect(ternium.vinculosComoProveedor.map((v) => v.vinculo_id)).toContain('b2b-ternium-lomanegra-escoria-ramallo');

    const signar = getFichaEmpresa('signar-energy-sau')!;
    expect(signar.empresa.cuit).toBe('30-50672680-4');
    expect(signar.plantas.map((p) => p.planta_id)).toEqual(['signar-refineria-dock-sud']);

    const ypf = getFichaEmpresa('ypf-sa')!;
    expect(ypf.plantas.map((p) => p.planta_id)).toContain('ypf-refineria-la-plata');
    expect(ypf.vinculosComoCliente.map((v) => v.vinculo_id)).toContain('b2b-ypfluz-ypf-cogeneracion-laplata');
    const oldelvalYpf = ypf.vinculosComoCliente.find((v) => v.vinculo_id === 'b2b-oldelval-ypf-oleoducto');
    expect(oldelvalYpf?.planta_cliente_id).toBe('ypf-refineria-la-plata');

    const depts = getMapaDepartamentosData();
    const ramallo = depts.find((d) => d.departamento.departamento_id === '06665')!;
    expect(ramallo.plantas.map((p) => p.planta_id).sort()).toEqual([
      'bunge-complejo-ramallo',
      'loma-negra-ramallo-ba',
      'ternium-general-savio-ramallo',
    ]);
    const ensenada = depts.find((d) => d.departamento.departamento_id === '06245')!;
    expect(ensenada.plantas.map((p) => p.planta_id).sort()).toEqual([
      'petrocuyo-ensenada',
      'ypf-cie-ensenada',
      'ypf-refineria-la-plata',
    ]);
    const avellaneda = depts.find((d) => d.departamento.departamento_id === '06035')!;
    expect(avellaneda.plantas.map((p) => p.planta_id)).toEqual(['signar-refineria-dock-sud']);

    // 7) Regresión Tanda 1B + Opción A: 50/50 departamentos activos cuentan con al menos 1 planta georreferenciada
    const deptosSinPlanta = depts.filter((d) => d.plantas.length === 0);
    expect(deptosSinPlanta.map((d) => d.departamento.departamento_id)).toEqual([]);
    for (const [deptId, expectedPlantId] of [
      ['54077', 'papel-misionero-puerto-mineral'],
      ['30028', 'jucofer-villa-del-rosario'],
      ['22021', 'marfra-desmotadora-saenz-pena'],
      ['22098', 'diclas-deslintado-villa-angela'],
      ['86042', 'algoservicios-desmotadora-bandera'],
      ['14161', 'fm-rio-tercero-quimica'],
      ['06490', 'vasa-planta-llavallol'],
      ['06266', 'vasa-planta-los-cardales'],
      ['06091', 'rigolleau-planta-berazategui'],
      ['50028', 'verallia-rodeo-de-la-cruz'],
      ['82063', 'insuga-planta-recreo'],
      ['22077', 'insuga-chaco-puerto-tirol'],
      ['30021', 'diamond-protein-aldea-brasilera'],
      ['30021', 'protegras-puerto-diamante'],
      ['06581', 'evasio-marmetto-necochea'],
    ] as const) {
      const dept = depts.find((d) => d.departamento.departamento_id === deptId)!;
      expect(dept.plantas.map((p) => p.planta_id)).toContain(expectedPlantId);
    }

    // 8) Regresión Opción A: Ácido sulfúrico/SSP + Vidrio industrial con actividad local diferenciada y encadenamiento Soda Solvay -> Vidrio
    expect(getFichaEmpresa('bunge-argentina-sa')?.empresa.cuit).toBe('30-70086991-8');
    expect(getFichaEmpresa('fabricaciones-militares-sau')?.empresa.cuit).toBe('30-54669396-8');
    expect(getFichaEmpresa('vasa-sa')?.empresa.cuit).toBe('30-50083408-7');
    expect(getFichaEmpresa('rayen-cura-verallia-saic')?.empresa.cuit).toBe('30-50228166-2');
    expect(getFichaEmpresa('rigolleau-sa')?.empresa.cuit).toBe('30-50052693-5');
    expect(getPfdPorProceso('acido-sulfurico-dcda-ssp')).toBeDefined();
    expect(getPfdPorProceso('vidrio-float-envases')).toBeDefined();
    const cadena = getCadenaValorTransversalData();
    const punaTronco = cadena.troncos.find((t) => t.troncoId === 'puna-litio')!;
    expect(
      punaTronco.vinculos.some(
        (v) =>
          v.desdeProductoId === 'soda-solvay' &&
          v.haciaProductoId === 'vidrio-industrial' &&
          v.tipo === 'encadenamiento_aguas_abajo'
      )
    ).toBe(true);

    // 9) Regresión Tanda Rendering / Grupo Insuga: estructura multi-CUIT tri-provincial + polos multi-planta Libertad (22077) y Diamante (30021)
    const insuga = getFichaEmpresa('insuga-sa')!;
    expect(insuga.empresa.cuit).toBe('30-54036712-0');
    expect(insuga.sociedadesVinculadas.map((s) => s.empresa_id).sort()).toEqual([
      'diamond-protein-sa',
      'insuga-chaco-sa',
    ]);
    expect(getFichaEmpresa('insuga-chaco-sa')?.empresa.cuit).toBe('33-71121767-9');
    expect(getFichaEmpresa('diamond-protein-sa')?.empresa.cuit).toBe('30-71643891-7');
    expect(getFichaEmpresa('protegras-srl')?.empresa.cuit).toBe('30-71564336-3');
    expect(getFichaEmpresa('evasio-marmetto-sa')?.empresa.cuit).toBe('30-53762089-3');
    expect(getPfdPorProceso('rendering-seco-continuo-sebo-harina')).toBeDefined();
    const libertad = depts.find((d) => d.departamento.departamento_id === '22077')!;
    expect(libertad.plantas.map((p) => p.planta_id).sort()).toEqual([
      'insuga-chaco-puerto-tirol',
      'unitan-puerto-tirol-ch',
    ]);
    const diamante = depts.find((d) => d.departamento.departamento_id === '30021')!;
    expect(diamante.plantas.map((p) => p.planta_id).sort()).toEqual([
      'diamond-protein-aldea-brasilera',
      'protegras-puerto-diamante',
    ]);

    // 10) Regresión Tanda Maltería y Cervecería: 2 rutas diferenciadas, PPA SEC Central Puerto -> Quilmes 235 GWh/año, multi-CUIT Quilmes/Maltería Pampa y nuevos polos Zárate/La Capital
    const quilmes = getFichaEmpresa('quilmes-saicag')!;
    expect(quilmes.empresa.cuit).toBe('33-50835825-9');
    expect(quilmes.sociedadesVinculadas.map((s) => s.empresa_id)).toEqual(['malteria-pampa-sa']);
    expect(
      quilmes.vinculosComoCliente.some(
        (v) => v.vinculo_id === 'b2b-cepu-quilmes-eolica-manque' && v.volumen.valor === 235000
      )
    ).toBe(true);
    expect(getFichaEmpresa('malteria-pampa-sa')?.empresa.cuit).toBe('30-62022318-9');
    expect(getFichaEmpresa('ccu-cicsa-sa')?.empresa.cuit).toBe('30-50577985-8');
    expect(getFichaEmpresa('boortmalt-argentina-sau')?.empresa.cuit).toBe('30-71615850-7');
    expect(getPfdPorProceso('malteria-cebada-malteado')).toBeDefined();
    expect(getPfdPorProceso('cerveceria-fermentacion-co2')).toBeDefined();
    const tresArroyos = depts.find((d) => d.departamento.departamento_id === '06833')!;
    const quilmesDepto = depts.find((d) => d.departamento.departamento_id === '06658')!;
    expect(tresArroyos.rutasPorProducto['malteria-cerveceria'].map((r) => r.procesoId)).toEqual([
      'malteria-cebada-malteado',
    ]);
    expect(quilmesDepto.rutasPorProducto['malteria-cerveceria'].map((r) => r.procesoId)).toEqual([
      'cerveceria-fermentacion-co2',
    ]);
    const laCapital = depts.find((d) => d.departamento.departamento_id === '82063')!;
    expect(laCapital.plantas.map((p) => p.planta_id).sort()).toEqual([
      'ccu-cerveceria-santa-fe',
      'insuga-planta-recreo',
    ]);
    expect(
      punaTronco.vinculos.some(
        (v) =>
          v.desdeProductoId === 'vidrio-industrial' &&
          v.haciaProductoId === 'malteria-cerveceria' &&
          v.tipo === 'encadenamiento_aguas_abajo'
      )
    ).toBe(true);

    // 11) Regresión Tanda Lácteos industriales: 4 empresas BCRA, 7 plantas, 2 rutas PFD y polo Castellanos multi-planta
    expect(getFichaEmpresa('mastellone-hnos-sa')?.empresa.cuit).toBe('30-54724233-1');
    expect(getFichaEmpresa('molfino-hnos-sa')?.empresa.cuit).toBe('30-50076826-2');
    expect(getFichaEmpresa('l3n-sa')?.empresa.cuit).toBe('30-71619898-3');
    expect(getFichaEmpresa('sucesores-williner-sa')?.empresa.cuit).toBe('30-50160121-3');
    expect(getPfdPorProceso('lacteos-leche-polvo-spray')).toBeDefined();
    expect(getPfdPorProceso('lacteos-quesos-lactosuero')).toBeDefined();
    const castellanos = depts.find((d) => d.departamento.departamento_id === '82021')!;
    expect(castellanos.plantas.map((p) => p.planta_id).sort()).toEqual([
      'molfino-rafaela',
      'williner-bella-italia',
    ]);
    const lacteosFicha = getFichaProducto('lacteos-leche-polvo')!;
    expect(lacteosFicha.plantas).toHaveLength(7);
    const viewLacteos = buildProductPageView(lacteosFicha);
    expect(viewLacteos.kpis[0]!.value).toContain('11,62 M m³');

    // 12) Regresión Tanda Azúcar de caña y cogeneración: 4 empresas BCRA, 2 PFDs, Cruz Alta multi-planta y vínculo B2B Los Balcanes -> Bioenergética La Florida
    expect(getFichaEmpresa('ledesma-saai')?.empresa.cuit).toBe('30-50125030-5');
    expect(getFichaEmpresa('seaboard-energias-renovables-srl')?.empresa.cuit).toBe('30-50109122-3');
    expect(getFichaEmpresa('arcor-saic')?.empresa.cuit).toBe('30-50279317-5');
    expect(getFichaEmpresa('los-balcanes-sa')?.empresa.cuit).toBe('30-67541508-7');
    expect(getPfdPorProceso('azucar-cana-cristalizacion')).toBeDefined();
    expect(getPfdPorProceso('azucar-cogeneracion-bagazo')).toBeDefined();
    const cruzAlta = depts.find((d) => d.departamento.departamento_id === '90014')!;
    expect(cruzAlta.plantas.map((p) => p.planta_id).sort()).toEqual([
      'hilado-tnplatex-los-gutierrez',
      'la-florida-cruz-alta',
      'los-balcanes-ingenio-la-florida',
    ]);
    const balcanesFicha = getFichaEmpresa('los-balcanes-sa')!;
    expect(balcanesFicha.vinculosComoProveedor.map((v) => v.vinculo_id)).toContain('b2b-balcanes-laflorida-melaza');
    const azucarFicha = getFichaProducto('azucar-cana-cogeneracion')!;
    expect(azucarFicha.plantas).toHaveLength(4);
    expect(buildProductPageView(azucarFicha).kpis[0]!.value).toContain('1,87 Mt');

    // Tanda Yerba Mate y Té Industrial (NEA: Corrientes + Misiones)
    const yerbaFicha = getFichaProducto('yerba-mate-te')!;
    expect(yerbaFicha.plantas).toHaveLength(5);
    expect(yerbaFicha.procesos).toHaveLength(2);
    expect(buildProductPageView(yerbaFicha).kpis[0]!.value).toContain('324.769');
    const molinosFicha = getFichaEmpresa('molinos-rio-de-la-plata-sa')!;
    expect(molinosFicha.vinculosComoCliente.map((v) => v.vinculo_id)).toContain('b2b-ypfluz-molinos-solar');
    const klimiukPlanta = yerbaFicha.plantas.find((p) => p.planta_id === 'klimiuk-campo-viera-te')!;
    expect(getPlantLocalActivity(klimiukPlanta, yerbaFicha.producto).preferredProcesoId).toBe(
      'te-negro-marchitado-oxidacion'
    );

    // Tanda CABA Bebidas Analcohólicas + Generación Termoeléctrica (Comunas 2 y 4)
    expect(getFichaEmpresa('coca-cola-femsa-ba')?.empresa.cuit).toBe('30-52539008-6');
    expect(getFichaEmpresa('central-costanera-sa')?.empresa.cuit).toBe('30-65225424-8');
    expect(getFichaEmpresa('central-costanera-sa')?.empresa.empresa_matriz_id).toBe('central-puerto-sa');
    expect(getFichaEmpresa('central-costanera-sa')?.empresa.participacion_matriz_pct).toBe(71.94);
    expect(getPfdPorProceso('bebidas-embotellado-carbonatado')).toBeDefined();
    expect(getPfdPorProceso('termoelectrica-ciclo-combinado')).toBeDefined();
    const comuna2 = depts.find((d) => d.departamento.departamento_id === '02014')!;
    expect(comuna2.plantas.map((p) => p.planta_id)).toEqual(['central-puerto-complejo-puerto-caba']);
    const comuna4 = depts.find((d) => d.departamento.departamento_id === '02028')!;
    expect(comuna4.plantas.map((p) => p.planta_id).sort()).toEqual([
      'biosintex-barracas-caba',
      'central-costanera-caba',
      'kof-alcorta-caba',
    ]);
    const termoFicha = getFichaProducto('generacion-termoelectrica')!;
    expect(buildProductPageView(termoFicha).kpis[0]!.value).toContain('75.239 GWh');
    const cepuFicha = getFichaEmpresa('central-puerto-sa')!;
    expect(cepuFicha.vinculosComoCliente.map((v) => v.vinculo_id)).toContain('b2b-tgs-cepu-gas-transporte');

    // Tanda Industria Frigorífica y Proteína Cárnica (7 empresas BCRA, 7 plantas, 5 nuevos deptos IGN, 2 rutas PFD)
    expect(getFichaEmpresa('swift-argentina-sa')?.empresa.cuit).toBe('30-56037805-6');
    expect(getFichaEmpresa('quickfood-sa')?.empresa.cuit).toBe('30-50413188-9');
    expect(getFichaEmpresa('frigorifico-gorina-saic')?.empresa.cuit).toBe('30-53786915-8');
    expect(getFichaEmpresa('frigorifico-rioplatense-saicif')?.empresa.cuit).toBe('30-54008029-8');
    expect(getFichaEmpresa('granja-tres-arroyos-sacafi')?.empresa.cuit).toBe('30-51730709-9');
    expect(getFichaEmpresa('las-camelias-sa')?.empresa.cuit).toBe('30-51439200-1');
    expect(getFichaEmpresa('paladini-sa')?.empresa.cuit).toBe('30-50334872-8');
    expect(getPfdPorProceso('frigorifico-bovino-frio-nh3')).toBeDefined();
    expect(getPfdPorProceso('frigorifico-aviar-chacinados')).toBeDefined();
    const frigFicha = getFichaProducto('frigorificos-carnes')!;
    expect(frigFicha.plantas).toHaveLength(7);
    expect(frigFicha.procesos).toHaveLength(2);
    expect(buildProductPageView(frigFicha).kpis[0]!.value).toContain('13.587.527');
    const rosarioDepto = depts.find((d) => d.departamento.departamento_id === '82084')!;
    expect(rosarioDepto.plantas.map((p) => p.planta_id)).toEqual(
      expect.arrayContaining(['swift-vgg-rosario', 'paladini-vgg-rosario'])
    );
    const gtaPlanta = frigFicha.plantas.find((p) => p.planta_id === 'gta-la-china-uruguay')!;
    expect(getPlantLocalActivity(gtaPlanta, frigFicha.producto).preferredProcesoId).toBe(
      'frigorifico-aviar-chacinados'
    );

    // Tanda Pinturas, barnices y recubrimientos (6 empresas BCRA, 7 plantas, 6 nuevos deptos IGN, 1 ruta PFD ISO 10628)
    expect(getFichaEmpresa('sinteplast-sa')?.empresa.cuit).toBe('30-56406678-4');
    expect(getFichaEmpresa('akzo-nobel-argentina-sa')?.empresa.cuit).toBe('30-50052945-4');
    expect(getFichaEmpresa('sherwin-williams-argentina-sa')?.empresa.cuit).toBe('30-50071968-7');
    expect(getFichaEmpresa('disal-sa')?.empresa.cuit).toBe('30-62118183-8');
    expect(getFichaEmpresa('fadepa-sa')?.empresa.cuit).toBe('30-70888971-3');
    expect(getFichaEmpresa('ppg-industries-argentina-sa')?.empresa.cuit).toBe('30-68651307-2');
    expect(getPfdPorProceso('pinturas-dispersion-formulacion-batch')).toBeDefined();
    const pinturasFicha = getFichaProducto('pinturas-recubrimientos')!;
    expect(pinturasFicha.plantas).toHaveLength(7);
    expect(pinturasFicha.procesos).toHaveLength(1);
    const albaPlanta = pinturasFicha.plantas.find((p) => p.planta_id === 'alba-akzonobel-garin')!;
    expect(albaPlanta.capacidad.estado).toBe('dato');
    expect(albaPlanta.capacidad.valor).toBe(5000000);
    expect(getPlantLocalActivity(albaPlanta, pinturasFicha.producto).preferredProcesoId).toBe(
      'pinturas-dispersion-formulacion-batch'
    );
    const ezeizaDepto = depts.find((d) => d.departamento.departamento_id === '06270')!;
    expect(ezeizaDepto.plantas.map((p) => p.planta_id).sort()).toEqual([
      'cnea-cae-ra3',
      'conuar-ezeiza',
      'sinteplast-complejo-ezeiza',
    ]);
    const petroTronco = getCadenaValorTransversalData().troncos.find(
      (t) => t.troncoId === 'gas-bahia-blanca'
    )!;
    expect(petroTronco.productoIds).toContain('pinturas-recubrimientos');

    // Tanda Vitivinicultura, mosto concentrado y ácido tartárico (Mendoza, San Juan, Salta y La Rioja)
    expect(getFichaEmpresa('derivados-vinicos-sa')?.empresa.cuit).toBe('30-71036250-1');
    expect(getFichaEmpresa('fecovita-coop-ltda')?.empresa.cuit).toBe('30-63459562-3');
    expect(getFichaEmpresa('grupo-penaflor-sa')?.empresa.cuit).toBe('30-50054804-1');
    expect(getFichaEmpresa('enav-sa')?.empresa.cuit).toBe('30-69313567-9');
    expect(getFichaEmpresa('mosto-mat-sa')?.empresa.cuit).toBe('30-61625631-5');
    expect(getFichaEmpresa('la-riojana-coop-ltda')?.empresa.cuit).toBe('30-63295171-6');
    expect(getPfdPorProceso('vinificacion-mosto-mcr')).toBeDefined();
    expect(getPfdPorProceso('acido-tartarico-alcohol-vinico')).toBeDefined();
    const vitiFicha = getFichaProducto('vitivinicultura-mosto-tartarico')!;
    expect(vitiFicha.plantas).toHaveLength(7);
    expect(vitiFicha.procesos).toHaveLength(2);
    const dervinsaPlanta = vitiFicha.plantas.find((p) => p.planta_id === 'dervinsa-palmira-san-martin')!;
    expect(getPlantLocalActivity(dervinsaPlanta, vitiFicha.producto).preferredProcesoId).toBe(
      'acido-tartarico-alcohol-vinico'
    );
    const maipuDepto = depts.find((d) => d.departamento.departamento_id === '50070')!;
    expect(maipuDepto.plantas).toHaveLength(2);
    expect(getFichaEmpresa('grupo-penaflor-sa')!.provincias.map((p) => p.provincia_id).sort()).toEqual(['50', '66']);

    // Tanda 5 industrias provinciales: Pesca/Omega-3, Lana/Lanolina, Ferroaleaciones/CaC2, Arroz/Cogeneración y Química Río Tercero
    expect(getFichaEmpresa('conarpesa-sa')?.empresa.cuit).toBe('30-57785659-8');
    expect(getFichaEmpresa('iberconsa-argentina-sa')?.empresa.cuit).toBe('30-67057144-7');
    expect(getFichaEmpresa('harinas-patagonicas-srl')?.empresa.cuit).toBe('30-71521491-8');
    expect(getFichaEmpresa('argenova-sa')?.empresa.cuit).toBe('30-62539063-6');
    expect(getFichaEmpresa('pesantar-sa')?.empresa.cuit).toBe('30-62951212-4');
    expect(getFichaEmpresa('fuhrmann-sa')?.empresa.cuit).toBe('30-69108475-9');
    expect(getFichaEmpresa('electrometalurgica-andina-saic')?.empresa.cuit).toBe('33-50261145-9');
    expect(getFichaEmpresa('ferroglobe-argentina-srl')?.empresa.cuit).toBe('30-55683412-8');
    expect(getFichaEmpresa('pilaga-sa')?.empresa.cuit).toBe('30-50689859-1');
    expect(getFichaEmpresa('dos-hermanos-sa')?.empresa.cuit).toBe('30-54309665-9');
    expect(getFichaEmpresa('agrofortuc-srl')?.empresa.cuit).toBe('33-71138763-9');
    expect(getFichaEmpresa('petroquimica-rio-tercero-sa')?.empresa.cuit).toBe('33-55645919-9');
    expect(getFichaEmpresa('atanor-sca')?.empresa.cuit).toBe('30-50065891-2');

    for (const pfdId of [
      'pesca-reduccion-harina-aceite-omega3',
      'pesca-procesamiento-congelado-patagonia',
      'lana-lavado-lanolina-trelew',
      'ferroaleaciones-horno-arco-fesi',
      'carburo-calcio-horno-arco-cac2',
      'arroz-molienda-parboilizado-cogeneracion',
      'riotercero-cloro-soda-pac',
      'riotercero-peroxido-hidrogeno-eaq',
    ]) {
      expect(getPfdPorProceso(pfdId), `Falta PFD ${pfdId}`).toBeDefined();
    }

    const pescaFicha = getFichaProducto('pesca-harina-aceite-omega3')!;
    expect(pescaFicha.plantas).toHaveLength(6);
    expect(pescaFicha.procesos).toHaveLength(2);
    const conarpesaPlanta = pescaFicha.plantas.find((p) => p.planta_id === 'conarpesa-rawson')!;
    expect(getPlantLocalActivity(conarpesaPlanta, pescaFicha.producto).preferredProcesoId).toBe(
      'pesca-procesamiento-congelado-patagonia'
    );

    const lanaFicha = getFichaProducto('lana-lanolina')!;
    expect(lanaFicha.plantas).toHaveLength(3);
    const rawsonDepto = depts.find((d) => d.departamento.departamento_id === '26077')!;
    expect(rawsonDepto.plantas).toHaveLength(4);
    const biedmaDepto = depts.find((d) => d.departamento.departamento_id === '26007')!;
    expect(biedmaDepto.plantas).toHaveLength(4);

    const ferroFicha = getFichaProducto('ferroaleaciones-carburo-calcio')!;
    expect(ferroFicha.plantas).toHaveLength(2);
    expect(ferroFicha.plantas.every((p) => p.estado_operativo === 'inactiva')).toBe(true);
    const emaPlanta = ferroFicha.plantas.find((p) => p.planta_id === 'ema-chimbas-sanjuan')!;
    expect(getPlantLocalActivity(emaPlanta, ferroFicha.producto).preferredProcesoId).toBe(
      'carburo-calcio-horno-arco-cac2'
    );
    const chimbasDepto = depts.find((d) => d.departamento.departamento_id === '70042')!;
    expect(chimbasDepto.plantas).toHaveLength(2);

    const arrozFicha = getFichaProducto('arroz-cogeneracion')!;
    expect(arrozFicha.plantas).toHaveLength(6);
    expect(buildProductPageView(arrozFicha).kpis[0]!.value).toContain('1,63 Mt');
    const mercedesDepto = depts.find((d) => d.departamento.departamento_id === '18105')!;
    expect(mercedesDepto.plantas).toHaveLength(2);
    const formosaDepto = depts.find((d) => d.departamento.departamento_id === '34014')!;
    expect(formosaDepto.plantas).toHaveLength(2);

    const quimRtFicha = getFichaProducto('quimica-rio-tercero')!;
    expect(quimRtFicha.plantas).toHaveLength(2);
    expect(quimRtFicha.procesos).toHaveLength(2);
    const terceroArribaDepto = depts.find((d) => d.departamento.departamento_id === '14161')!;
    expect(terceroArribaDepto.plantas).toHaveLength(4);
    const atanorPlanta = quimRtFicha.plantas.find((p) => p.planta_id === 'atanor-rio-tercero')!;
    expect(getPlantLocalActivity(atanorPlanta, quimRtFicha.producto).preferredProcesoId).toBe(
      'riotercero-peroxido-hidrogeno-eaq'
    );
  });

  it('regresión Ola 1 P0: clasificación de Quilmes Zárate, prioridad nacional con m³ y reacciones 3D de Aluar', () => {
    // 1) Quilmes Zárate jamás debe colisionar con la regla de Pampa Zárate (Poliestireno)
    const malteria = getFichaProducto('malteria-cerveceria')!;
    const quilmesZarate = malteria.plantas.find((p) => p.planta_id === 'quilmes-cerveceria-zarate')!;
    const act = getPlantLocalActivity(quilmesZarate, malteria.producto);
    expect(act.badge).toContain('Cervecería');
    expect(act.badge).not.toContain('Poliestireno');
    expect(act.preferredProcesoId).toBe('cerveceria-fermentacion-co2');
    expect(act.hasExact3D).toBe(true);
    const url = buildProductPlantUrl(quilmesZarate);
    expect(url).toContain('ruta=cerveceria-fermentacion-co2');
    expect(url).not.toContain('petroquimica');

    // 2) Cards de portada y comparador priorizan serie nacional (provincia_id === null) y respetan unidad m³
    const cards = new Map(getChainCardSummaries().map((c) => [c.producto.producto_id, c]));
    expect(cards.get('bioetanol-cana')?.metricaValor).toContain('m³');
    expect(cards.get('bioetanol-cana')?.metricaValor).not.toMatch(/\bt$/);
    expect(cards.get('bioetanol-maiz')?.metricaValor).toContain('m³');
    expect(cards.get('soja')?.metricaValor).toContain('51,11 Mt');
    expect(cards.get('algodon')?.metricaValor).toContain('1,10 Mt');
    expect(cards.get('celulosa-kraft')?.metricaValor).not.toBe('Sin datos');

    const comp = new Map(getComparadorProductosData().map((c) => [c.producto.producto_id, c]));
    expect(comp.get('soja')?.ultimoProduccion?.provincia_id).toBeNull();
    expect(comp.get('algodon')?.ultimoProduccion?.provincia_id).toBeNull();
    expect(comp.get('bioetanol-maiz')?.ultimoProduccion?.provincia_id).toBeNull();
    expect(comp.get('bioetanol-maiz')?.ultimoProduccion?.medicion.unidad).toBe('m3');

    // 3) Invariante global 81/81 plantas: ninguna heurística de plantActivity puede cruzar a un proceso de otro producto
    const procesoToProducto = new Map<string, string>();
    for (const prod of getProductos()) {
      const f = getFichaProducto(prod.producto_id)!;
      for (const proc of f.procesos) {
        procesoToProducto.set(proc.proceso.proceso_id, prod.producto_id);
      }
      for (const pl of f.plantas) {
        const localAct = getPlantLocalActivity(pl, prod);
        if (localAct.preferredProcesoId) {
          expect(
            procesoToProducto.get(localAct.preferredProcesoId),
            `Planta ${pl.planta_id} (${prod.producto_id}) apuntó a proceso de otro producto: ${localAct.preferredProcesoId}`
          ).toBe(prod.producto_id);
        }
      }
    }

    // 4) Invariante global 29/29 productos: serie nacional (provincia_id === null) siempre tiene prioridad y m³ nunca se muestra como t/Mt
    for (const prod of getProductos()) {
      const f = getFichaProducto(prod.producto_id)!;
      const hasNationalDato = f.produccion.some(
        (r) => r.provincia_id === null && r.medicion.estado === 'dato'
      );
      const compItem = comp.get(prod.producto_id)!;
      if (hasNationalDato) {
        expect(
          compItem.ultimoProduccion?.provincia_id,
          `${prod.producto_id} perdió prioridad nacional en comparador`
        ).toBeNull();
      }
      if (
        compItem.ultimoProduccion?.medicion.estado === 'dato' &&
        /^m3$/i.test(compItem.ultimoProduccion.medicion.unidad.trim())
      ) {
        const cardVal = cards.get(prod.producto_id)?.metricaValor ?? '';
        expect(cardVal, `${prod.producto_id} en portada perdió unidad m³: ${cardVal}`).toContain('m³');
      }
    }

    // 5) Invariante global mecanismos 3D Inkworks: todo pasoId debe existir en pasos_proceso.json y todo mecanismo debe montar su grupo en scene.add(...)
    const allValidPasoIds = new Set<string>();
    for (const prod of getProductos()) {
      const f = getFichaProducto(prod.producto_id)!;
      for (const proc of f.procesos) {
        for (const step of proc.pasos) {
          allValidPasoIds.add(step.paso_id);
        }
      }
    }
    const compDir = path.join(process.cwd(), 'src', 'components');
    let mechanismFilesChecked = 0;
    for (const entry of fs.readdirSync(compDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const subDir = path.join(compDir, entry.name);
      for (const file of fs.readdirSync(subDir)) {
        if (!file.endsWith('InkworksMechanism.ts')) continue;
        mechanismFilesChecked++;
        const src = fs.readFileSync(path.join(subDir, file), 'utf8');
        expect(src, `${file} debe montar su jerarquía 3D en kit.scene con scene.add(...)`).toMatch(
          /\bscene\.add\s*\(/
        );
        const ids = [...src.matchAll(/pasoId:\s*'([^']+)'/g)].map((m) => m[1]!);
        expect(ids.length, `${file} sin pasoId`).toBeGreaterThan(0);
        for (const pid of ids) {
          expect(allValidPasoIds.has(pid), `${file} referencia pasoId inexistente: ${pid}`).toBe(true);
        }
      }
    }
    expect(mechanismFilesChecked).toBeGreaterThanOrEqual(41);
  });

  it('regresión Tanda Jugos/Sidra Alto Valle, Boratos/Ácido Bórico y Maní/Cogeneración', () => {
    // 1) Jugos concentrados 70 °Brix, aromas y sidra del Alto Valle (7 plantas, 2 rutas PFD, CUITs y B2B)
    expect(getFichaEmpresa('jugos-sa')?.empresa.cuit).toBe('30-57710831-1');
    expect(getFichaEmpresa('natural-juice-sa')?.empresa.cuit).toBe('30-71118560-3');
    expect(getFichaEmpresa('patagonia-beverage-srl')?.empresa.cuit).toBe('30-71459309-5');
    expect(getFichaEmpresa('saenz-briones-saic')?.empresa.cuit).toBe('33-50108846-9');
    expect(getFichaEmpresa('saenz-briones-saic')?.empresa.empresa_matriz_id).toBe('ccu-cicsa-sa');
    expect(getFichaEmpresa('kleppe-sa')?.empresa.cuit).toBe('30-51160861-5');
    expect(getFichaEmpresa('mono-azul-saciya')?.empresa.cuit).toBe('30-50405268-7');
    expect(getPfdPorProceso('jugos-concentrado-aromas-valle')).toBeDefined();
    expect(getPfdPorProceso('jugos-sidra-fermentacion-valle')).toBeDefined();

    const jugosFicha = getFichaProducto('jugos-alto-valle-aromas')!;
    expect(jugosFicha.plantas).toHaveLength(7);
    expect(jugosFicha.procesos).toHaveLength(2);
    const sidraPlanta = jugosFicha.plantas.find((p) => p.planta_id === 'jugos-planta-saenz-briones-allen')!;
    expect(getPlantLocalActivity(sidraPlanta, jugosFicha.producto).preferredProcesoId).toBe(
      'jugos-sidra-fermentacion-valle'
    );
    expect(getPlantLocalActivity(sidraPlanta, jugosFicha.producto).hasExact3D).toBe(false);
    const jugosSaPlanta = jugosFicha.plantas.find((p) => p.planta_id === 'jugos-planta-jugos-sa-regina')!;
    expect(getPlantLocalActivity(jugosSaPlanta, jugosFicha.producto).hasExact3D).toBe(true);
    expect(
      getFichaEmpresa('mono-azul-saciya')!.vinculosComoProveedor.map((v) => v.cliente_empresa_id)
    ).toContain('patagonia-beverage-srl');

    // 2) Boratos, bórax y ácido bórico (9 plantas, 2 rutas PFD, CUITs, multi-CUIT MSR -> MLASA y tronco puna-litio)
    expect(getFichaEmpresa('borax-argentina-sa')?.empresa.cuit).toBe('30-52534065-8');
    expect(getFichaEmpresa('minera-santa-rita-srl')?.empresa.cuit).toBe('30-69414505-8');
    expect(getFichaEmpresa('manufacturas-los-andes-sa')?.empresa.cuit).toBe('33-70825498-9');
    expect(getFichaEmpresa('manufacturas-los-andes-sa')?.empresa.empresa_matriz_id).toBe('minera-santa-rita-srl');
    expect(getFichaEmpresa('ulex-sa')?.empresa.cuit).toBe('30-62346221-4');
    expect(getFichaEmpresa('procesadora-boratos-argentinos-sa')?.empresa.cuit).toBe('33-70193747-9');
    expect(getPfdPorProceso('boratos-acido-borico-h2so4')).toBeDefined();
    expect(getPfdPorProceso('boratos-refinacion-borax')).toBeDefined();

    const boratosFicha = getFichaProducto('boratos-acido-borico')!;
    expect(boratosFicha.plantas).toHaveLength(9);
    expect(boratosFicha.procesos).toHaveLength(2);
    expect(buildProductPageView(boratosFicha).kpis[0]!.value).toContain('170.000');
    const tincalayuPlanta = boratosFicha.plantas.find((p) => p.planta_id === 'borax-tincalayu')!;
    expect(getPlantLocalActivity(tincalayuPlanta, boratosFicha.producto).preferredProcesoId).toBe(
      'boratos-refinacion-borax'
    );
    const msrFicha = getFichaEmpresa('minera-santa-rita-srl')!;
    expect(msrFicha.vinculosComoProveedor.map((v) => v.vinculo_id)).toContain('boratos-b2b-msr-mlasa-insumos');

    // 3) Maní industrial, aceite y cogeneración con cáscara (13 plantas, 1 PFD, CUITs, multi-CUIT Prodeman/Lorenzati y B2B biomasa)
    expect(getFichaEmpresa('agd-sa')?.empresa.cuit).toBe('30-50287435-3');
    expect(getFichaEmpresa('prodeman-sa')?.empresa.cuit).toBe('33-66908849-9');
    expect(getFichaEmpresa('oc-bioenergia-sas')?.empresa.cuit).toBe('30-71585594-8');
    expect(getFichaEmpresa('oc-bioenergia-sas')?.empresa.empresa_matriz_id).toBe('prodeman-sa');
    expect(getFichaEmpresa('lorenzati-ruetsch-sa')?.empresa.cuit).toBe('30-54272633-0');
    expect(getFichaEmpresa('generacion-ticino-biomasa-sa')?.empresa.cuit).toBe('30-71577054-3');
    expect(getFichaEmpresa('generacion-ticino-biomasa-sa')?.empresa.empresa_matriz_id).toBe('lorenzati-ruetsch-sa');
    expect(getFichaEmpresa('golden-peanut-sa')?.empresa.cuit).toBe('30-64225906-3');
    expect(getFichaEmpresa('olega-sa')?.empresa.cuit).toBe('33-56842524-9');
    expect(getFichaEmpresa('maniagro-sa')?.empresa.cuit).toBe('30-62998477-8');
    expect(getFichaEmpresa('manisel-sa')?.empresa.cuit).toBe('30-66941385-4');
    expect(getFichaEmpresa('adeco-agropecuaria-sa')?.empresa.cuit).toBe('30-61870567-2');
    expect(getFichaEmpresa('pelayo-agronomia-sa')?.empresa.cuit).toBe('30-70920121-9');
    expect(getFichaEmpresa('tostadero-la-orquidea')?.empresa.cuit).toBe('30-70765244-2');
    expect(getPfdPorProceso('mani-descascarado-aceite-cogeneracion')).toBeDefined();

    const maniFicha = getFichaProducto('mani-aceite-cogeneracion')!;
    expect(maniFicha.plantas).toHaveLength(13);
    expect(buildProductPageView(maniFicha).kpis[0]!.value).toContain('1,81 Mt');
    expect(
      getFichaEmpresa('prodeman-sa')!.vinculosComoProveedor.find((v) => v.vinculo_id === 'mani-b2b-prodeman-ocbio-cascara')?.volumen.valor
    ).toBe(50000);
    expect(
      getFichaEmpresa('lorenzati-ruetsch-sa')!.vinculosComoProveedor.find((v) => v.vinculo_id === 'mani-b2b-lorenzati-gtb-cascara')?.volumen.valor
    ).toBe(100);
  });

  it('regresión Tanda Textil/Tintorería y Ciclo Nuclear Químico', () => {
    // 1) Textil, Tintorería y Acabado (8 empresas BCRA, 10 plantas, 1 PFD ISO 10628, 4 nuevos deptos + 94008/90014)
    for (const [empId, expectedCuit] of [
      ['coteminas-argentina-sa', '30-70947227-1'],
      ['santista-argentina-sa', '30-52243765-0'],
      ['algodonera-del-valle-sa', '30-61172472-8'],
      ['ritex-sa', '30-58836110-8'],
      ['enod-sa', '30-65723744-9'],
      ['colortex-sa', '30-60080273-5'],
      ['hilado-sa', '30-62636962-2'],
      ['sueno-fueguino-sa', '30-59241205-1'],
    ] as const) {
      expect(getFichaEmpresa(empId)?.empresa.cuit).toBe(expectedCuit);
    }
    expect(getPfdPorProceso('textil-tintoreria-acabado-continuo')).toBeDefined();
    const textilFicha = getFichaProducto('textil-tintoreria-acabado')!;
    expect(textilFicha.plantas).toHaveLength(10);
    expect(textilFicha.procesos).toHaveLength(1);
    for (const pl of textilFicha.plantas) {
      const act = getPlantLocalActivity(pl, textilFicha.producto);
      expect(act.preferredProcesoId).toBe('textil-tintoreria-acabado-continuo');
      expect(act.hasExact3D).toBe(true);
    }
    const depts = getMapaDepartamentosData();
    expect(depts.find((d) => d.departamento.departamento_id === '46014')?.plantas).toHaveLength(4);
    expect(depts.find((d) => d.departamento.departamento_id === '10049')?.plantas).toHaveLength(2);
    expect(depts.find((d) => d.departamento.departamento_id === '94008')?.plantas).toHaveLength(2);

    // 2) Ciclo Nuclear Químico (6 empresas BCRA, 7 plantas, 2 rutas PFD ISO 10628, 6 B2B verificados)
    for (const [empId, expectedCuit] of [
      ['dioxitek-sa', '30-69127870-7'],
      ['conuar-sa', '30-58967380-4'],
      ['nucleoelectrica-argentina-sa', '33-68005999-9'],
      ['ensi-se', '30-64491219-8'],
      ['cnea', '30-54666021-0'],
      ['invap-se', '30-58558124-7'],
    ] as const) {
      expect(getFichaEmpresa(empId)?.empresa.cuit).toBe(expectedCuit);
    }
    expect(getPfdPorProceso('ciclo-nuclear-uo2-combustibles')).toBeDefined();
    expect(getPfdPorProceso('ciclo-nuclear-d2o-radioisotopos')).toBeDefined();
    const nuclearFicha = getFichaProducto('ciclo-nuclear-quimico')!;
    expect(nuclearFicha.plantas).toHaveLength(7);
    expect(nuclearFicha.procesos).toHaveLength(2);
    expect(buildProductPageView(nuclearFicha).kpis[0]!.value).toContain('MWh');

    const dioxitekPl = nuclearFicha.plantas.find((p) => p.planta_id === 'dioxitek-alta-cordoba')!;
    const conuarPl = nuclearFicha.plantas.find((p) => p.planta_id === 'conuar-ezeiza')!;
    const piapPl = nuclearFicha.plantas.find((p) => p.planta_id === 'ensi-piap-arroyito')!;
    const ra3Pl = nuclearFicha.plantas.find((p) => p.planta_id === 'cnea-cae-ra3')!;
    const atuchaPl = nuclearFicha.plantas.find((p) => p.planta_id === 'nasa-atucha-lima')!;
    expect(getPlantLocalActivity(dioxitekPl, nuclearFicha.producto).hasExact3D).toBe(true);
    expect(getPlantLocalActivity(conuarPl, nuclearFicha.producto).hasExact3D).toBe(true);
    expect(getPlantLocalActivity(atuchaPl, nuclearFicha.producto).hasExact3D).toBe(false);
    expect(getPlantLocalActivity(piapPl, nuclearFicha.producto).hasExact3D).toBe(false);
    expect(getPlantLocalActivity(ra3Pl, nuclearFicha.producto).hasExact3D).toBe(false);
    expect(getPlantLocalActivity(piapPl, nuclearFicha.producto).preferredProcesoId).toBe(
      'ciclo-nuclear-d2o-radioisotopos'
    );

    const cadena = getCadenaValorTransversalData();
    expect(cadena.troncos).toHaveLength(6);
    expect(cadena.troncos.find((t) => t.troncoId === 'celulosa-nea')?.productoIds).toContain(
      'textil-tintoreria-acabado'
    );
    expect(cadena.troncos.find((t) => t.troncoId === 'puna-litio')?.productoIds).toContain(
      'ciclo-nuclear-quimico'
    );
  });
});
