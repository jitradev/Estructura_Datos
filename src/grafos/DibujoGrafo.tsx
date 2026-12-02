// Drawing of a graph (topics 10 and 11) with the same convention as the rest of the app: red for
// what changes in this step, grey dashed for what has just stopped counting, a freed node crossed
// out and amber for what nobody reaches.
//
// On the left, the graph itself, read from memory (the adjacency matrix, the adjacency lists or,
// for Floyd, the edges of the exercise), with what the algorithm is doing on it: the visited
// vertices shaded, the current one (u) in red, the ones waiting in the queue or in the stack of
// calls, the edge being looked at and, for Dijkstra, each dist under its vertex and the tree of
// pred. On the right, how memory keeps it: the matrices as tables and the lists as chains of nodes,
// then the int arrays (visitado, dist, pred, cola...) and the variables of each call.

import { useId } from 'react';
import { alcanzables } from '../memoria/comparar';
import { Contexto, Marco, Memoria, mismoValor, Objeto, TIPO_ARRAY, Valor } from '../memoria/modelo';
import { Grafo, INF, letra } from './catalogo';

const R = 17; // vertex radius
const U = 92; // one unit of position, in px
const M = 30; // margin

type Celdas = Valor[];

const int = (v: Valor | undefined): number | null => (v && v.k === 'int' ? v.v : null);

/** Int variables whose value is a vertex: shown with its letter too. */
const VERTICES = new Set(['u', 'v', 'w', 'x', 'y', 'a', 'b', 'org', 'inicio', 'desde', 'dst', 'mejor', 'origen', 'destino', 'sala', 'vecino']);
/** Arrays whose values are vertices (by index otherwise). */
const DE_VERTICES = /^(cola|camino|orden|pila|pred)/;

const matrices = (m: Memoria) =>
  Object.values(m.objetos)
    .filter((o) => o.tipo === TIPO_ARRAY && o.cols)
    .sort((a, b) => a.id - b.id);
const vectores = (m: Memoria) =>
  Object.values(m.objetos)
    .filter((o) => o.tipo === TIPO_ARRAY && !o.cols)
    .sort((a, b) => a.id - b.id);
const listasAdy = (m: Memoria) =>
  Object.values(m.objetos)
    .filter((o) => o.tipo === 'ListaAdy')
    .sort((a, b) => a.id - b.id);
const celdas = (o: Objeto) => Object.values(o.campos)[0] as Celdas;

/** The array a variable of a frame points to, by name, from the top frame down. */
function arrayVisible(m: Memoria, nombres: string[]): { o: Objeto; marco: number } | null {
  for (let i = m.marcos.length - 1; i >= 0; i--)
    for (const v of m.marcos[i].vars)
      if (nombres.includes(v.nombre) && v.valor.k === 'ref' && v.valor.r.k === 'elem') {
        const o = m.objetos[v.valor.r.id];
        if (o && !o.cols) return { o, marco: i };
      }
  return null;
}

const intVar = (mc: Marco | undefined, nombre: string): number | null => int(mc?.vars.find((v) => v.nombre === nombre)?.valor);

// ---------------------------------------------------------------- the graph read from memory

interface Fuente {
  clave: string;
  titulo: string;
  /** u -> v with weight; for an undirected graph both arcs are there. */
  arcos: Map<string, number>;
}

/** Nodes of a list, from its head, stopping at a freed one or a cycle. */
function cadena(m: Memoria, v: Valor): Objeto[] {
  const out: Objeto[] = [];
  const vistos = new Set<number>();
  let x = v;
  while (x.k === 'ref' && x.r.k === 'obj' && !vistos.has(x.r.id) && out.length < 40) {
    const o = m.objetos[x.r.id];
    if (!o) break;
    vistos.add(o.id);
    out.push(o);
    if (o.liberado) break;
    x = o.campos.sig as Valor;
  }
  return out;
}

