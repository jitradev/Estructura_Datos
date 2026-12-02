// The trace exercises of topic 11: Dijkstra and Floyd by hand, as in the paper booklet. The tables
// are simulated here with the same loops as dijkstra.c and floyd.c (ties: the first unvisited one
// by index, and a relaxation only changes something when it is strictly smaller).

import { arcos, Grafo, INF } from '../grafos/catalogo';
import { EjTrazaGrafo } from './tipos';

/** One row of Dijkstra: the vertex visited and dist and pred once its neighbours are relaxed. */
export interface FilaDijkstra {
  visita: number;
  dist: number[];
  pred: number[];
}

export interface SimDijkstra {
  inicio: number[];
  filas: FilaDijkstra[];
  empates: number;
}

export interface SimFloyd {
  partida: number[][];
  /** The matrix after each k, in order. */
  pasos: number[][][];
  pred: number[][];
}

/** The graph of an exercise: «A-B 4» or «S->A 4» with its own vertex names. */
export function grafoDe(ej: EjTrazaGrafo): Grafo {
  const aristas: [number, number, number][] = [];
  let dirigido = false;
  for (const m of ej.aristas.matchAll(/([A-Z])\s*(->|-)\s*([A-Z])\s*(-?\d+)/g)) {
    if (m[2] === '->') dirigido = true;
    aristas.push([ej.nombres.indexOf(m[1]), ej.nombres.indexOf(m[3]), Number(m[4])]);
  }
  return { n: ej.nombres.length, aristas, dirigido, pos: ej.pos };
}

export function simularDijkstra(g: Grafo, org: number): SimDijkstra {
  const w = new Map(arcos(g).map(([u, v, p]) => [u * g.n + v, p]));
  const dist = Array<number>(g.n).fill(INF);
  const pred = Array<number>(g.n).fill(-1);
  const vis = Array(g.n).fill(false);
  dist[org] = 0;
  const inicio = [...dist];
  const filas: FilaDijkstra[] = [];
  let empates = 0;
  for (let c = 0; c < g.n; c++) {
    let u = -1;
    for (let i = 0; i < g.n; i++) if (!vis[i] && (u < 0 || dist[i] < dist[u])) u = i;
    vis[u] = true;
    for (let v = 0; v < g.n; v++) {
      const p = w.get(u * g.n + v);
      if (!p || vis[v] || dist[u] >= INF) continue;
      if (dist[u] + p < dist[v]) {
        dist[v] = dist[u] + p;
        pred[v] = u;
      } else if (dist[u] + p === dist[v]) empates++;
    }
    filas.push({ visita: u, dist: [...dist], pred: [...pred] });
  }
  return { inicio, filas, empates };
}

export function simularFloyd(g: Grafo): SimFloyd {
  const n = g.n;
  const d: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : INF)));
  const pred: number[][] = Array.from({ length: n }, () => Array<number>(n).fill(-1));
  for (const [u, v, w] of arcos(g))
    if (u !== v) {
      d[u][v] = w;
      pred[u][v] = u;
    }
  const partida = d.map((f) => [...f]);
  const pasos: number[][][] = [];
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++)
        if (d[i][k] < INF && d[k][j] < INF && d[i][k] + d[k][j] < d[i][j]) {
          d[i][j] = d[i][k] + d[k][j];
          pred[i][j] = pred[k][j];
        }
    pasos.push(d.map((f) => [...f]));
  }
  return { partida, pasos, pred };
}

/** The path from a to b following pred backwards (a row of pred per origin for Floyd). */
export function caminoPred(pred: (v: number) => number, a: number, b: number): number[] {
  const out = [b];
  for (let v = b, guarda = 0; v !== a && guarda < 50; guarda++) {
    v = pred(v);
    if (v < 0) return [];
    out.unshift(v);
  }
  return out;
}

export interface SimTrazaGrafo {
  g: Grafo;
  dijkstra?: SimDijkstra;
  floyd?: SimFloyd;
  /** The path asked, as indices, and its cost. */
  camino?: { de: number; a: number; vertices: number[]; coste: number };
}

export function simularTrazaGrafo(ej: EjTrazaGrafo): SimTrazaGrafo {
  const g = grafoDe(ej);
  const r: SimTrazaGrafo = { g };
  const idx = (s: string) => ej.nombres.indexOf(s);
  if (ej.alg === 'dijkstra') {
    const sim = simularDijkstra(g, idx(ej.origen ?? ej.nombres[0]));
    r.dijkstra = sim;
    if (ej.camino) {
      const [de, a] = ej.camino.map(idx);
      const ult = sim.filas[sim.filas.length - 1];
      r.camino = { de, a, vertices: caminoPred((v) => ult.pred[v], de, a), coste: ult.dist[a] };
    }
  } else {
    const sim = simularFloyd(g);
    r.floyd = sim;
    if (ej.camino) {
      const [de, a] = ej.camino.map(idx);
      r.camino = { de, a, vertices: caminoPred((v) => sim.pred[de][v], de, a), coste: sim.pasos[g.n - 1][de][a] };
    }
  }
  return r;
}

// ---------------------------------------------------------------- reading what the student writes

const ES_INF = /^(∞|inf|infinito|oo|-|—|−)$/i;

/** A distance: a number, or ∞ (also «inf», «-»). null when it cannot be read. */
export function leerDist(s: string): number | null {
  const t = s.trim();
  if (ES_INF.test(t)) return INF;
  return /^\d+$/.test(t) ? Number(t) : null;
}

/** A Dijkstra cell: «8←D», «8<-D», «8 D», «8D», «0» or «∞». */
export function leerCelda(s: string, nombres: string): { d: number; p: number } | null {
  const t = s.trim().toUpperCase();
  if (ES_INF.test(t) || t === 'INF') return { d: INF, p: -1 };
  const m = t.match(/^(\d+)\s*(?:←|<-|<|,|\(|\s)?\s*([A-Z])?\)?$/);
  if (!m) return null;
  const p = m[2] ? nombres.indexOf(m[2]) : -1;
  if (m[2] && p < 0) return null;
  return { d: Number(m[1]), p };
}

/** A vertex by name; «—», «-» or empty for none (-1). null when it cannot be read. */
export function leerVertice(s: string, nombres: string, vacioEsNinguno = false): number | null {
  const t = s.trim().toUpperCase();
  if (t === '' ? vacioEsNinguno : /^(-|—|−|NADIE|NINGUNO)$/.test(t)) return -1;
  const i = t.length === 1 ? nombres.indexOf(t) : -1;
  return i >= 0 ? i : null;
}

/** «A-C-B-D-F», «A C B D F», «ACBDF». */
export const leerCamino = (s: string, nombres: string): number[] =>
  [...s.toUpperCase()].filter((ch) => nombres.includes(ch)).map((ch) => nombres.indexOf(ch));

export const verDist = (d: number) => (d >= INF ? '∞' : String(d));
export const verCelda = (d: number, p: number, nombres: string) => (d >= INF ? '∞' : p < 0 ? String(d) : `${d}←${nombres[p]}`);
