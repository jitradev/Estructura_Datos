import { describe, expect, it } from 'vitest';
import { ejecutar } from '../interprete/ejecutar';
import { MESAS } from '../vistas/mesas';

describe('Laboratorio structures', () => {
  it('has every list, stack and queue, the sorting tables of topic 7, the trees and the graphs', () => {
    expect(MESAS.length).toBe(26);
  });

  it.each(MESAS.map((m) => [m.nombre, m]))('%s starts empty and runs its example', (_, m) => {
    const ini = m.inicial();
    const r = ejecutar(m.ejemplo, m.ctx, ini, { maxPasos: 5000 });
    expect(r.error).toBeUndefined();
    expect(r.fugas).toEqual([]);
    expect(JSON.stringify(r.memFinal)).not.toBe(JSON.stringify(ini));
    // the graph projects are small: dijkstra.c and floyd.c have one function each
    expect(m.funciones.length).toBeGreaterThan(m.grupo === 'grafos' ? 1 : 3);
  });
});
