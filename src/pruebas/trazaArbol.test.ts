import { describe, expect, it } from 'vitest';
import { EJERCICIOS_PAPEL } from '../ejercicios/tema8Papel';
import { forma, preorden, responder, simularArbol } from '../ejercicios/trazaArbol';
import { construirArbol, construirAVL, CTX_ARBOL, CTX_AVL, formaDe } from '../arboles/catalogo';
import { ejecutar } from '../interprete/ejecutar';
import { Memoria, Valor } from '../memoria/modelo';

const raiz = (m: Memoria): Valor => {
  const a = m.marcos[0].vars.find((v) => v.nombre === 'arbol')!.valor;
  return a.k === 'ref' && a.r.k === 'obj' ? (m.objetos[a.r.id].campos.raiz as Valor) : { k: 'nulo' };
};

describe('árboles a papel', () => {
  for (const ej of EJERCICIOS_PAPEL) {
    it(`${ej.id} ${ej.titulo}: se simula y cada pregunta tiene respuesta`, () => {
      const sim = simularArbol(ej);
      if (ej.modo === 'abb' || ej.modo === 'avl') expect(sim.pasos.length).toBeGreaterThan(0);
      else expect(sim.inicial).not.toBeNull();
      for (const p of ej.preguntas ?? []) expect(Number.isFinite(responder(sim.final, p))).toBe(true);
      if (ej.forma) expect(forma(sim.inicial)).toBe(ej.forma);
    });
    if (ej.modo === 'abb' || ej.modo === 'avl') {
      it(`${ej.id}: cada paso coincide con Arbol.c ejecutado en el intérprete`, () => {
        const avl = ej.modo === 'avl';
        let m = avl ? construirAVL(ej.inicial ?? []) : construirArbol(ej.inicial ?? []);
        const sim = simularArbol(ej);
        expect(formaDe(m, raiz(m))).toBe(forma(sim.inicial));
        ej.ops!.forEach(({ op, x }, i) => {
          const r = ejecutar(`${op}(arbol, ${x});`, avl ? CTX_AVL : CTX_ARBOL, m, { sinPasos: true, maxPasos: 50000 });
          expect(r.error, r.error?.mensaje).toBeUndefined();
          expect(r.fugas.length).toBe(0);
          m = r.memFinal;
          expect(formaDe(m, raiz(m)), `${op} ${x}`).toBe(forma(sim.pasos[i].arbol));
        });
      });
    }
  }
  it('9-P5 tiene las cuatro rotaciones', () => {
    const sim = simularArbol(EJERCICIOS_PAPEL.find((e) => e.id === '9-P5')!);
    expect(new Set(sim.pasos.flatMap((p) => (p.rotacion ? [p.rotacion.tipo] : [])))).toEqual(new Set(['II', 'ID', 'DI', 'DD']));
  });
  it('reconstruir: preorden e inorden dan un único árbol', () => {
    for (const ej of EJERCICIOS_PAPEL.filter((e) => e.modo === 'reconstruir')) expect(new Set(preorden(simularArbol(ej).inicial)).size).toBe(preorden(simularArbol(ej).inicial).length);
  });
});
