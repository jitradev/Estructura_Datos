// Topics 10 and 11: graphs. The code that runs is the one of the course projects, untouched:
// grafo_matriz.c and grafo_lista.c (topic 10, the adjacency matrix and the adjacency lists with
// both traversals) and dijkstra.c and floyd.c (topic 11). Vertices are numbered from 0 and drawn
// as letters (0 = A), as in the decks; N, INF and the letters A, B, C... are constants.
// This file says how a graph is written («A-B, A-C», «C-A 2», «A->B 3»), how it is built in memory
// and which operations Visualizar shows step by step.

import { ejecutar, Resultado } from '../interprete/ejecutar';
import { trocear } from '../listas/trocear';
import { Constructor } from '../memoria/construir';
import { aPrimera, BASURA, Contexto, GrafoDibujo, int, Memoria, memoriaVacia, NULO, nuevoArray, nuevoObjeto, Objeto, StructDef, Valor } from '../memoria/modelo';
import srcMatriz from './c/grafo_matriz.c?raw';
import srcLista from './c/grafo_lista.c?raw';
import srcDijkstra from './c/dijkstra.c?raw';
import srcFloyd from './c/floyd.c?raw';

export { srcMatriz, srcLista, srcDijkstra, srcFloyd };

/** INF of dijkstra.h and floyd.h: greater than any real path. */
export const INF = 9999;
export const LETRAS = 'ABCDEFGHIJ';
export const letra = (i: number) => LETRAS[i] ?? String(i);

// ---------------------------------------------------------------- graphs as text

/** An edge u-v (or an arc u->v) with its weight; 1 when the graph has no weights. */
export type Arista = [number, number, number];

export interface Grafo {
  n: number;
  aristas: Arista[];
  dirigido: boolean;
  /** Where each vertex is drawn (0 = A). */
  pos?: [number, number][];
}

/**
 * «A-B, A-C 2, B->D 5»: an edge per item, «->» for an arc (then the whole graph is directed) and
 * an optional weight after the letters. `n` is the number of vertices (by default, up to the
 * greatest letter).
 */
export function leerGrafo(texto: string, n?: number): Grafo {
  const aristas: Arista[] = [];
  let dirigido = false;
  let mayor = -1;
  for (const m of texto.toUpperCase().matchAll(/([A-J])\s*(->|-)\s*([A-J])(?:\s*[:=]?\s*(-?\d+))?/g)) {
    const u = LETRAS.indexOf(m[1]);
    const v = LETRAS.indexOf(m[3]);
    if (m[2] === '->') dirigido = true;
    aristas.push([u, v, m[4] === undefined ? 1 : Number(m[4])]);
    mayor = Math.max(mayor, u, v);
  }
  return { n: n ?? Math.max(2, mayor + 1), aristas, dirigido };
}

/** The graph back as text, as leerGrafo reads it. */
export function textoGrafo(g: Grafo, conPesos = g.aristas.some((a) => a[2] !== 1)): string {
  return g.aristas.map(([u, v, w]) => `${letra(u)}${g.dirigido ? '->' : '-'}${letra(v)}${conPesos ? ` ${w}` : ''}`).join(', ');
}

