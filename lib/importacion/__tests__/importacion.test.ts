import { describe, it, expect } from 'vitest';
import {
  recibir,
  reducirDatos,
  clasificar,
  verificar,
  resumir,
  validarAprobacionLote,
} from '../index';

describe('Motor de Importación — Funciones Puras', () => {
  const loteEjemploTexto = [
    '001; 2026-11-05; Pago nomina quincenal cta 1092834752; 1500000',
    '002; 2026-11-08; Aporte a mi fondo de emergencia personal; 200000',
    '003; 2026-11-10; Compra medicamentos farmacia San Jorge; 120000',
    '004; 2026-11-12; Pago urgencia plomeria rotura tubo; 480000',
  ].join('\n');

  const controlDeclarado = {
    cantidad: 4,
    ingresos: 1500000,
    gastos: 800000,
  };

  it('1. RECIBIR: Separa correctamente las líneas por punto y coma', () => {
    const res = recibir(loteEjemploTexto, controlDeclarado);
    expect(res.exitosos).toHaveLength(4);
    expect(res.errores).toHaveLength(0);
    expect(res.totalLineasLeidas).toBe(4);
    expect(res.exitosos[0].id).toBe('001');
    expect(res.exitosos[0].valor).toBe(1500000);
  });

  it('1. RECIBIR: Reporta errores de sintaxis en líneas inválidas sin romper el flujo', () => {
    const textoConError = '001; 2026-11-05; Falta el valor';
    const res = recibir(textoConError, controlDeclarado);
    expect(res.exitosos).toHaveLength(0);
    expect(res.errores).toHaveLength(1);
    expect(res.errores[0].motivo).toContain('4 campos');
  });

  it('2. REDUCIR DATOS: Enmascara secuencias de 6 o más dígitos con ***', () => {
    const resRecibir = recibir(loteEjemploTexto, controlDeclarado);
    const sanitizados = reducirDatos(resRecibir.exitosos);

    const mov1 = sanitizados.find((m) => m.id === '001');
    expect(mov1?.descripcion).toBe('Pago nomina quincenal cta ***');
    expect(mov1?.descripcionOriginal).toBe('Pago nomina quincenal cta 1092834752');
    expect(mov1?.contieneSecuenciasNumericas).toBe(true);

    const mov2 = sanitizados.find((m) => m.id === '002');
    expect(mov2?.contieneSecuenciasNumericas).toBe(false);
  });

  it('3. CLASIFICAR: Asigna tipo, categoría y palabra de respaldo mediante reglas deterministas', () => {
    const resRecibir = recibir(loteEjemploTexto, controlDeclarado);
    const sanitizados = reducirDatos(resRecibir.exitosos);
    const clasificados = clasificar(sanitizados);

    // 001: nomina -> ingreso
    const m1 = clasificados.find((m) => m.id === '001');
    expect(m1?.tipo).toBe('ingreso');
    expect(m1?.palabraClaveCoincidente).toBe('nomina');

    // 002: fondo de emergencia -> colchon en ahorro_inversion
    const m2 = clasificados.find((m) => m.id === '002');
    expect(m2?.tipo).toBe('gasto');
    expect(m2?.categoria).toBe('ahorro_inversion');
    expect(m2?.subcategoria).toBe('colchon');
    expect(m2?.palabraClaveCoincidente).toBe('fondo de emergencia');

    // 003: farmacia -> esenciales
    const m3 = clasificados.find((m) => m.id === '003');
    expect(m3?.tipo).toBe('gasto');
    expect(m3?.categoria).toBe('esenciales');
    expect(m3?.palabraClaveCoincidente).toBe('farmacia');

    // 004: urgencia -> imprevistos
    const m4 = clasificados.find((m) => m.id === '004');
    expect(m4?.tipo).toBe('gasto');
    expect(m4?.categoria).toBe('imprevistos');
    expect(m4?.palabraClaveCoincidente).toBe('urgencia');
  });

  it('3. CLASIFICAR: Marca como PENDIENTE ante conflicto de categorías (ej. farmacia vs urgencia)', () => {
    const textoConflicto = '005; 2026-11-14; Compra urgencia en farmacia de turno; 95000';
    const recibidos = recibir(textoConflicto, { cantidad: 1, ingresos: 0, gastos: 95000 });
    const sanitizados = reducirDatos(recibidos.exitosos);
    const clasificados = clasificar(sanitizados);

    const movConflicto = clasificados[0];
    expect(movConflicto.categoria).toBe('PENDIENTE');
    expect(movConflicto.esAmbiguo).toBe(true);
    expect(movConflicto.conflictosDetectados?.length).toBeGreaterThan(0);
  });

  it('4. VERIFICAR: Valida los 4 controles en VERDE cuando todo cuadra', () => {
    const resRecibir = recibir(loteEjemploTexto, controlDeclarado);
    const sanitizados = reducirDatos(resRecibir.exitosos);
    const clasificados = clasificar(sanitizados);
    const verif = verificar(clasificados, controlDeclarado);

    expect(verif.todosValidos).toBe(true);
    expect(verif.controles.controlA.estado).toBe('VERDE');
    expect(verif.controles.controlB.estado).toBe('VERDE');
    expect(verif.controles.controlC.estado).toBe('VERDE');
    expect(verif.controles.controlD.estado).toBe('VERDE');
  });

  it('4. VERIFICAR: Pone en ROJO Control B ante IDs duplicados', () => {
    const textoIdsDuplicados = [
      '001; 2026-11-05; Pago nomina; 1000000',
      '001; 2026-11-06; Arriendo apto; 500000',
    ].join('\n');
    const recibidos = recibir(textoIdsDuplicados, { cantidad: 2, ingresos: 1000000, gastos: 500000 });
    const sanitizados = reducirDatos(recibidos.exitosos);
    const clasificados = clasificar(sanitizados);
    const verif = verificar(clasificados, { cantidad: 2, ingresos: 1000000, gastos: 500000 });

    expect(verif.controles.controlB.estado).toBe('ROJO');
    expect(verif.controles.controlB.elementosConflicto).toContain('001');
    expect(verif.todosValidos).toBe(false);
  });

  it('4. VERIFICAR: Pone en ROJO Control D ante descuadre de sumas', () => {
    const resRecibir = recibir(loteEjemploTexto, {
      cantidad: 4,
      ingresos: 1500000,
      gastos: 999999, // Descuadre intencional
    });
    const sanitizados = reducirDatos(resRecibir.exitosos);
    const clasificados = clasificar(sanitizados);
    const verif = verificar(clasificados, {
      cantidad: 4,
      ingresos: 1500000,
      gastos: 999999,
    });

    expect(verif.controles.controlD.estado).toBe('ROJO');
    expect(verif.todosValidos).toBe(false);
  });

  it('5. RESUMIR: Agrupa con trazabilidad exacta id-por-id', () => {
    const resRecibir = recibir(loteEjemploTexto, controlDeclarado);
    const sanitizados = reducirDatos(resRecibir.exitosos);
    const clasificados = clasificar(sanitizados);
    const res = resumir(clasificados);

    expect(res.totalIngresos).toBe(1500000);
    expect(res.totalGastos).toBe(800000);
    expect(res.saldoLibre).toBe(700000);

    expect(res.desglose.esenciales.monto).toBe(120000);
    expect(res.desglose.esenciales.idsFuente).toEqual(['003']);

    expect(res.desglose.colchon.monto).toBe(200000);
    expect(res.desglose.colchon.idsFuente).toEqual(['002']);

    expect(res.desglose.imprevistos.monto).toBe(480000);
    expect(res.desglose.imprevistos.idsFuente).toEqual(['004']);
  });

  it('6. VALIDAR APROBACIÓN: Bloquea si hay pendientes o controles en rojo', () => {
    const resRecibir = recibir(loteEjemploTexto, controlDeclarado);
    const sanitizados = reducirDatos(resRecibir.exitosos);
    const clasificados = clasificar(sanitizados);
    const verifValida = verificar(clasificados, controlDeclarado);

    const aprobacion = validarAprobacionLote(verifValida, clasificados);
    expect(aprobacion.puedeAprobar).toBe(true);
    expect(aprobacion.cantidadPendientes).toBe(0);
    expect(aprobacion.motivosBloqueo).toHaveLength(0);

    // Ahora introducimos un pendiente artificial
    clasificados[0].categoria = 'PENDIENTE';
    const bloqueo = validarAprobacionLote(verifValida, clasificados);
    expect(bloqueo.puedeAprobar).toBe(false);
    expect(bloqueo.cantidadPendientes).toBe(1);
    expect(bloqueo.motivosBloqueo.length).toBeGreaterThan(0);
  });
});