function fuentes(m: Memoria, ctx: Contexto, n: number): Fuente[] {
  const out: Fuente[] = [];
  for (const o of listasAdy(m)) {
    if (o.liberado) continue;
    const arcos = new Map<string, number>();
    (o.campos.cabeza as Celdas).forEach((c, u) => {
      for (const nodo of cadena(m, c)) {
        const w = int(nodo.campos.vertice as Valor);
        if (!nodo.liberado && w !== null && w >= 0 && w < n) arcos.set(`${u}-${w}`, int(nodo.campos.peso as Valor) ?? 1);
      }
    });
    out.push({ clave: `l${o.id}`, titulo: (o.nombre ?? 'grafo').replace(/^\*/, ''), arcos });
  }
  for (const o of matrices(m)) {
    // dist and pred are results, not graphs
    if (/^(dist|pred|alc|d$)/.test(o.nombre ?? '')) continue;
    const arcos = new Map<string, number>();
    const cs = celdas(o);
    const c = o.cols!;
    cs.forEach((v, k) => {
      const x = int(v);
      if (x && x < INF && Math.floor(k / c) !== k % c) arcos.set(`${Math.floor(k / c)}-${k % c}`, x);
    });
    out.push({ clave: `m${o.id}`, titulo: o.nombre ?? 'adj', arcos });
  }
  if (!out.length && ctx.tipoGrafo?.aristas) {
    const arcos = new Map<string, number>();
    for (const [u, v, w] of ctx.tipoGrafo.aristas) {
      arcos.set(`${u}-${v}`, w);
      if (!ctx.tipoGrafo.dirigido) arcos.set(`${v}-${u}`, w);
    }
    out.push({ clave: 'ctx', titulo: 'grafo', arcos });
  }
  return out;
}

/** Positions in px: the ones of the context, or a circle. */
function posiciones(ctx: Contexto, n: number): { pos: [number, number][]; ancho: number; alto: number } {
  return posicionesDe(ctx.tipoGrafo?.pos, n);
}

function posicionesDe(dadas: [number, number][] | undefined, n: number): { pos: [number, number][]; ancho: number; alto: number } {
  let p = dadas;
  if (!p || p.length < n) p = Array.from({ length: n }, (_, i) => [1.3 + 1.3 * Math.sin((2 * Math.PI * i) / n), 1.3 - 1.3 * Math.cos((2 * Math.PI * i) / n)] as [number, number]);
  const xs = p.slice(0, n).map((q) => q[0]);
  const ys = p.slice(0, n).map((q) => q[1]);
  const x0 = Math.min(...xs);
  const y0 = Math.min(...ys);
  const pos = p.slice(0, n).map(([x, y]) => [M + (x - x0) * U, M + (y - y0) * U] as [number, number]);
  return { pos, ancho: 2 * M + (Math.max(...xs) - x0) * U, alto: 2 * M + (Math.max(...ys) - y0) * U + 12 };
}

// ---------------------------------------------------------------- what the algorithm is doing

interface Estado {
  visitados: Set<number>;
  enCola: Set<number>;
  enPila: Set<number>;
  actual: number | null;
  /** Edge being looked at: u -> w. */
  mirando: [number, number] | null;
  dist: (number | null)[] | null;
  distPrev: (number | null)[] | null;
  pred: (number | null)[] | null;
}

