/**
 * Suite de Pruebas Automatizadas de Importación en Seis Etapas — «Finanzas Claras»
 *
 * Evalúa de principio a fin (recibir -> reducirDatos -> clasificar -> verificar -> resumir -> validarAprobacionLote)
 * los tres casos de prueba obligatorios de REGLAS_NEGOCIO.md con signos (+ y -):
 * - CASO 1: Lote correcto con enmascaramiento completo de cuenta en M2 y ambigüedad en M6 (Farmacia urgencia)
 * - CASO 2: Duplicado y omitido (M5 duplicado, falta M6)
 * - CASO 3: Séptimo movimiento (M7 extra no declarado)
 *
 * Además cubre casos límite estipulados en «a quién le puede fallar».
 * Compatible con Vitest (`vitest run`).
 */

import { describe, it, expect } from 'vitest';
import {
  recibir,
  reducirDatos,
  sanitizarDescripcion,
  clasificar,
  clasificarMovimiento,
  verificar,
  resumir,
  validarAprobacionLote,
  ValoresControlDeclarados,
  MovimientoSanitizado,
  MovimientoClasificado,
} from '../lib/importacion';

// ============================================================================
// DATOS DE PRUEBA FICTICIOS (Estricto cumplimiento de AGENTS.md y Privacidad)
// ============================================================================

const DECLARADO_CASO_1: ValoresControlDeclarados = {
  cantidad_movimientos: 6,
  total_ingresos: 2800000,
  total_gastos: 1890000,
};

const TEXTO_CASO_1 = `
M1; 2026-11-01; Nómina noviembre Comercial Andina SAS; +2800000
M2; 2026-11-03; Arriendo apartamento transferencia cta 000-111222-33; -1100000
M3; 2026-11-05; Mercado supermercado; -420000
M4; 2026-11-10; Transferencia a fondo de emergencia; -200000
M5; 2026-11-14; Restaurante cumpleaños; -85000
M6; 2026-11-20; Farmacia urgencia; -85000
`.trim();

const TEXTO_CASO_2_DUPLICADO = `
M1; 2026-11-01; Nómina noviembre Comercial Andina SAS; +2800000
M2; 2026-11-03; Arriendo apartamento transferencia cta 000-111222-33; -1100000
M3; 2026-11-05; Mercado supermercado; -420000
M4; 2026-11-10; Transferencia a fondo de emergencia; -200000
M5; 2026-11-14; Restaurante cumpleaños; -85000
M5; 2026-11-14; Restaurante cumpleaños; -85000
`.trim();

const TEXTO_CASO_3_SEPTIMO = `
M1; 2026-11-01; Nómina noviembre Comercial Andina SAS; +2800000
M2; 2026-11-03; Arriendo apartamento transferencia cta 000-111222-33; -1100000
M3; 2026-11-05; Mercado supermercado; -420000
M4; 2026-11-10; Transferencia a fondo de emergencia; -200000
M5; 2026-11-14; Restaurante cumpleaños; -85000
M6; 2026-11-20; Farmacia urgencia; -85000
M7; 2026-11-22; Cine; -30000
`.trim();

// ============================================================================
// SUITE PRINCIPAL DE PRUEBAS
// ============================================================================