/** The graphs of the decks and of the paper booklets. */
export const GRAFOS = {
  /** Topic 10, the level map of the deck (D5): six rooms and seven corridors. */
  mapa: { ...leerGrafo('A-B, A-C, B-D, C-D, C-E, D-F, E-F'), pos: [[0, 1], [1, 0], [1, 2], [2, 1], [2, 2.2], [3, 1.4]] } as Grafo,
  /** Topic 10 booklet: seven rooms and eight corridors. */
  salas: { ...leerGrafo('A-B, A-D, B-C, B-E, C-F, D-E, E-F, F-G'), pos: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1], [3, 1]] } as Grafo,
  /** Topic 10 booklet: the directed graph of exercise 4. */
  trampillas: { ...leerGrafo('A->B, A->C, B->D, C->B, D->C, D->E'), pos: [[0, 0.5], [1, 0], [1, 1], [2, 0.5], [3, 0.5]] } as Grafo,
  /** Topic 11, the weighted map of the deck (D5). */
  pesos: { ...leerGrafo('C-A 2, C-D 6, A-B 3, A-D 8, B-D 1, B-E 5, D-E 2, D-F 6, E-F 3'), pos: [[1, 0], [2.4, 0], [0, 1], [1.6, 1.6], [3, 1.6], [3, 2.8]] } as Grafo,
  /** Topic 11 booklet, exercise 1. */
  pesos2: { ...leerGrafo('A-B 4, A-C 1, C-B 2, B-D 5, C-D 8, C-E 10, D-E 2, D-F 6, E-F 3'), pos: [[0, 0.6], [1, 0], [1, 1.2], [2, 0], [2, 1.2], [3, 0.6]] } as Grafo,
  /** Topic 11, Floyd in the deck (D20): three vertices. */
  floyd3: { ...leerGrafo('A->B 3, A->C 1, C->B 1'), pos: [[0, 0.6], [1.2, 0], [1.2, 1.2]] } as Grafo,
  /** Topic 11 booklet, exercise 5: four vertices for Floyd. */
  floyd4: { ...leerGrafo('A->B 3, A->D 7, B->A 8, B->C 2, C->D 1, D->A 2'), pos: [[0, 0], [1.4, 0], [1.4, 1.2], [0, 1.2]] } as Grafo,
};

/** The same graph with n vertices (some of them maybe without edges) and other edges. */
export const conAristas = (g: Grafo, texto: string): Grafo => ({ ...leerGrafo(texto, g.n), pos: g.pos });

/** Arcs u -> v of a graph: both ways when it is not directed. */
export const arcos = (g: Grafo): Arista[] => (g.dirigido ? g.aristas : g.aristas.flatMap(([u, v, w]) => [[u, v, w] as Arista, [v, u, w] as Arista]));

// ---------------------------------------------------------------- contexts

/** Nodo of grafo_lista.h: the simple list node of topic 2 with the neighbour and the weight. */
export const structsLista = (n: number): StructDef[] => [
  {
    nombre: 'Nodo',
    campos: [
      { nombre: 'vertice', tipo: { base: 'int', ptr: 0 } },
      { nombre: 'peso', tipo: { base: 'int', ptr: 0 } },
      { nombre: 'sig', tipo: { base: 'Nodo', ptr: 1 } },
    ],
  },
  { nombre: 'ListaAdy', campos: [{ nombre: 'cabeza', tipo: { base: 'Nodo', ptr: 1 }, arr: n }] },
];

const cache = new Map<string, ReturnType<typeof trocear>>();
const archivo = (src: string) => {
  if (!cache.has(src)) cache.set(src, trocear(src));
  return cache.get(src)!;
};

/** The functions of some .c files (without the printing ones) but those in `menos`. */
export function funcionesGrafo(srcs: string[], menos: string[] = []): string {
  return (
    '\n' +
    srcs
      .flatMap((s) => [...archivo(s).funciones.values()])
      .filter((f) => f.nombre !== 'mostrar' && !menos.includes(f.nombre))
      .map((f) => f.texto)
      .join('\n\n')
  );
}

/** N, INF and the letters as constants, as the enum of the mains. */
export const constantesGrafo = (n: number): Record<string, number> => ({
  N: n,
  INF,
  ...Object.fromEntries([...LETRAS.slice(0, n)].map((l, i) => [l, i])),
});

export type Familia = 'matriz' | 'lista' | 'pesos';

const FUENTES: Record<Familia, string[]> = { matriz: [srcMatriz], lista: [srcLista], pesos: [srcDijkstra, srcFloyd] };

