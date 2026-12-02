// Topics 8 and 9 on paper: the trees are simulated here, doing what Arbol.c does (the ABB of the
// Arboles project and the AVL project), so the solutions are never written by hand. The tests
// check this simulation against the C code run in the interpreter.

import { EjTrazaArbol, PreguntaArbol } from './tipos';

export interface Nodo {
  v: number;
  i: Nodo | null;
  d: Nodo | null;
}

// ---------------------------------------------------------------- reading and writing trees

/** «8(3(1,6),10(,14))»: a value and, between brackets, its left and right subtrees. */
export function leerForma(forma: string): Nodo | null {
  const s = forma.replace(/\s+/g, '');
  let i = 0;
  const leer = (): Nodo | null => {
    const n = /^-?\d+/.exec(s.slice(i));
    if (!n) return null;
    i += n[0].length;
    const nodo: Nodo = { v: Number(n[0]), i: null, d: null };
    if (s[i] === '(') {
      i++;
      nodo.i = leer();
      if (s[i++] !== ',') throw new Error(`Forma mal escrita: ${forma}`);
      nodo.d = leer();
      if (s[i++] !== ')') throw new Error(`Forma mal escrita: ${forma}`);
    }
    return nodo;
  };
  const r = leer();
  if (i !== s.length) throw new Error(`Forma mal escrita: ${forma}`);
  return r;
}

export function forma(n: Nodo | null): string {
  if (!n) return '';
  if (!n.i && !n.d) return String(n.v);
  return `${n.v}(${forma(n.i)},${forma(n.d)})`;
}

const copiar = (n: Nodo | null): Nodo | null => (n ? { v: n.v, i: copiar(n.i), d: copiar(n.d) } : null);

// ---------------------------------------------------------------- traversals and properties

export const preorden = (n: Nodo | null): number[] => (n ? [n.v, ...preorden(n.i), ...preorden(n.d)] : []);
export const inorden = (n: Nodo | null): number[] => (n ? [...inorden(n.i), n.v, ...inorden(n.d)] : []);
export const postorden = (n: Nodo | null): number[] => (n ? [...postorden(n.i), ...postorden(n.d), n.v] : []);
export function niveles(n: Nodo | null): number[] {
  const out: number[] = [];
  const cola = n ? [n] : [];
  while (cola.length) {
    const x = cola.shift()!;
    out.push(x.v);
    if (x.i) cola.push(x.i);
    if (x.d) cola.push(x.d);
  }
  return out;
}

export const RECORRIDO = { pre: preorden, in: inorden, post: postorden, niveles };
export const NOMBRE_RECORRIDO = { pre: 'Preorden', in: 'Inorden', post: 'Postorden', niveles: 'Por niveles' };

/** Height as in the AVL project: an empty tree measures -1 and a leaf 0. */
export const altura = (n: Nodo | null): number => (n ? 1 + Math.max(altura(n.i), altura(n.d)) : -1);
const contar = (n: Nodo | null, f: (x: Nodo) => boolean): number => (n ? (f(n) ? 1 : 0) + contar(n.i, f) + contar(n.d, f) : 0);
const buscarNodo = (n: Nodo | null, x: number): Nodo | null => (!n ? null : n.v === x ? n : buscarNodo(n.i, x) ?? buscarNodo(n.d, x));
function nivelDe(n: Nodo | null, x: number, d = 0): number {
  if (!n) return -1;
  if (n.v === x) return d;
  const a = nivelDe(n.i, x, d + 1);
  return a >= 0 ? a : nivelDe(n.d, x, d + 1);
}
const esABB = (n: Nodo | null, min = -Infinity, max = Infinity): boolean => !n || (n.v > min && n.v < max && esABB(n.i, min, n.v) && esABB(n.d, n.v, max));
const fe = (n: Nodo) => altura(n.i) - altura(n.d);
const esAVL = (n: Nodo | null): boolean => esABB(n) && (function eq(x: Nodo | null): boolean {
  return !x || (Math.abs(fe(x)) <= 1 && eq(x.i) && eq(x.d));
})(n);

/** The answer to a question about a tree: a number, or 1/0 for yes/no. */
export function responder(n: Nodo | null, p: PreguntaArbol): number {
  switch (p.q) {
    case 'nodos':
      return contar(n, () => true);
    case 'hojas':
      return contar(n, (x) => !x.i && !x.d);
    case 'internos':
      return contar(n, (x) => !!(x.i || x.d));
    case 'niveles':
      return altura(n) + 1;
    case 'nivel':
      return nivelDe(n, p.x!);
    case 'fe': {
      const x = buscarNodo(n, p.x!);
      if (!x) throw new Error(`No está el ${p.x}`);
      return fe(x);
    }
    case 'esABB':
      return esABB(n) ? 1 : 0;
    case 'esAVL':
      return esAVL(n) ? 1 : 0;
  }
}

export function textoPregunta(p: PreguntaArbol): string {
  switch (p.q) {
    case 'nodos':
      return '¿Cuántos nodos tiene?';
    case 'hojas':
      return '¿Cuántas hojas (nodos sin hijos)?';
    case 'internos':
      return '¿Cuántos nodos internos (con algún hijo)?';
    case 'niveles':
      return '¿Cuántos niveles tiene?';
    case 'nivel':
      return `¿En qué nivel está el ${p.x}? (la raíz está en el 0)`;
    case 'fe':
      return `¿Cuál es el factor de equilibrio del ${p.x}? (altura izquierda − altura derecha)`;
    case 'esABB':
      return '¿Es un árbol binario de búsqueda?';
    case 'esAVL':
      return '¿Es un AVL (ABB con |fe| ≤ 1 en todos los nodos)?';
  }
}

