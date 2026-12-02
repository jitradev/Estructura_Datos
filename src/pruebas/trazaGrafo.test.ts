import { describe, expect, it } from 'vitest';
import { INF } from '../grafos/catalogo';
import { tema10 } from '../ejercicios/tema10';
import { leerCamino, leerCelda, leerDist, leerVertice, simularTrazaGrafo, verCelda } from '../ejercicios/trazaGrafo';
import { EjTrazaGrafo } from '../ejercicios/tipos';

const trazas = tema10.ejercicios.filter((e): e is EjTrazaGrafo => e.tipo === 'trazaGrafo');
const de = (id: string) => {
  const ej = trazas.find((e) => e.id === id)!;
  return { ej, sim: simularTrazaGrafo(ej) };
};
/** The rows of a Dijkstra table as the booklet writes them: «A (0)», «4←A»... */
const filas = (id: string) => {
  const { ej, sim } = de(id);
  return sim.dijkstra!.filas.map((f) => [`${ej.nombres[f.visita]} (${f.dist[f.visita] >= INF ? '∞' : f.dist[f.visita]})`, ...f.dist.map((d, j) => verCelda(d, f.pred[j], ej.nombres))].join(' '));
};
/** A matrix as the booklet writes it, row by row, with - for ∞. */
const mat = (m: number[][]) => m.map((f) => f.map((x) => (x >= INF ? '-' : x)).join(' '));