function estado(m: Memoria, prev: Memoria | undefined, n: number): Estado {
  const top = m.marcos[m.marcos.length - 1];
  const enRango = (x: number | null): x is number => x !== null && x >= 0 && x < n;
  const vals = (o: Objeto | undefined) => (o ? celdas(o).map(int) : null);

  const vis = arrayVisible(m, ['visitado', 'vis']);
  const visitados = new Set<number>();
  vis && celdas(vis.o).forEach((c, i) => int(c) && visitados.add(i));

  const enCola = new Set<number>();
  for (let i = m.marcos.length - 1; i >= 0; i--) {
    const mc = m.marcos[i];
    const c = mc.vars.find((v) => v.nombre === 'cola');
    const ini = intVar(mc, 'ini');
    const fin = intVar(mc, 'fin');
    if (c && c.valor.k === 'ref' && c.valor.r.k === 'elem' && ini !== null && fin !== null) {
      const cs = m.objetos[c.valor.r.id] ? celdas(m.objetos[c.valor.r.id]) : [];
      for (let k = ini; k < fin && k < cs.length; k++) {
        const x = int(cs[k]);
        if (enRango(x)) enCola.add(x);
      }
      break;
    }
  }

  const enPila = new Set<number>();
  m.marcos.forEach((mc, i) => {
    if (i === 0 || i === m.marcos.length - 1 || !/^dfs/.test(mc.funcion)) return;
    const u = intVar(mc, 'u');
    if (enRango(u)) enPila.add(u);
  });

  const u = intVar(top, 'u');
  const actual = enRango(u) ? u : null;
  let mirando: [number, number] | null = null;
  if (actual !== null) {
    const p = top.vars.find((v) => v.nombre === 'p')?.valor;
    const nodo = p && p.k === 'ref' && p.r.k === 'obj' ? m.objetos[p.r.id] : undefined;
    const w = nodo?.tipo === 'Nodo' && !nodo.liberado ? int(nodo.campos.vertice as Valor) : intVar(top, 'v');
    if (enRango(w)) mirando = [actual, w];
  }

  const d = arrayVisible(m, ['dist']);
  const dPrev = prev && d ? prev.objetos[d.o.id] : undefined;
  const pr = arrayVisible(m, ['pred']);
  return { visitados, enCola, enPila, actual, mirando, dist: vals(d?.o), distPrev: vals(dPrev), pred: vals(pr?.o) };
}

// ---------------------------------------------------------------- the picture