/** The context of a graph exercise: the functions of its project, N vertices and how to draw it. */
export function ctxGrafo(familia: Familia, g: Pick<Grafo, 'n'> & Partial<Grafo>, extra = '', menos: string[] = []): Contexto {
  const dibujo: GrafoDibujo = { pos: g.pos, dirigido: g.dirigido };
  if (familia === 'pesos' && g.aristas) dibujo.aristas = g.aristas;
  return {
    structs: familia === 'lista' ? structsLista(g.n) : [],
    constantes: constantesGrafo(g.n),
    tipoGrafo: dibujo,
    preludio: funcionesGrafo(FUENTES[familia], menos) + (extra ? '\n\n' + extra : ''),
  };
}

export const structsListaTexto = () => archivo(srcLista).structs.join('\n\n');

// ---------------------------------------------------------------- building graphs in memory

const ref = (id: number): Valor => ({ k: 'ref', r: { k: 'obj', id } });

/** A two-dimensional int array of main, row after row. */
export function nuevaMatriz(m: Memoria, nombre: string, n: number, celda: (u: number, v: number) => Valor): Objeto {
  const o = nuevoArray(
    m,
    nombre,
    Array.from({ length: n * n }, (_, k) => celda(Math.floor(k / n), k % n)),
    n,
  );
  m.marcos[0].vars.push({ nombre, tipo: { base: 'int', ptr: 1 }, valor: aPrimera(o), array: true });
  return o;
}

/**
 * `int nombre[N][N]` with the graph: 1 for each edge (both cells if it is not directed), or its
 * weight with `pesos`; 0 where there is none, as anadirArista and dijkstra want it.
 */
export const matriz =
  (nombre: string, g: Grafo, pesos = false): Constructor =>
  (m) => {
    const w = new Map(arcos(g).map(([u, v, p]) => [u * g.n + v, p]));
    nuevaMatriz(m, nombre, g.n, (u, v) => int(w.has(u * g.n + v) ? (pesos ? w.get(u * g.n + v)! : 1) : 0));
  };

/** `int nombre[N][N]` without values yet, as after declaring it. */
export const matrizSinValores =
  (nombre: string, n: number): Constructor =>
  (m) =>
    void nuevaMatriz(m, nombre, n, () => BASURA);

/** The distances Floyd starts with: the weight of each arc, 0 on the diagonal and INF where there is none. */
export const matrizDist =
  (nombre: string, g: Grafo): Constructor =>
  (m) => {
    const w = new Map(arcos(g).map(([u, v, p]) => [u * g.n + v, p]));
    nuevaMatriz(m, nombre, g.n, (u, v) => int(u === v ? 0 : (w.get(u * g.n + v) ?? INF)));
  };

/** The pred Floyd starts with: i where there is an arc i -> j, -1 elsewhere (as the main of floyd.c). */
export const matrizPred =
  (nombre: string, g: Grafo): Constructor =>
  (m) => {
    const hay = new Set(arcos(g).map(([u, v]) => u * g.n + v));
    nuevaMatriz(m, nombre, g.n, (u, v) => int(u !== v && hay.has(u * g.n + v) ? u : -1));
  };

/** A ListaAdy local to main (not reserved with malloc): its nodes, in the heap. */
function nuevaListaAdy(m: Memoria, g: Grafo, nombre: string, sinValores = false): Objeto {
  const o = nuevoObjeto(m, { structs: structsLista(g.n) }, 'ListaAdy', false, nombre);
  const cab = o.campos.cabeza as Valor[];
  if (sinValores) return o;
  for (let i = 0; i < g.n; i++) cab[i] = NULO;
  // as the main of the project: the edges from the last to the first, each at the head, so the
  // lists come out in the order the edges are written
  for (const [u, v, w] of [...arcos(g)].reverse()) {
    const nodo = nuevoObjeto(m, { structs: structsLista(g.n) }, 'Nodo', true);
    nodo.campos.vertice = int(v);
    nodo.campos.peso = int(w);
    nodo.campos.sig = cab[u];
    cab[u] = ref(nodo.id);
  }
  return o;
}

/**
 * `ListaAdy *nombre` pointing to the graph in adjacency lists, as the main of grafo_lista.c leaves
 * it: undirected edges in both lists and, written in alphabetical order, the lists come out sorted.
 * (In the project main has `ListaAdy g;` and passes `&g`; here `g` already is that pointer.)
 */