describe('graph trace exercises of the topic 11 paper booklet', () => {
  it('has the ten traces', () => {
    expect(trazas.map((e) => e.id)).toEqual(['11-T1', '11-T2', '11-T3', '11-T4', '11-T5', '11-T6', '11-T7', '11-T8', '11-T9', '11-T10']);
    for (const ej of trazas) expect(ej.pos.length).toBe(ej.nombres.length);
  });

  it('exercise 1', () => {
    expect(filas('11-T1')).toEqual(['A (0) 0 4←A 1←A ∞ ∞', 'C (1) 0 3←C 1←A ∞ 9←C', 'B (3) 0 3←C 1←A 8←B 9←C', 'D (8) 0 3←C 1←A 8←B 9←C', 'E (9) 0 3←C 1←A 8←B 9←C']);
    expect(de('11-T1').sim.dijkstra!.empates).toBe(1);
  });

  it('exercise 2 and its path', () => {
    expect(filas('11-T2')).toEqual([
      'A (0) 0 7←A 2←A ∞ ∞ ∞',
      'C (2) 0 5←C 2←A 11←C 8←C ∞',
      'B (5) 0 5←C 2←A 7←B 8←C ∞',
      'D (7) 0 5←C 2←A 7←B 8←C 12←D',
      'E (8) 0 5←C 2←A 7←B 8←C 12←D',
      'F (12) 0 5←C 2←A 7←B 8←C 12←D',
    ]);
    const { ej, sim } = de('11-T2');
    expect(sim.camino!.vertices.map((v) => ej.nombres[v]).join('-')).toBe('A-C-B-D-F');
    expect(sim.camino!.coste).toBe(12);
    expect(sim.dijkstra!.empates).toBe(2);
  });

  it('exercise 3: D is never reached', () => {
    expect(filas('11-T3')).toEqual([
      'S (0) 0 4←S 1←S ∞ ∞ ∞',
      'B (1) 0 3←B 1←S 8←B ∞ ∞',
      'A (3) 0 3←B 1←S 6←A ∞ ∞',
      'C (6) 0 3←B 1←S 6←A ∞ 8←C',
      'T (8) 0 3←B 1←S 6←A ∞ 8←C',
      'D (∞) 0 3←B 1←S 6←A ∞ 8←C',
    ]);
  });

  it('exercise 4 with two ties', () => {
    expect(filas('11-T4')).toEqual([
      'A (0) 0 2←A 5←A ∞ ∞ ∞ ∞',
      'B (2) 0 2←A 5←A 8←B ∞ ∞ ∞',
      'C (5) 0 2←A 5←A 8←B 9←C ∞ ∞',
      'D (8) 0 2←A 5←A 8←B 9←C 11←D ∞',
      'E (9) 0 2←A 5←A 8←B 9←C 11←D 14←E',
      'F (11) 0 2←A 5←A 8←B 9←C 11←D 13←F',
      'G (13) 0 2←A 5←A 8←B 9←C 11←D 13←F',
    ]);
    expect(de('11-T4').sim.dijkstra!.empates).toBe(2);
  });

  it('exercise 5 from D and its path', () => {
    expect(filas('11-T5')).toEqual([
      'D (0) 3←D 8←D ∞ 0 ∞ ∞ ∞',
      'A (3) 3←D 7←A 12←A 0 ∞ ∞ ∞',
      'B (7) 3←D 7←A 9←B 0 13←B ∞ ∞',
      'C (9) 3←D 7←A 9←B 0 11←C 10←C ∞',
      'F (10) 3←D 7←A 9←B 0 11←C 10←C 12←F',
      'E (11) 3←D 7←A 9←B 0 11←C 10←C 12←F',
      'G (12) 3←D 7←A 9←B 0 11←C 10←C 12←F',
    ]);
    const { ej, sim } = de('11-T5');
    expect(sim.camino!.vertices.map((v) => ej.nombres[v]).join('-')).toBe('D-A-B-C-F-G');
    expect(sim.camino!.coste).toBe(12);
  });

  it('exercise 6', () => {
    const f = de('11-T6').sim.floyd!;
    expect(mat(f.partida)).toEqual(['0 4 6', '- 0 1', '2 - 0']);
    expect(f.pasos.map(mat)).toEqual([
      ['0 4 6', '- 0 1', '2 6 0'],
      ['0 4 5', '- 0 1', '2 6 0'],
      ['0 4 5', '3 0 1', '2 6 0'],
    ]);
  });

  it('exercise 7', () => {
    const f = de('11-T7').sim.floyd!;
    expect(mat(f.partida)).toEqual(['0 3 - 7', '8 0 2 -', '- - 0 1', '2 - - 0']);
    expect(f.pasos.map(mat)).toEqual([
      ['0 3 - 7', '8 0 2 15', '- - 0 1', '2 5 - 0'],
      ['0 3 5 7', '8 0 2 15', '- - 0 1', '2 5 7 0'],
      ['0 3 5 6', '8 0 2 3', '- - 0 1', '2 5 7 0'],
      ['0 3 5 6', '5 0 2 3', '3 6 0 1', '2 5 7 0'],
    ]);
  });

  it('exercise 8, symmetric', () => {
    const f = de('11-T8').sim.floyd!;
    expect(mat(f.partida)).toEqual(['0 5 1 -', '5 0 7 3', '1 7 0 1', '- 3 1 0']);
    expect(f.pasos.map(mat)).toEqual([
      ['0 5 1 -', '5 0 6 3', '1 6 0 1', '- 3 1 0'],
      ['0 5 1 8', '5 0 6 3', '1 6 0 1', '8 3 1 0'],
      ['0 5 1 2', '5 0 6 3', '1 6 0 1', '2 3 1 0'],
      ['0 5 1 2', '5 0 4 3', '1 4 0 1', '2 3 1 0'],
    ]);
  });

  it('exercise 9', () => {
    const f = de('11-T9').sim.floyd!;
    expect(mat(f.partida)).toEqual(['0 2 - - -', '- 0 3 - 6', '- - 0 4 -', '- 2 - 0 1', '5 - - - 0']);
    expect(mat(f.pasos[4])).toEqual(['0 2 5 9 8', '11 0 3 7 6', '10 6 0 4 5', '6 2 5 0 1', '5 7 10 14 0']);
    expect(mat(f.pasos[1])).toEqual(['0 2 5 - 8', '- 0 3 - 6', '- - 0 4 -', '- 2 5 0 1', '5 7 10 - 0']);
  });

  it('exercise 10 with pred and the path', () => {
    const { ej, sim } = de('11-T10');
    const f = sim.floyd!;
    expect(mat(f.partida)).toEqual(['0 9 - 4 -', '- 0 5 - -', '8 - 0 7 -', '- - - 0 5', '5 - - - 0']);
    expect(mat(f.pasos[4])).toEqual(['0 9 14 4 9', '13 0 5 12 17', '8 17 0 7 12', '10 19 24 0 5', '5 14 19 9 0']);
    expect(f.pred.map((r, i) => r.map((p, j) => (i === j ? '—' : ej.nombres[p])).join(' '))).toEqual(['— A B A D', 'C — B C D', 'C A — C D', 'E A B — D', 'E A B A —']);
    expect(sim.camino!.vertices.map((v) => ej.nombres[v]).join('-')).toBe('D-E-A-B-C');
    expect(sim.camino!.coste).toBe(24);
  });

  it('reads what the student writes', () => {
    expect(leerCelda('8←D', 'ABCDE')).toEqual({ d: 8, p: 3 });
    expect(leerCelda('8<-d', 'ABCDE')).toEqual({ d: 8, p: 3 });
    expect(leerCelda('8 D', 'ABCDE')).toEqual({ d: 8, p: 3 });
    expect(leerCelda('0', 'ABCDE')).toEqual({ d: 0, p: -1 });
    expect(leerCelda('∞', 'ABCDE')).toEqual({ d: INF, p: -1 });
    expect(leerCelda('inf', 'ABCDE')).toEqual({ d: INF, p: -1 });
    expect(leerCelda('8←Z', 'ABCDE')).toBeNull();
    expect(leerDist('-')).toBe(INF);
    expect(leerDist('15')).toBe(15);
    expect(leerVertice('c', 'ABCDE')).toBe(2);
    expect(leerVertice('—', 'ABCDE')).toBe(-1);
    expect(leerCamino('D-E-A-B-C', 'ABCDE')).toEqual([3, 4, 0, 1, 2]);
  });
});