function Dibujo({ f, fPrev, pos, ancho, alto, n, dirigido, est, mostrarPesos, nombres }: { f: Fuente; fPrev?: Fuente; pos: [number, number][]; ancho: number; alto: number; n: number; dirigido: boolean; est: Estado; mostrarPesos: boolean; nombres?: string }) {
  const uid = useId().replace(/:/g, '');
  const arcos = [...f.arcos.entries()].map(([k, w]) => [...k.split('-').map(Number), w] as [number, number, number]);
  const quitados = fPrev ? [...fPrev.arcos.keys()].filter((k) => !f.arcos.has(k)).map((k) => k.split('-').map(Number) as [number, number]) : [];
  const simetrico = !dirigido && arcos.every(([u, v, w]) => f.arcos.get(`${v}-${u}`) === w);
  const tree = new Set<string>();
  est.pred?.forEach((p, v) => p !== null && p >= 0 && p < n && tree.add(`${p}-${v}`));

  const lineas: { d: string; clase: string; clave: string; etiqueta?: { x: number; y: number; t: string }; flecha: boolean }[] = [];
  const trazo = (u: number, v: number, w: number | null, clase: string, clave: string) => {
    const [x1, y1] = pos[u];
    const [x2, y2] = pos[v];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    // a pair of opposite arcs: each one bends to its side
    const curva = !simetrico && f.arcos.has(`${v}-${u}`) ? 16 : 0;
    const sx = x1 + ux * R;
    const sy = y1 + uy * R;
    const ex = x2 - ux * (R + (simetrico ? 0 : 3));
    const ey = y2 - uy * (R + (simetrico ? 0 : 3));
    const mx = (sx + ex) / 2 - uy * curva;
    const my = (sy + ey) / 2 + ux * curva;
    const d = curva ? `M${sx} ${sy} Q${mx} ${my} ${ex} ${ey}` : `M${sx} ${sy} L${ex} ${ey}`;
    const lx = (sx + ex) / 2 - uy * (curva ? curva * 0.6 + 10 : 10);
    const ly = (sy + ey) / 2 + ux * (curva ? curva * 0.6 + 10 : 10);
    lineas.push({ d, clase, clave, flecha: !simetrico, etiqueta: w !== null && mostrarPesos ? { x: lx, y: ly + 4, t: String(w) } : undefined });
  };
  const visto = new Set<string>();
  for (const [u, v, w] of arcos) {
    if (simetrico && visto.has(`${v}-${u}`)) continue;
    visto.add(`${u}-${v}`);
    const nuevo = fPrev && fPrev.arcos.get(`${u}-${v}`) !== w;
    const mira = est.mirando && ((est.mirando[0] === u && est.mirando[1] === v) || (simetrico && est.mirando[0] === v && est.mirando[1] === u));
    const arbol = tree.has(`${u}-${v}`) || (simetrico && tree.has(`${v}-${u}`));
    trazo(u, v, w, `arista ${nuevo ? 'rojo' : ''} ${mira ? 'mirando' : ''} ${arbol ? 'arbol' : ''}`, `${u}-${v}`);
  }
  for (const [u, v] of quitados) if (!(simetrico && f.arcos.has(`${v}-${u}`))) trazo(u, v, null, 'arista quitada', `q${u}-${v}`);

  return (
    <svg className="dibujo grafo-svg" viewBox={`0 0 ${ancho} ${alto}`} style={{ maxWidth: ancho * 1.2 }} role="img" aria-label={`El grafo ${f.titulo}: ${arcos.length} arcos`}>
      <defs>
        {['tinta', 'rojo', 'mirando', 'gris'].map((t) => (
          <marker key={t} id={`${uid}-${t}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" className={`punta-${t === 'mirando' ? 'rojo' : t}`} />
          </marker>
        ))}
      </defs>
      {lineas.map((l) => (
        <g key={l.clave}>
          <path d={l.d} className={l.clase} markerEnd={l.flecha ? `url(#${uid}-${/rojo/.test(l.clase) ? 'rojo' : /mirando/.test(l.clase) ? 'mirando' : /quitada/.test(l.clase) ? 'gris' : 'tinta'})` : undefined} />
          {l.etiqueta && (
            <text x={l.etiqueta.x} y={l.etiqueta.y} className={`peso-arista ${/rojo/.test(l.clase) ? 'rojo' : ''}`}>
              {l.etiqueta.t}
            </text>
          )}
        </g>
      ))}
      {pos.map(([x, y], i) => {
        const clase = [est.visitados.has(i) && 'visitado', est.enCola.has(i) && 'en-cola', est.enPila.has(i) && 'en-pila', est.actual === i && 'actual'].filter(Boolean).join(' ');
        const d = est.dist?.[i];
        const dPrev = est.distPrev?.[i];
        return (
          <g key={i} className={`vertice ${clase}`}>
            <circle cx={x} cy={y} r={R} />
            <text x={x} y={y + 5}>
              {nombres?.[i] ?? letra(i)}
            </text>
            {est.dist && (
              <text x={x + R + 3} y={y - R + 4} className={`dist-vertice ${est.distPrev && dPrev !== d ? 'rojo' : ''}`}>
                {d === null || d === undefined ? '?' : d >= INF ? '∞' : d}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

const SIN_ESTADO: Estado = { visitados: new Set(), enCola: new Set(), enPila: new Set(), actual: null, mirando: null, dist: null, distPrev: null, pred: null };

/** A graph as it is, with its weights, for the statement of an exercise. */
export function GrafoFijo({ g, nombres }: { g: Grafo; nombres?: string }) {
  const { pos, ancho, alto } = posicionesDe(g.pos, g.n);
  const arcosG = new Map<string, number>();
  for (const [u, v, w] of g.aristas) {
    arcosG.set(`${u}-${v}`, w);
    if (!g.dirigido) arcosG.set(`${v}-${u}`, w);
  }
  return <Dibujo f={{ clave: 'g', titulo: 'grafo', arcos: arcosG }} pos={pos} ancho={ancho} alto={alto} n={g.n} dirigido={g.dirigido} est={SIN_ESTADO} mostrarPesos nombres={nombres} />;
}

// ---------------------------------------------------------------- how memory keeps it

const verCelda = (v: Valor, deVertices: boolean, inf: boolean): string => {
  if (v.k === 'basura') return '?';
  if (v.k !== 'int') return '·';
  if (inf && v.v >= INF) return '∞';
  if (deVertices) return v.v === -1 ? '−' : v.v >= 0 && v.v < 26 ? letra(v.v) : String(v.v);
  return String(v.v);
};

function Matriz({ o, prev, est, top }: { o: Objeto; prev?: Objeto; est: Estado; top: Marco }) {
  const c = o.cols!;
  const cs = celdas(o);
  const filas = cs.length / c;
  const ps = prev ? celdas(prev) : null;
  const pred = /^pred/.test(o.nombre ?? '');
  // the cell the loops are on: [u][v] or [i][j]
  let fi: number | null = null;
  let co: number | null = null;
  for (const [a, b] of [
    ['i', 'j'],
    ['u', 'v'],
  ]) {
    const x = intVar(top, a);
    const y = intVar(top, b);
    if (x !== null && y !== null && x >= 0 && x < filas && y >= 0 && y < c) {
      fi = x;
      co = y;
      break;
    }
  }
  const k = intVar(top, 'k');
  return (
    <div className="matriz-grafo">
      <span className="vector-nombre mono">{o.nombre}</span>
      <table className="tabla-matriz">
        <thead>
          <tr>
            <th />
            {Array.from({ length: c }, (_, j) => (
              <th key={j} className={co === j || k === j ? 'marcada' : ''}>
                {letra(j)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: filas }, (_, i) => (
            <tr key={i}>
              <th className={fi === i || (est.actual === i && fi === null) || k === i ? 'marcada' : ''}>{letra(i)}</th>
              {Array.from({ length: c }, (_, j) => {
                const v = cs[i * c + j];
                const antes = ps?.[i * c + j];
                const cambia = !!antes && !mismoValor(antes, v);
                const aqui = fi === i && co === j;
                return (
                  <td key={j} className={`${cambia ? 'cambia' : ''} ${aqui ? 'aqui' : ''} ${v.k === 'int' && v.v && !pred && v.v < INF ? 'lleno' : ''} ${v.k === 'basura' ? 'basura' : ''}`}>
                    {verCelda(v, pred, true)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface Etiqueta {
  nombre: string;
  local: boolean;
  cambia: boolean;
}

function Listas({ o, m, prev, etiquetas, vivos, pesos }: { o: Objeto; m: Memoria; prev?: Memoria; etiquetas: Map<string, Etiqueta[]>; vivos: Set<number>; pesos: boolean }) {
  const cab = o.campos.cabeza as Celdas;
  const cabPrev = prev?.objetos[o.id]?.campos.cabeza as Celdas | undefined;
  return (
    <div className={`listas-ady ${o.liberado ? 'liberada' : ''}`}>
      <span className="vector-nombre mono">{(o.nombre ?? 'g').replace(/^\*/, '')}</span>
      <div className="listas-filas">
        {cab.map((c, u) => {
          const nodos = cadena(m, c);
          const cambia = !!cabPrev && !mismoValor(cabPrev[u], c);
          const et = etiquetas.get(`e${o.id}:${u}`);
          return (
            <div key={u} className="lista-fila">
              <span className={`cabeza-celda mono ${cambia ? 'cambia' : ''}`}>
                {et && <Etiquetas et={et} />}
                cabeza[{letra(u)}]
              </span>
              <Cadena nodos={nodos} inicio={c} prev={prev} etiquetas={etiquetas} vivos={vivos} pesos={pesos} cambiaInicio={cambia} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Etiquetas({ et }: { et: Etiqueta[] }) {
  return (
    <span className="etiquetas-nodo mono">
      {et.map((e, i) => (
        <span key={e.nombre + i} className={`${e.local ? 'local' : ''} ${e.cambia ? 'rojo' : ''}`}>
          {i > 0 ? ', ' : ''}
          {e.nombre}
        </span>
      ))}
      <span aria-hidden>↓</span>
    </span>
  );
}

function Cadena({ nodos, inicio, prev, etiquetas, vivos, pesos, cambiaInicio }: { nodos: Objeto[]; inicio: Valor; prev?: Memoria; etiquetas: Map<string, Etiqueta[]>; vivos: Set<number>; pesos: boolean; cambiaInicio: boolean }) {
  const ultimo = nodos[nodos.length - 1];
  const final = ultimo ? (ultimo.liberado ? null : (ultimo.campos.sig as Valor)) : inicio;
  return (
    <span className="cadena">
      {nodos.map((nd, k) => {
        const po = prev?.objetos[nd.id];
        const nuevo = !!prev && !po;
        const cv = !!po && !mismoValor(po.campos.vertice as Valor, nd.campos.vertice as Valor);
        const cp = !!po && !mismoValor(po.campos.peso as Valor, nd.campos.peso as Valor);
        const cs = !!po && !mismoValor(po.campos.sig as Valor, nd.campos.sig as Valor);
        const fuga = nd.heap && !nd.liberado && !vivos.has(nd.id);
        const et = etiquetas.get(`o${nd.id}`);
        const etSig = etiquetas.get(`c${nd.id}`);
        const flecha = k === 0 ? cambiaInicio : !!prev && !mismoValor((prev.objetos[nodos[k - 1].id]?.campos.sig as Valor) ?? { k: 'basura' }, nodos[k - 1].campos.sig as Valor);
        return (
          <span key={nd.id} className="eslabon">
            <span className={`flecha-lista ${flecha ? 'rojo' : ''}`} aria-hidden>
              →
            </span>
            <span className={`nodo-lista mono ${nd.liberado ? 'liberado' : ''} ${nuevo ? 'nuevo' : ''} ${fuga ? 'fuga' : ''}`}>
              {et && <Etiquetas et={et} />}
              <b className={cv ? 'rojo' : ''}>{verCelda(nd.campos.vertice as Valor, true, false)}</b>
              {pesos && <i className={cp ? 'rojo' : ''}>{verCelda(nd.campos.peso as Valor, false, false)}</i>}
              <em className={cs ? 'rojo' : ''}>
                {etSig && <Etiquetas et={etSig} />}
                {(nd.campos.sig as Valor).k === 'basura' ? '?' : '•'}
              </em>
              {nd.liberado && <small className="nota-liberado">liberado</small>}
            </span>
          </span>
        );
      })}
      {final && final.k === 'nulo' && (
        <span className="eslabon">
          <span className="flecha-lista" aria-hidden>
            →
          </span>
          <span className="nulo-lista mono">NULL</span>
        </span>
      )}
      {final && final.k === 'basura' && <span className="nulo-lista mono">?</span>}
    </span>
  );
}

function Vector({ o, prev, n }: { o: Objeto; prev?: Objeto; n: number }) {
  const cs = celdas(o);
  const ps = prev ? celdas(prev) : null;
  const nombre = o.nombre ?? '';
  const deVertices = DE_VERTICES.test(nombre);
  // indexed by vertex (visitado, dist, pred) or by position (cola)
  const porVertice = cs.length === n && !/^(cola|camino|orden|pila)/.test(nombre);
  return (
    <div className="vector-fila">
      <span className="vector-nombre mono">{nombre}</span>
      <div className="vector-celdas" role="img" aria-label={`${nombre} = [${cs.map((c) => verCelda(c, deVertices, true)).join(', ')}]`}>
        {cs.map((c, i) => {
          const antes = ps?.[i];
          const cambia = !!antes && !mismoValor(antes, c);
          return (
            <span key={i} className={`vector-celda ${cambia ? 'cambia' : ''} ${c.k === 'basura' ? 'basura' : ''}`}>
              <b>{verCelda(c, deVertices, true)}</b>
              <small>{porVertice ? letra(i) : i}</small>
            </span>
          );
        })}
      </div>
    </div>
  );
}

const verVar = (v: Valor, m: Memoria, nombre: string): string => {
  if (v.k === 'int') return VERTICES.has(nombre) && v.v >= 0 && v.v < 26 ? `${v.v} (${letra(v.v)})` : v.v >= INF ? `${v.v} (INF)` : String(v.v);
  if (v.k === 'nulo') return 'NULL';
  if (v.k === 'basura') return '?';
  const r = v.r;
  if (r.k === 'obj') {
    const o = m.objetos[r.id];
    if (!o) return '→ ?';
    if (o.tipo === 'Nodo') return `→ nodo ${verCelda(o.campos.vertice as Valor, true, false)}${o.liberado ? ' (liberado)' : ''}`;
    return o.tipo === 'ListaAdy' ? '→ el grafo (ListaAdy)' : `→ ${o.nombre ?? o.tipo}`;
  }
  if (r.k === 'mat') return `→ ${m.objetos[r.id]?.nombre ?? 'matriz'}`;
  if (r.k === 'elem') {
    const o = m.objetos[r.id];
    if (!o) return '→ un array que ya no existe';
    if (o.tipo === 'ListaAdy') return `→ &cabeza[${letra(r.i)}]`;
    if (o.cols) return `→ fila ${letra(Math.floor(r.i / o.cols))} de ${o.nombre}`;
    return r.i === 0 ? `→ ${o.nombre}` : `→ &${o.nombre}[${r.i}]`;
  }
  if (r.k === 'campo') return `→ &(nodo ${verCelda(m.objetos[r.id]?.campos.vertice as Valor, true, false)})->${r.campo}`;
  return `→ &${r.nombre}`;
};

function llamadaTexto(m: Memoria, i: number): string {
  const mc = m.marcos[i];
  const a = mc.vars.find((v) => v.valor.k === 'int' && VERTICES.has(v.nombre));
  return `${mc.funcion}(${a && a.valor.k === 'int' && a.valor.v >= 0 && a.valor.v < 26 ? letra(a.valor.v) : '…'})`;
}

// ---------------------------------------------------------------- component

export function DibujoGrafo({ mem, prev, ctx, titulo, compacto = false }: { mem: Memoria; prev?: Memoria; ctx: Contexto; titulo?: string; compacto?: boolean }) {
  const ms = matrices(mem);
  const n = ctx.constantes?.N ?? ms[0]?.cols ?? 6;
  const { pos, ancho, alto } = posiciones(ctx, n);
  const fs = fuentes(mem, ctx, n);
  const fsPrev = prev ? fuentes(prev, ctx, n) : [];
  const est = estado(mem, prev, n);
  const vivos = alcanzables(
    mem,
    mem.marcos.map((_, i) => i),
  );
  const top = mem.marcos[mem.marcos.length - 1];
  const dirigido = !!ctx.tipoGrafo?.dirigido;
  const mostrarPesos = fs.some((f) => [...f.arcos.values()].some((w) => w !== 1));

  // tags of the pointer variables of main and of the running call
  const etiquetas = new Map<string, Etiqueta[]>();
  const visibles = mem.marcos.length > 1 ? [0, mem.marcos.length - 1] : [0];
  for (const i of visibles)
    for (const v of mem.marcos[i].vars) {
      if (v.valor.k !== 'ref') continue;
      const r = v.valor.r;
      const clave = r.k === 'obj' && mem.objetos[r.id]?.tipo === 'Nodo' ? `o${r.id}` : r.k === 'elem' && mem.objetos[r.id]?.tipo === 'ListaAdy' ? `e${r.id}:${r.i}` : r.k === 'campo' && r.campo === 'sig' ? `c${r.id}` : null;
      if (!clave) continue;
      const antes = prev?.marcos[i]?.vars.find((x) => x.nombre === v.nombre)?.valor;
      (etiquetas.get(clave) ?? etiquetas.set(clave, []).get(clave)!).push({ nombre: v.nombre, local: i > 0, cambia: !!prev && (!antes || !mismoValor(antes, v.valor)) });
    }

  // nodes that are in no list: a new one before linking it, a freed one, a lost one
  const enListas = new Set<number>();
  for (const o of listasAdy(mem)) for (const c of o.campos.cabeza as Celdas) cadena(mem, c).forEach((x) => enListas.add(x.id));
  const sueltos = Object.values(mem.objetos).filter((o) => o.tipo === 'Nodo' && !enListas.has(o.id) && !(o.liberado && prev?.objetos[o.id]?.liberado));
  const pesosEnNodos = Object.values(mem.objetos).some((o) => o.tipo === 'Nodo' && int(o.campos.peso as Valor) !== 1 && (o.campos.peso as Valor).k === 'int');

  const llamadas = mem.marcos.slice(1).map((_, k) => llamadaTexto(mem, k + 1));
  const vs = vectores(mem);

  return (
    <div className={`dibujo-grafo ${compacto ? 'compacto' : ''}`} aria-label={titulo}>
      {!compacto && llamadas.length > 0 && (
        <p className="pila-llamadas" aria-label="Llamadas en curso">
          <span className="pila-etiqueta">Llamadas</span>
          {(llamadas.length > 7 ? [...llamadas.slice(0, 2), '…', ...llamadas.slice(-4)] : llamadas).map((t, i, xs) => (
            <span key={i} className={i === xs.length - 1 ? 'en-curso' : ''}>
              {t}
            </span>
          ))}
        </p>
      )}
      <div className="grafo-paneles">
        {fs.slice(0, 2).map((f) => (
          <figure key={f.clave} className="grafo-figura">
            <Dibujo f={f} fPrev={fsPrev.find((x) => x.clave === f.clave)} pos={pos} ancho={ancho} alto={alto} n={n} dirigido={dirigido} est={est} mostrarPesos={mostrarPesos} />
            {fs.length > 1 && <figcaption className="mono">{f.titulo}</figcaption>}
          </figure>
        ))}
        <div className="grafo-memoria">
          {listasAdy(mem).map((o) => (
            <Listas key={o.id} o={o} m={mem} prev={prev} etiquetas={etiquetas} vivos={vivos} pesos={pesosEnNodos} />
          ))}
          {sueltos.length > 0 && (
            <div className="lista-fila sueltos">
              <span className="cabeza-celda mono sin-borde">fuera de las listas</span>
              <span className="cadena">
                {sueltos.map((nd) => (
                  <Cadena key={nd.id} nodos={[nd]} inicio={{ k: 'nulo' }} prev={prev} etiquetas={etiquetas} vivos={vivos} pesos={pesosEnNodos} cambiaInicio={false} />
                ))}
              </span>
            </div>
          )}
          {ms.map((o) => (
            <Matriz key={o.id} o={o} prev={prev?.objetos[o.id]} est={est} top={top} />
          ))}
        </div>
      </div>
      {!compacto && vs.length > 0 && (
        <div className="dibujo-vector grafo-vectores">
          {vs.map((o) => (
            <Vector key={o.id} o={o} prev={prev?.objetos[o.id]} n={n} />
          ))}
        </div>
      )}
      {!compacto && (
        <div className="vector-marcos">
          {mem.marcos.map((mc, k) => {
            const previo = prev?.marcos[k]?.funcion === mc.funcion ? prev.marcos[k] : undefined;
            const vars = mc.vars.filter((v) => !v.array);
            return (
              <div key={k} className={`vector-marco ${k === mem.marcos.length - 1 ? 'actual' : ''}`}>
                <span className="vector-funcion mono">{mc.funcion}</span>
                {vars.length ? (
                  vars.map((v) => {
                    const a = previo?.vars.find((x) => x.nombre === v.nombre);
                    const cambia = !!prev && (!a || verVar(a.valor, prev, a.nombre) !== verVar(v.valor, mem, v.nombre));
                    return (
                      <span key={v.nombre} className={`vector-var mono ${cambia ? 'cambia' : ''}`}>
                        {v.nombre} = {verVar(v.valor, mem, v.nombre)}
                      </span>
                    );
                  })
                ) : (
                  <span className="nota">sin variables</span>
                )}
              </div>
            );
          })}
        </div>
      )}
      {!compacto && mem.salida !== undefined && (
        <p className="salida-printf">
          <span className="pila-etiqueta">Salida</span>
          <code className={prev && prev.salida !== mem.salida ? 'cambia' : ''}>{mem.salida || ' '}</code>
        </p>
      )}
    </div>
  );
}