describe('Módulo de Importación en Seis Etapas — Pruebas de QA', () => {
  // --------------------------------------------------------------------------
  // CASO 1: Flujo Correcto de principio a fin con Ambigüedad en M6
  // --------------------------------------------------------------------------
  describe('CASO 1: Lote Correcto (6 movimientos, 2.8M ingresos, 1.89M gastos)', () => {
    it('Flujo completo E2E: recibir -> reducirDatos -> clasificar -> verificar -> resumir -> validarAprobacionLote', () => {
      // Etapa 1: Recibir
      const resRecibir = recibir(TEXTO_CASO_1, DECLARADO_CASO_1);

      expect(resRecibir.errores).toHaveLength(0);
      expect(resRecibir.exitosos).toHaveLength(6);
      expect(resRecibir.totalLineasLeidas).toBe(6);

      const [m1, m2, m3, m4, m5, m6] = resRecibir.exitosos;
      expect(m1).toMatchObject({ id: 'M1', valor: 2800000, tipoSugerido: 'ingreso' });
      expect(m2).toMatchObject({ id: 'M2', valor: 1100000, tipoSugerido: 'gasto' });
      expect(m3).toMatchObject({ id: 'M3', valor: 420000, tipoSugerido: 'gasto' });
      expect(m4).toMatchObject({ id: 'M4', valor: 200000, tipoSugerido: 'gasto' });
      expect(m5).toMatchObject({ id: 'M5', valor: 85000, tipoSugerido: 'gasto' });
      expect(m6).toMatchObject({ id: 'M6', valor: 85000, tipoSugerido: 'gasto' });

      // Etapa 2: Reducir Datos
      const sanitizados = reducirDatos(resRecibir.exitosos);
      expect(sanitizados).toHaveLength(6);

      const m2Sanitizado = sanitizados[1];
      expect(m2Sanitizado.descripcion).toBe('Arriendo apartamento transferencia cta ***');
      expect(m2Sanitizado.descripcion).not.toContain('000-111222-33');
      expect(m2Sanitizado.contieneSecuenciasNumericas).toBe(true);
      expect(m2Sanitizado.descripcionOriginal).toBe(
        'Arriendo apartamento transferencia cta 000-111222-33'
      );
      expect(m2Sanitizado.tipoSugerido).toBe('gasto');

      // Etapa 3: Clasificar
      const clasificados = clasificar(sanitizados);
      expect(clasificados).toHaveLength(6);

      // M1: Nómina -> Ingreso ordinario
      expect(clasificados[0]).toMatchObject({
        id: 'M1',
        tipo: 'ingreso',
        categoria: 'ingreso_ordinario',
        palabraClaveCoincidente: 'nomina',
        estado_clasificacion: 'CLASIFICADO',
      });

      // M2: Arriendo -> Gastos esenciales (usando descripción sanitizada)
      expect(clasificados[1]).toMatchObject({
        id: 'M2',
        tipo: 'gasto',
        categoria: 'esenciales',
        palabraClaveCoincidente: 'arriendo',
        estado_clasificacion: 'CLASIFICADO',
      });

      // M3: Mercado supermercado -> Gastos esenciales
      expect(clasificados[2]).toMatchObject({
        id: 'M3',
        tipo: 'gasto',
        categoria: 'esenciales',
        palabraClaveCoincidente: 'supermercado',
        estado_clasificacion: 'CLASIFICADO',
      });

      // M4: Fondo de emergencia -> Colchón de seguridad
      expect(clasificados[3]).toMatchObject({
        id: 'M4',
        tipo: 'gasto',
        categoria: 'ahorro_inversion',
        subcategoria: 'colchon',
        palabraClaveCoincidente: 'fondo de emergencia',
        estado_clasificacion: 'CLASIFICADO',
      });

      // M5: Restaurante -> Disfrute
      expect(clasificados[4]).toMatchObject({
        id: 'M5',
        tipo: 'gasto',
        categoria: 'disfrute',
        palabraClaveCoincidente: 'restaurante',
        estado_clasificacion: 'CLASIFICADO',
      });

      // M6: "Farmacia urgencia" -> Conflicto (farmacia vs urgencia), conserva tipo 'gasto' y queda PENDIENTE
      expect(clasificados[5]).toMatchObject({
        id: 'M6',
        tipo: 'gasto',
        categoria: 'PENDIENTE',
        subcategoria: null,
        palabraClaveCoincidente: null,
        esAmbiguo: true,
        estado_clasificacion: 'PENDIENTE',
      });
      expect(clasificados[5].conflictosDetectados).toEqual(
        expect.arrayContaining([
          expect.stringContaining('farmacia'),
          expect.stringContaining('urgencia'),
        ])
      );

      // Etapa 4: Verificar (4 controles en VERDE)
      const verificacion = verificar(clasificados, resRecibir.declarado);
      expect(verificacion.controles.controlA.estado).toBe('VERDE');
      expect(verificacion.controles.controlA.diferenciaNumerica).toBe(0);
      expect(verificacion.controles.controlB.estado).toBe('VERDE');
      expect(verificacion.controles.controlB.elementosConflicto).toBeUndefined();
      expect(verificacion.controles.controlC.estado).toBe('VERDE');
      expect(verificacion.controles.controlC.diferenciaNumerica).toBe(0);
      expect(verificacion.controles.controlD.estado).toBe('VERDE');
      expect(verificacion.todosValidos).toBe(true);
      expect(verificacion.totalesCalculados.sumaIngresos).toBe(2800000);
      expect(verificacion.totalesCalculados.sumaGastos).toBe(1890000);

      // Etapa 5: Resumir (con M6 aún pendiente)
      const resumenInicial = resumir(clasificados);
      expect(resumenInicial.totalIngresos).toBe(2800000);
      expect(resumenInicial.totalGastos).toBe(1890000);
      expect(resumenInicial.saldoLibre).toBe(910000);
      expect(resumenInicial.desglose.esenciales.monto).toBe(1520000);
      expect(resumenInicial.desglose.esenciales.idsFuente).toEqual(['M2', 'M3']);
      expect(resumenInicial.desglose.colchon.monto).toBe(200000);
      expect(resumenInicial.desglose.colchon.idsFuente).toEqual(['M4']);
      expect(resumenInicial.desglose.disfrute.monto).toBe(85000);
      expect(resumenInicial.desglose.disfrute.idsFuente).toEqual(['M5']);
      expect(resumenInicial.desglose.pendientes.monto).toBe(85000);
      expect(resumenInicial.desglose.pendientes.idsFuente).toEqual(['M6']);
      expect(resumenInicial.desglose.imprevistos.monto).toBe(0);

      // Etapa 6: Validar Aprobación Lote (bloqueado mientras M6 siga PENDIENTE)
      const aprobacionBloqueada = validarAprobacionLote(verificacion, clasificados);
      expect(aprobacionBloqueada.puedeAprobar).toBe(false);
      expect(aprobacionBloqueada.cantidadPendientes).toBe(1);
      expect(aprobacionBloqueada.controlesEnRojo).toHaveLength(0);
      expect(aprobacionBloqueada.motivosBloqueo.some((m) => m.includes('PENDIENTE'))).toBe(true);

      // Resolución manual por la persona: asigna M6 a 'imprevistos'
      const clasificadosResueltos: MovimientoClasificado[] = clasificados.map((mov) =>
        mov.id === 'M6'
          ? {
              ...mov,
              categoria: 'imprevistos',
              esAmbiguo: false,
              estado_clasificacion: 'CLASIFICADO',
            }
          : mov
      );

      const verificacionFinal = verificar(clasificadosResueltos, resRecibir.declarado);
      expect(verificacionFinal.todosValidos).toBe(true);

      const resumenFinal = resumir(clasificadosResueltos);
      expect(resumenFinal.desglose.imprevistos.monto).toBe(85000);
      expect(resumenFinal.desglose.imprevistos.idsFuente).toEqual(['M6']);
      expect(resumenFinal.desglose.pendientes.monto).toBe(0);
      expect(resumenFinal.desglose.pendientes.idsFuente).toEqual([]);

      const aprobacionPermitida = validarAprobacionLote(verificacionFinal, clasificadosResueltos);
      expect(aprobacionPermitida.puedeAprobar).toBe(true);
      expect(aprobacionPermitida.cantidadPendientes).toBe(0);
      expect(aprobacionPermitida.controlesEnRojo).toHaveLength(0);
      expect(aprobacionPermitida.motivosBloqueo).toHaveLength(0);
    });
  });

  // --------------------------------------------------------------------------
  // CASO 2: Duplicado y Omitido (M5 repetido, M6 ausente)
  // --------------------------------------------------------------------------
  describe('CASO 2: Duplicado y Omitido (M5 repite, M6 falta; 6 líneas, 2.8M ingresos, 1.89M gastos)', () => {
    it('Flujo completo E2E: Control A y D en VERDE, Control B y C en ROJO, aprobación bloqueada', () => {
      const resRecibir = recibir(TEXTO_CASO_2_DUPLICADO, DECLARADO_CASO_1);
      expect(resRecibir.errores).toHaveLength(0);
      expect(resRecibir.exitosos).toHaveLength(6);

      const sanitizados = reducirDatos(resRecibir.exitosos);
      expect(sanitizados[1].descripcion).toBe('Arriendo apartamento transferencia cta ***');

      const clasificados = clasificar(sanitizados);
      expect(clasificados.every((m) => m.estado_clasificacion === 'CLASIFICADO')).toBe(true);

      const resultadoVerificacion = verificar(clasificados, resRecibir.declarado);

      // Control A (Cantidad de líneas): VERDE (6 procesadas vs 6 declaradas)
      expect(resultadoVerificacion.controles.controlA.estado).toBe('VERDE');
      expect(resultadoVerificacion.controles.controlA.diferenciaNumerica).toBe(0);

      // Control B («cada ID una vez»): ROJO identificando M5
      expect(resultadoVerificacion.controles.controlB.estado).toBe('ROJO');
      expect(resultadoVerificacion.controles.controlB.elementosConflicto).toContain('M5');

      // Control C («IDs distintos»): ROJO (5 vs 6)
      expect(resultadoVerificacion.controles.controlC.estado).toBe('ROJO');
      expect(resultadoVerificacion.totalesCalculados.idsUnicos).toBe(5);
      expect(resultadoVerificacion.controles.controlC.diferenciaNumerica).toBe(-1);

      // Control D (Sumas monetarias): VERDE (2.8M ingresos, 1.89M gastos)
      expect(resultadoVerificacion.controles.controlD.estado).toBe('VERDE');
      expect(resultadoVerificacion.totalesCalculados.sumaIngresos).toBe(2800000);
      expect(resultadoVerificacion.totalesCalculados.sumaGastos).toBe(1890000);

      expect(resultadoVerificacion.todosValidos).toBe(false);

      // Resumir
      const resumen = resumir(clasificados);
      expect(resumen.totalIngresos).toBe(2800000);
      expect(resumen.totalGastos).toBe(1890000);
      expect(resumen.saldoLibre).toBe(910000);
      expect(resumen.desglose.disfrute.idsFuente).toEqual(['M5', 'M5']);
      expect(resumen.desglose.disfrute.monto).toBe(170000);

      // Validar Aprobación Lote: bloqueada
      const aprobacion = validarAprobacionLote(resultadoVerificacion, clasificados);
      expect(aprobacion.puedeAprobar).toBe(false);
      expect(aprobacion.controlesEnRojo).toEqual(
        expect.arrayContaining([
          expect.stringContaining('Control B'),
          expect.stringContaining('Control C'),
        ])
      );
    });
  });

  // --------------------------------------------------------------------------
  // CASO 3: Séptimo Movimiento (Línea M7 extra no informada en el extracto)
  // --------------------------------------------------------------------------
  describe('CASO 3: Séptimo Movimiento (M7 Cine -30000 agregado con declarado sin cambios)', () => {
    it('Flujo completo E2E: Control B en VERDE; fallan A, C y D; aprobación bloqueada', () => {
      const resRecibir = recibir(TEXTO_CASO_3_SEPTIMO, DECLARADO_CASO_1);
      expect(resRecibir.errores).toHaveLength(0);
      expect(resRecibir.exitosos).toHaveLength(7);
      expect(resRecibir.exitosos[6]).toMatchObject({
        id: 'M7',
        valor: 30000,
        tipoSugerido: 'gasto',
      });

      const sanitizados = reducirDatos(resRecibir.exitosos);
      expect(sanitizados[1].descripcion).toBe('Arriendo apartamento transferencia cta ***');

      const clasificados = clasificar(sanitizados);
      expect(clasificados[5]).toMatchObject({
        id: 'M6',
        tipo: 'gasto',
        categoria: 'PENDIENTE',
        estado_clasificacion: 'PENDIENTE',
      });
      expect(clasificados[6]).toMatchObject({
        id: 'M7',
        tipo: 'gasto',
        categoria: 'disfrute',
        palabraClaveCoincidente: 'cine',
        estado_clasificacion: 'CLASIFICADO',
      });

      const resultadoVerificacion = verificar(clasificados, resRecibir.declarado);

      // Control A (Cantidad de líneas): ROJO (7 vs 6)
      expect(resultadoVerificacion.controles.controlA.estado).toBe('ROJO');
      expect(resultadoVerificacion.totalesCalculados.lineasProcesadas).toBe(7);
      expect(resultadoVerificacion.controles.controlA.diferenciaNumerica).toBe(1);

      // Control B (Unicidad de IDs): VERDE
      expect(resultadoVerificacion.controles.controlB.estado).toBe('VERDE');

      // Control C (IDs distintos): ROJO (7 vs 6)
      expect(resultadoVerificacion.controles.controlC.estado).toBe('ROJO');
      expect(resultadoVerificacion.totalesCalculados.idsUnicos).toBe(7);
      expect(resultadoVerificacion.controles.controlC.diferenciaNumerica).toBe(1);

      // Control D (Sumas exactas): ROJO (gastos 1920000 vs 1890000)
      expect(resultadoVerificacion.controles.controlD.estado).toBe('ROJO');
      expect(resultadoVerificacion.totalesCalculados.sumaIngresos).toBe(2800000);
      expect(resultadoVerificacion.totalesCalculados.sumaGastos).toBe(1920000);
      expect(resultadoVerificacion.controles.controlD.diferenciaNumerica).toBe(30000);
      expect(resultadoVerificacion.controles.controlD.mensaje).toContain('Descuadre en gastos');

      expect(resultadoVerificacion.todosValidos).toBe(false);

      // Resumir
      const resumen = resumir(clasificados);
      expect(resumen.totalIngresos).toBe(2800000);
      expect(resumen.totalGastos).toBe(1920000);
      expect(resumen.saldoLibre).toBe(880000);
      expect(resumen.desglose.disfrute.idsFuente).toEqual(['M5', 'M7']);
      expect(resumen.desglose.disfrute.monto).toBe(115000);

      // Validar Aprobación Lote: bloqueada
      const aprobacion = validarAprobacionLote(resultadoVerificacion, clasificados);
      expect(aprobacion.puedeAprobar).toBe(false);
      expect(aprobacion.cantidadPendientes).toBe(1);
      expect(aprobacion.controlesEnRojo).toEqual(
        expect.arrayContaining([
          expect.stringContaining('Control A'),
          expect.stringContaining('Control C'),
          expect.stringContaining('Control D'),
        ])
      );
    });
  });

  // --------------------------------------------------------------------------
  // CASOS LÍMITE Y ROBUSTEZ («A quién le puede fallar»)
  // --------------------------------------------------------------------------
  describe('Casos Límite y Robustez según REGLAS_NEGOCIO.md', () => {
    it('Tolera espacios en blanco alrededor de campos y separadores tabuladores', () => {
      const textoConTabs = 'TX-01\t2026-11-05\tPago supermercado\t-150000';
      const res = recibir(textoConTabs, { cantidad: 1, ingresos: 0, gastos: 150000 });
      expect(res.errores).toHaveLength(0);
      expect(res.exitosos).toHaveLength(1);
      expect(res.exitosos[0].id).toBe('TX-01');
      expect(res.exitosos[0].valor).toBe(150000);
      expect(res.exitosos[0].tipoSugerido).toBe('gasto');
    });

    it('Maneja correctamente signos +, -, menos Unicode (−), sin signo y rechaza valores inválidos o cero', () => {
      const textoVariado = [
        'S1; 2026-11-01; Nómina; +500000',
        'S2; 2026-11-02; Arriendo; -300000',
        'S3; 2026-11-03; Café; \u221212000',
        'S4; 2026-11-04; Mercado; $45000',
        'S5; 2026-11-05; Monto cero; 0',
        'S6; 2026-11-06; Monto inválido; ABC',
      ].join('\n');

      const res = recibir(textoVariado, { cantidad: 4, ingresos: 500000, gastos: 357000 });
      expect(res.totalLineasLeidas).toBe(6);
      expect(res.exitosos).toHaveLength(4);
      expect(res.errores).toHaveLength(2);

      expect(res.exitosos[0]).toMatchObject({ id: 'S1', valor: 500000, tipoSugerido: 'ingreso' });
      expect(res.exitosos[1]).toMatchObject({ id: 'S2', valor: 300000, tipoSugerido: 'gasto' });
      expect(res.exitosos[2]).toMatchObject({ id: 'S3', valor: 12000, tipoSugerido: 'gasto' });
      expect(res.exitosos[3].id).toBe('S4');
      expect(res.exitosos[3].valor).toBe(45000);
      expect(res.exitosos[3].tipoSugerido).toBeUndefined();
    });

    it('Enmascara cuentas con guiones y secuencias de 6+ dígitos sin alterar códigos cortos (< 6 dígitos)', () => {
      const desc1 = 'Pago ref 123456789 cuota tarjeta';
      const desc2 = 'Transferencia a cta 987654321098 banco';
      const desc3 = 'Arriendo apartamento transferencia cta 000-111222-33';
      const desc4 = 'Compra POS 98342 COM-012';

      expect(sanitizarDescripcion(desc1)).toEqual({
        descripcionSanitizada: 'Pago ref *** cuota tarjeta',
        contieneSecuenciasNumericas: true,
      });
      expect(sanitizarDescripcion(desc2)).toEqual({
        descripcionSanitizada: 'Transferencia a cta *** banco',
        contieneSecuenciasNumericas: true,
      });
      expect(sanitizarDescripcion(desc3)).toEqual({
        descripcionSanitizada: 'Arriendo apartamento transferencia cta ***',
        contieneSecuenciasNumericas: true,
      });
      expect(sanitizarDescripcion(desc4)).toEqual({
        descripcionSanitizada: 'Compra POS 98342 COM-012',
        contieneSecuenciasNumericas: false,
      });
    });

    it('No clasifica de manera fantasma palabras no existentes y respeta tipoSugerido cuando existe', () => {
      const movSinSigno: MovimientoSanitizado = {
        id: 'TX-99',
        fecha: '2026-11-15',
        descripcion: 'POS 98342 COM-012 REDEBAN',
        descripcionOriginal: 'POS 98342 COM-012 REDEBAN',
        valor: 50000,
        lineaOriginal: 1,
        contieneSecuenciasNumericas: false,
      };

      const resSinSigno = clasificarMovimiento(movSinSigno);
      expect(resSinSigno.tipo).toBe('PENDIENTE');
      expect(resSinSigno.categoria).toBe('PENDIENTE');
      expect(resSinSigno.estado_clasificacion).toBe('PENDIENTE');
      expect(resSinSigno.palabraClaveCoincidente).toBeNull();

      const resConSigno = clasificarMovimiento({ ...movSinSigno, tipoSugerido: 'gasto' });
      expect(resConSigno.tipo).toBe('gasto');
      expect(resConSigno.categoria).toBe('PENDIENTE');
      expect(resConSigno.estado_clasificacion).toBe('PENDIENTE');
    });

    it('Prioriza frases compuestas ("fondo de emergencia" sobre "emergencia")', () => {
      const mov: MovimientoSanitizado = {
        id: 'TX-100',
        fecha: '2026-11-15',
        descripcion: 'Aporte mensual al fondo de emergencia familiar',
        descripcionOriginal: 'Aporte mensual al fondo de emergencia familiar',
        valor: 300000,
        lineaOriginal: 1,
        contieneSecuenciasNumericas: false,
      };

      const res = clasificarMovimiento(mov);
      expect(res.categoria).toBe('ahorro_inversion');
      expect(res.subcategoria).toBe('colchon');
      expect(res.palabraClaveCoincidente).toBe('fondo de emergencia');
    });

    it('Genera resumen con trazabilidad exacta id-por-id', () => {
      const lista: MovimientoClasificado[] = [
        {
          id: 'M1',
          fecha: '2026-11-01',
          descripcion: 'Nómina',
          descripcionOriginal: 'Nómina',
          valor: 2000000,
          lineaOriginal: 1,
          contieneSecuenciasNumericas: false,
          tipo: 'ingreso',
          categoria: 'ingreso_ordinario',
          palabraClaveCoincidente: 'nomina',
          esAmbiguo: false,
          estado_clasificacion: 'CLASIFICADO',
        },
        {
          id: 'M2',
          fecha: '2026-11-03',
          descripcion: 'Arriendo',
          descripcionOriginal: 'Arriendo',
          valor: 800000,
          lineaOriginal: 2,
          contieneSecuenciasNumericas: false,
          tipo: 'gasto',
          categoria: 'esenciales',
          palabraClaveCoincidente: 'arriendo',
          esAmbiguo: false,
          estado_clasificacion: 'CLASIFICADO',
        },
        {
          id: 'M4',
          fecha: '2026-11-10',
          descripcion: 'Colchón',
          descripcionOriginal: 'Colchón',
          valor: 200000,
          lineaOriginal: 4,
          contieneSecuenciasNumericas: false,
          tipo: 'gasto',
          categoria: 'ahorro_inversion',
          subcategoria: 'colchon',
          palabraClaveCoincidente: 'colchon',
          esAmbiguo: false,
          estado_clasificacion: 'CLASIFICADO',
        },
      ];

      const resumen = resumir(lista);
      expect(resumen.totalIngresos).toBe(2000000);
      expect(resumen.totalGastos).toBe(1000000);
      expect(resumen.saldoLibre).toBe(1000000);
      expect(resumen.desglose.esenciales.idsFuente).toEqual(['M2']);
      expect(resumen.desglose.colchon.idsFuente).toEqual(['M4']);
    });
  });
});