export const listaAdy =
  (nombre: string, g: Grafo, sinValores = false): Constructor =>
  (m) => {
    const o = nuevaListaAdy(m, g, `*${nombre}`, sinValores);
    m.marcos[0].vars.push({ nombre, tipo: { base: 'ListaAdy', ptr: 1 }, valor: ref(o.id) });
  };

/** `int nombre[]` with these values (vertices, distances...). */
export const vectorG =
  (nombre: string, valores: (number | null)[]): Constructor =>
  (m) => {
    const o = nuevoArray(
      m,
      nombre,
      valores.map((v) => (v === null ? BASURA : int(v))),
    );
    m.marcos[0].vars.push({ nombre, tipo: { base: 'int', ptr: 1 }, valor: aPrimera(o), array: true });
  };

/** `int nombre[N]` without values yet. */
export const vectorSinValores = (nombre: string, n: number): Constructor => vectorG(nombre, Array(n).fill(null));

// ---------------------------------------------------------------- reading graphs from memory

/** Dijkstra and Floyd computed here, to build starting states and to check the exercises. */
export function dijkstraTS(g: Grafo, org: number): { dist: number[]; pred: number[] } {
  const w = new Map(arcos(g).map(([u, v, p]) => [u * g.n + v, p]));
  const dist = Array<number>(g.n).fill(INF);
  const pred = Array<number>(g.n).fill(-1);
  const vis = Array(g.n).fill(false);
  dist[org] = 0;
  for (let c = 0; c < g.n; c++) {
    let u = -1;
    for (let i = 0; i < g.n; i++) if (!vis[i] && (u < 0 || dist[i] < dist[u])) u = i;
    vis[u] = true;
    for (let v = 0; v < g.n; v++) {
      const p = w.get(u * g.n + v);
      if (p && !vis[v] && dist[u] + p < dist[v]) {
        dist[v] = dist[u] + p;
        pred[v] = u;
      }
    }
  }
  return { dist, pred };
}

export function floydTS(g: Grafo): number[][] {
  const n = g.n;
  const d: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : INF)));
  for (const [u, v, w] of arcos(g)) if (u !== v) d[u][v] = w;
  for (let k = 0; k < n; k++)
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) if (d[i][k] < INF && d[k][j] < INF && d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
  return d;
}

/** `int nombre[N][N]` with some given values (a dist that Floyd has already left...). */
export const matrizValores =
  (nombre: string, filas: number[][]): Constructor =>
  (m) =>
    void nuevaMatriz(m, nombre, filas.length, (u, v) => int(filas[u][v]));

// ---------------------------------------------------------------- operations of Visualizar

export type IdGrafo = 'grafo-matriz' | 'grafo-lista' | 'dijkstra' | 'floyd';
export type ArgGrafo = 'u' | 'v' | 'peso' | 'inicio';

export interface ParamsGrafo {
  u: number;
  v: number;
  peso: number;
  inicio: number;
}

export interface OpGrafo {
  titulo: string;
  descripcion: string;
  grupo: string;
  args: ArgGrafo[];
  /** Functions of the .c file shown and run line by line (the rest run as a single step). */
  visibles: string[];
  /** Or a piece of the project's main, run line by line. */
  codigoMain?: (p: ParamsGrafo) => string;
  /** The call from main. */
  llamada?: (p: ParamsGrafo) => string;
  /** The starting state: the graph built (by default) or still without values. */
  sinValores?: boolean;
  /** Dijkstra already run from `inicio` before the piece of main. */
  conDijkstra?: boolean;
}

export interface TipoGrafo {
  id: IdGrafo;
  nombre: string;
  corto: string;
  familia: string;
  /** Project file whose code is shown. */
  archivo: string;
  fam: Familia;
  resumen: string[];
  /** The example graph and the ones offered as a starting point. */
  ejemplos: { nombre: string; grafo: Grafo }[];
  /** How the graph is kept: 1 per edge, its weight or the distances of Floyd. */
  pesos: boolean;
  operaciones: OpGrafo[];
  /** Initial parameters. */
  params: ParamsGrafo;
}