export const esSiNo = (p: PreguntaArbol) => p.q === 'esABB' || p.q === 'esAVL';

// ---------------------------------------------------------------- ABB, as Arbol.c

export function insertarABB(n: Nodo | null, x: number): Nodo {
  if (!n) return { v: x, i: null, d: null };
  if (x < n.v) n.i = insertarABB(n.i, x);
  else if (x > n.v) n.d = insertarABB(n.d, x);
  return n;
}

const minimo = (n: Nodo): Nodo => (n.i ? minimo(n.i) : n);

/** Leaf or one child: the child takes its place. Two children: the successor is copied and deleted. */
export function eliminarABB(n: Nodo | null, x: number): Nodo | null {
  if (!n) return null;
  if (x < n.v) n.i = eliminarABB(n.i, x);
  else if (x > n.v) n.d = eliminarABB(n.d, x);
  else {
    if (!n.i) return n.d;
    if (!n.d) return n.i;
    const s = minimo(n.d);
    n.v = s.v;
    n.d = eliminarABB(n.d, s.v);
  }
  return n;
}

// ---------------------------------------------------------------- AVL, as the AVL project

export type Rotacion = 'II' | 'DD' | 'ID' | 'DI';

export const NOMBRE_ROTACION: Record<Rotacion | 'ninguna', string> = {
  ninguna: 'Ninguna',
  II: 'Simple a la derecha (izq-izq)',
  DD: 'Simple a la izquierda (der-der)',
  ID: 'Doble izquierda-derecha',
  DI: 'Doble derecha-izquierda',
};

const rotarDerecha = (a: Nodo): Nodo => {
  const b = a.i!;
  a.i = b.d;
  b.d = a;
  return b;
};
const rotarIzquierda = (a: Nodo): Nodo => {
  const b = a.d!;
  a.d = b.i;
  b.i = a;
  return b;
};

/** reequilibrar of the project; the rotations made are noted with the value of the unbalanced node. */
function reequilibrar(n: Nodo, hechas: { tipo: Rotacion; nodo: number }[]): Nodo {
  const f = fe(n);
  if (f > 1) {
    const doble = fe(n.i!) < 0;
    hechas.push({ tipo: doble ? 'ID' : 'II', nodo: n.v });
    if (doble) n.i = rotarIzquierda(n.i!);
    return rotarDerecha(n);
  }
  if (f < -1) {
    const doble = fe(n.d!) > 0;
    hechas.push({ tipo: doble ? 'DI' : 'DD', nodo: n.v });
    if (doble) n.d = rotarDerecha(n.d!);
    return rotarIzquierda(n);
  }
  return n;
}

export function insertarAVL(n: Nodo | null, x: number, hechas: { tipo: Rotacion; nodo: number }[] = []): Nodo {
  if (!n) return { v: x, i: null, d: null };
  if (x < n.v) n.i = insertarAVL(n.i, x, hechas);
  else if (x > n.v) n.d = insertarAVL(n.d, x, hechas);
  return reequilibrar(n, hechas);
}

export function eliminarAVL(n: Nodo | null, x: number, hechas: { tipo: Rotacion; nodo: number }[] = []): Nodo | null {
  if (!n) return null;
  if (x < n.v) n.i = eliminarAVL(n.i, x, hechas);
  else if (x > n.v) n.d = eliminarAVL(n.d, x, hechas);
  else {
    if (!n.i) return n.d;
    if (!n.d) return n.i;
    const s = minimo(n.d);
    n.v = s.v;
    n.d = eliminarAVL(n.d, s.v, hechas);
  }
  return reequilibrar(n, hechas);
}

// ---------------------------------------------------------------- the trace of an exercise

export interface PasoArbol {
  /** «insertar 5», «eliminar 8». */
  etiqueta: string;
  /** The tree after the operation. */
  arbol: Nodo | null;
  /** AVL: the rotation made (at most one is asked). */
  rotacion: { tipo: Rotacion; nodo: number } | null;
}

export interface SimArbol {
  /** The tree of the statement: the given one, or the one the starting values leave. */
  inicial: Nodo | null;
  pasos: PasoArbol[];
  final: Nodo | null;
}

export function construir(ej: EjTrazaArbol): Nodo | null {
  if (ej.forma !== undefined) return leerForma(ej.forma);
  let r: Nodo | null = null;
  for (const x of ej.inicial ?? []) r = ej.modo === 'avl' ? insertarAVL(r, x) : insertarABB(r, x);
  return r;
}

export function simularArbol(ej: EjTrazaArbol): SimArbol {
  const inicial = construir(ej);
  let r = copiar(inicial);
  const pasos: PasoArbol[] = (ej.ops ?? []).map(({ op, x }) => {
    const hechas: { tipo: Rotacion; nodo: number }[] = [];
    if (ej.modo === 'avl') r = op === 'insertar' ? insertarAVL(r, x, hechas) : eliminarAVL(r, x, hechas);
    else r = op === 'insertar' ? insertarABB(r, x) : eliminarABB(r, x);
    if (hechas.length > 1) throw new Error(`${ej.id}: «${op} ${x}» hace ${hechas.length} rotaciones; aquí solo se pregunta una`);
    return { etiqueta: `${op} ${x}`, arbol: copiar(r), rotacion: hechas[0] ?? null };
  });
  return { inicial, pasos, final: r };
}

/** The numbers typed, in order. */
export const leerNumeros = (s: string) => (s.match(/-?\d+/g) ?? []).map(Number);
export const mismos = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => x === b[i]);