const op = (titulo: string, descripcion: string, grupo: string, extra: Partial<OpGrafo>): OpGrafo => ({ titulo, descripcion, grupo, args: [], visibles: [], ...extra });
const L = letra;

export const GRAFOS_VER: TipoGrafo[] = [
  {
    id: 'grafo-matriz',
    nombre: 'Matriz de adyacencia',
    corto: 'Matriz',
    familia: 'Tema 10',
    archivo: 'grafo_matriz.c',
    fam: 'matriz',
    resumen: [
      'Una matriz `adj[N][N]` con una fila y una columna por vértice: `adj[u][v]` vale **1** si hay arista de u a v y **0** si no. Los vértices van de 0 a N − 1 (0 = A, 1 = B...).',
      'En un grafo **no dirigido** es **simétrica**: `anadirArista` pone las dos celdas. Mirar si hay arista cuesta **O(1)** (una celda), pero los vecinos de un vértice obligan a barrer su fila entera: **O(N)**.',
      'Ocupa **N²** celdas tenga las aristas que tenga: compensa con grafos densos.',
    ],
    ejemplos: [
      { nombre: 'El mapa del deck (D5)', grafo: GRAFOS.mapa },
      { nombre: 'Las siete salas del cuadernillo', grafo: GRAFOS.salas },
      { nombre: 'Dirigido: las trampillas', grafo: GRAFOS.trampillas },
    ],
    pesos: false,
    params: { u: 1, v: 2, peso: 1, inicio: 3 },
    operaciones: [
      op('Inicializar', 'Pone a 0 todas las celdas: N × N, existan o no las aristas.', 'Crear', { visibles: ['inicializar'], llamada: () => 'inicializar(adj)', sinValores: true }),
      op('Añadir una arista', 'Pone a 1 las dos celdas, adj[u][v] y adj[v][u]: el grafo es no dirigido. O(1).', 'Crear', {
        visibles: ['anadirArista'],
        args: ['u', 'v'],
        llamada: (p) => `anadirArista(adj, ${L(p.u)}, ${L(p.v)})`,
      }),
      op('¿Existe la arista?', 'Mira una sola celda: O(1) siempre.', 'Consultar', {
        visibles: ['existeArista'],
        args: ['u', 'v'],
        llamada: (p) => `existeArista(adj, ${L(p.u)}, ${L(p.v)})`,
      }),
      op('Vecinos de un vértice', 'Hay que barrer su fila entera, N celdas, aunque tenga pocos vecinos (del main del proyecto).', 'Consultar', {
        args: ['u'],
        codigoMain: (p) => `for (int v = 0; v < N; v++)\n    if (existeArista(adj, ${L(p.u)}, v)) printf("%c ", 'A' + v);\n`,
      }),
      op('Grado de cada vértice', 'Los unos de cada fila (del main del proyecto).', 'Consultar', {
        codigoMain: () => `for (int u = 0; u < N; u++) {\n    int g = 0;\n    for (int v = 0; v < N; v++) g += adj[u][v];\n    printf("%c: %d   ", 'A' + u, g);\n}\n`,
      }),
    ],
  },
  {
    id: 'grafo-lista',
    nombre: 'Listas de adyacencia',
    corto: 'Listas',
    familia: 'Tema 10',
    archivo: 'grafo_lista.c',
    fam: 'lista',
    resumen: [
      'Un array de cabeceras, `cabeza[N]`, una por vértice, y en cada una la **lista de sus vecinos**: el nodo de la lista simple del tema 2 con el `vertice` vecino y el `peso`.',
      '`anadirArista` inserta **por la cabeza** (O(1), un `malloc`) y es dirigida: en un grafo no dirigido se llama dos veces. Ocupa **N + 2A** (o N + A si es dirigido): compensa con grafos dispersos.',
      'Los dos recorridos: en **anchura** (`bfs`, con una cola, marcando al **encolar**) y en **profundidad** (`dfs`, recursivo, marcando al **entrar**). Los dos cuestan **O(V + A)**.',
    ],
    ejemplos: [
      { nombre: 'El mapa del deck (D5)', grafo: GRAFOS.mapa },
      { nombre: 'Las siete salas del cuadernillo', grafo: GRAFOS.salas },
      { nombre: 'Dirigido: las trampillas', grafo: GRAFOS.trampillas },
    ],
    pesos: false,
    params: { u: 0, v: 5, peso: 1, inicio: 0 },
    operaciones: [
      op('Inicializar', 'Deja las N listas vacías: todas las cabeceras a NULL.', 'Crear y liberar', { visibles: ['inicializar'], llamada: () => 'inicializar(g)', sinValores: true }),
      op('Añadir una arista', 'Inserta v por la cabeza de la lista de u: O(1). Es dirigida; para un grafo no dirigido, el main la llama dos veces.', 'Crear y liberar', {
        visibles: ['anadirArista'],
        args: ['u', 'v', 'peso'],
        llamada: (p) => `anadirArista(g, ${L(p.u)}, ${L(p.v)}, ${p.peso})`,
      }),
      op('Liberar', 'Un free por nodo, lista a lista, guardando el siguiente antes de liberar (como en el tema 2).', 'Crear y liberar', { visibles: ['liberar'], llamada: () => 'liberar(g)' }),
      op('Recorrido en anchura', 'Con una cola en un array: se marca al ENCOLAR, así que cada vértice entra una vez. Sale por niveles: primero los que están a 1 arista, luego a 2...', 'Recorridos', {
        visibles: ['bfs'],
        args: ['inicio'],
        llamada: (p) => `bfs(g, ${L(p.inicio)})`,
      }),
      op('Recorrido en profundidad', 'Recursivo: se marca al ENTRAR y se baja por el primer vecino sin visitar antes de mirar el resto. La pila de llamadas hace de pila.', 'Recorridos', {
        visibles: ['dfsDesde', 'dfs'],
        args: ['inicio'],
        llamada: (p) => `dfsDesde(g, ${L(p.inicio)})`,
      }),
    ],
  },
  {
    id: 'dijkstra',
    nombre: 'Dijkstra',
    corto: 'Dijkstra',
    familia: 'Tema 11',
    archivo: 'dijkstra.c',
    fam: 'pesos',
    resumen: [
      'Caminos de **coste mínimo desde un origen** a todos los demás, con pesos **no negativos**. El grafo va en una matriz con pesos: `g[u][v]` es el peso y **0** es «no hay arista».',
      'En cada vuelta **visita** el no visitado con menor `dist` (esa ya es definitiva) y **relaja** sus vecinos: si llegar por él es más barato, baja su `dist` y apunta `pred` a él.',
      'Al acabar, `dist[v]` es el coste mínimo y siguiendo `pred` hacia atrás sale el camino. Con la matriz cuesta **O(V²)**.',
    ],
    ejemplos: [
      { nombre: 'El mapa del deck (D5)', grafo: GRAFOS.pesos },
      { nombre: 'El del cuadernillo (ej. 1)', grafo: GRAFOS.pesos2 },
    ],
    pesos: true,
    params: { u: 5, v: 0, peso: 1, inicio: 2 },
    operaciones: [
      op('Dijkstra desde un origen', 'Rellena dist y pred desde el origen: V vueltas, cada una elige el mínimo no visitado y relaja sus vecinos.', 'Caminos mínimos', {
        visibles: ['dijkstra'],
        args: ['inicio'],
        llamada: (p) => `dijkstra(g, ${L(p.inicio)}, dist, pred)`,
      }),
      op('Reconstruir un camino', 'Con dist y pred ya calculados desde el origen, se sigue pred hacia atrás desde el destino: sale el camino al revés.', 'Caminos mínimos', {
        args: ['inicio', 'u'],
        conDijkstra: true,
        codigoMain: (p) => `int v = ${L(p.u)};\nwhile (v != -1) {\n    printf("%c ", 'A' + v);\n    v = pred[v];\n}\n`,
      }),
    ],
  },
  {
    id: 'floyd',
    nombre: 'Floyd',
    corto: 'Floyd',
    familia: 'Tema 11',
    archivo: 'floyd.c',
    fam: 'pesos',
    resumen: [
      'Caminos de **coste mínimo entre todos los pares** a la vez. `dist[i][j]` empieza con el peso del arco, **0** en la diagonal e **INF** si no hay arco; `pred[i][j]`, con i si hay arco y −1 si no.',
      'Tres bucles: por fuera **k**, el vértice que se permite usar como **intermedio**. Si ir de i a j pasando por k es más barato, se cambia `dist[i][j]` y `pred[i][j]` pasa a ser `pred[k][j]`.',
      'Cuesta **O(V³)**. Admite pesos negativos (sin ciclos negativos): si `dist[i][i]` baja de 0, hay uno.',
    ],
    ejemplos: [
      { nombre: 'El del deck (D20)', grafo: GRAFOS.floyd3 },
      { nombre: 'El del cuadernillo (ej. 5)', grafo: GRAFOS.floyd4 },
    ],
    pesos: true,
    params: { u: 0, v: 1, peso: 1, inicio: 0 },
    operaciones: [
      op('Floyd', 'Para cada k, mira todas las parejas (i, j) y se queda con el camino por k si es más barato.', 'Caminos mínimos', { visibles: ['floyd'], llamada: () => 'floyd(dist, pred)' }),
    ],
  },
];

export const buscarGrafoVer = (id: string) => GRAFOS_VER.find((t) => t.id === id);

/** The visible code of an operation (its functions, in the file's order) and the rest as preludio. */
export function codigoOpGrafo(t: TipoGrafo, o: OpGrafo, p: ParamsGrafo): { visible: string; preludio: string } {
  const srcs = FUENTES[t.fam];
  if (o.codigoMain) return { visible: o.codigoMain(p), preludio: funcionesGrafo(srcs) };
  const todas = srcs.flatMap((s) => [...archivo(s).funciones.values()]);
  const visible = todas
    .filter((f) => o.visibles.includes(f.nombre))
    .map((f) => f.texto)
    .join('\n\n');
  return { visible: visible + '\n', preludio: funcionesGrafo(srcs, o.visibles) };
}

/** main as the project leaves it before the operation. */
export function memoriaInicialGrafo(t: TipoGrafo, g: Grafo, o?: OpGrafo, p?: ParamsGrafo): Memoria {
  const m = memoriaVacia();
  const ctx = ctxGrafo(t.fam, g);
  const partes: Constructor[] = [];
  if (t.id === 'grafo-matriz') partes.push(o?.sinValores ? matrizSinValores('adj', g.n) : matriz('adj', g));
  if (t.id === 'grafo-lista') partes.push(listaAdy('g', g, o?.sinValores));
  if (t.id === 'dijkstra') {
    partes.push(matriz('g', g, true));
    if (o?.conDijkstra && p) {
      const { dist, pred } = dijkstraTS(g, p.inicio);
      partes.push(vectorG('dist', dist), vectorG('pred', pred));
    } else partes.push(vectorSinValores('dist', g.n), vectorSinValores('pred', g.n));
  }
  if (t.id === 'floyd') partes.push(matrizDist('dist', g), matrizPred('pred', g));
  partes.forEach((c) => c(m, ctx));
  return m;
}

export function ejecutarOpGrafo(t: TipoGrafo, o: OpGrafo, g: Grafo, p: ParamsGrafo): Resultado & { codigo: string; llamada?: string; inicial: Memoria; ctx: Contexto } {
  const { visible, preludio } = codigoOpGrafo(t, o, p);
  const ctx = { ...ctxGrafo(t.fam, g), preludio };
  const inicial = memoriaInicialGrafo(t, g, o, p);
  const llamada = o.llamada?.(p);
  const r = ejecutar(visible, ctx, inicial, { llamada, maxPasos: 8000 });
  return { ...r, codigo: visible, llamada, inicial, ctx };
}
