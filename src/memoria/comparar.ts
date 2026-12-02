// Comparar memorias «por forma»: dos estados son iguales si, recorriendo desde las
// mismas variables, se llega a los mismos valores con la misma forma, sin importar
// qué id tenga cada nodo. Y describir un estado en texto para los mensajes.

import { campoDato, Contexto, esNodo, Memoria, Objeto, Ref, structDe, TIPO_ARRAY, Valor } from './modelo';

/** Ids de los objetos a los que se llega desde las variables de los marcos dados. */
export function alcanzables(m: Memoria, marcos: number[]): Set<number> {
  const vistos = new Set<number>();
  const pila: number[] = [];
  const mirar = (v: Valor) => {
    if (v.k !== 'ref') return;
    const id = v.r.k === 'obj' || v.r.k === 'campo' || v.r.k === 'elem' || v.r.k === 'mat' ? v.r.id : null;
    if (id !== null && !vistos.has(id)) {
      vistos.add(id);
      pila.push(id);
    }
  };
  for (const i of marcos) m.marcos[i]?.vars.forEach((v) => mirar(v.valor));
  // los structs locales de main (la pila, la cola) están vivos aunque nadie los apunte
  Object.values(m.objetos).forEach((o) => !o.heap && mirar({ k: 'ref', r: { k: 'obj', id: o.id } }));
  while (pila.length) {
    const o = m.objetos[pila.pop()!];
    if (!o || o.liberado) continue;
    for (const c of Object.values(o.campos)) (Array.isArray(c) ? c : [c]).forEach(mirar);
  }
  return vistos;
}

/** Vista lógica de un struct: en los arrays solo cuenta la parte ocupada. */
function camposLogicos(o: Objeto): [string, Valor | Valor[]][] {
  const c = o.campos;
  const [nombreArr, datos] = Object.entries(c).find(([, v]) => Array.isArray(v)) ?? [];
  if (Array.isArray(datos) && !Array.isArray(c.cima) && c.cima && (c.cima as Valor).k === 'int') {
    const cima = (c.cima as { v: number }).v;
    return [
      ['cima', c.cima as Valor],
      [nombreArr!, datos.slice(0, Math.max(0, cima + 1))],
    ];
  }
  // el contador se llama n en las diapositivas y numElementos en el proyecto Colas
  const nombreN = 'numElementos' in c ? 'numElementos' : 'n';
  const cn = c[nombreN] as Valor | undefined;
  if (Array.isArray(datos) && c.frente && c.final && cn && cn.k === 'int' && (c.frente as Valor).k === 'int') {
    const n = cn.v;
    const f = (c.frente as { v: number }).v;
    const en: Valor[] = [];
    for (let i = 0; i < n && i < datos.length; i++) en.push(datos[(f + i) % datos.length]);
    return [
      ['frente', c.frente as Valor],
      ['final', c.final as Valor],
      [nombreN, cn],
      ['en orden', en],
    ];
  }
  return Object.entries(c);
}

/** Serializa lo que se ve desde las variables observadas de main. */
export function huella(m: Memoria, observar: string[]): string {
  const ids = new Map<number, number>();
  const sv = (v: Valor): string => {
    switch (v.k) {
      case 'int':
        return String(v.v);
      case 'nulo':
        return 'NULL';
      case 'basura':
        return '?';
      case 'ref':
        return sr(v.r);
    }
  };
  const so = (id: number): string => {
    if (ids.has(id)) return `#${ids.get(id)}`;
    ids.set(id, ids.size);
    const o = m.objetos[id];
    if (!o || o.liberado) return `LIBERADO#${ids.get(id)}`;
    return `${o.tipo}#${ids.get(id)}{${camposLogicos(o)
      .map(([k, v]) => `${k}:${Array.isArray(v) ? `[${v.map(sv).join(',')}]` : sv(v)}`)
      .join(';')}}`;
  };
  const sr = (r: Ref): string => {
    switch (r.k) {
      case 'obj':
        return so(r.id);
      case 'var':
        return `&${r.marco === 0 ? '' : r.marco + ':'}${r.nombre}`;
      case 'campo':
        return `&${so(r.id)}.${r.campo}`;
      case 'elem':
        return `&${so(r.id)}.${r.campo}[${r.i}]`;
      case 'mat':
        return so(r.id);
    }
  };
  return observar
    .map((n) => {
      const v = m.marcos[0].vars.find((x) => x.nombre === n);
      return `${n}=${v ? sv(v.valor) : 'NO DECLARADA'}`;
    })
    .join(' | ');
}

// ------------------------------------------------------------------ texto

/** «cab -> 9 -> 3 -> NULL», «p->cima = 2, datos = [4, 1, 8]», «x = 5». */
export function describir(m: Memoria, ctx: Contexto, nombre: string): string {
  const v = m.marcos[0].vars.find((x) => x.nombre === nombre);
  if (!v) return `${nombre} no existe`;
  return describirValor(m, ctx, nombre, v.valor);
}

function cadena(m: Memoria, ctx: Contexto, inicio: Valor, enlace = 'siguiente'): string {
  const partes: string[] = [];
  const vistos = new Set<number>();
  let v = inicio;
  for (let i = 0; i < 12; i++) {
    if (v.k === 'nulo') {
      partes.push('NULL');
      break;
    }
    if (v.k === 'basura') {
      partes.push('?');
      break;
    }
    if (v.k !== 'ref' || v.r.k !== 'obj') {
      partes.push('…');
      break;
    }
    const o = m.objetos[v.r.id];
    const d = campoDato(ctx, o.tipo);
    const dato = d ? (o.campos[d] as Valor) : undefined;
    const t = dato?.k === 'int' ? String(dato.v) : '?';
    if (vistos.has(o.id)) {
      partes.push(`${t} (otra vez: da la vuelta)`);
      break;
    }
    vistos.add(o.id);
    if (o.liberado) {
      partes.push(`${t} (liberado)`);
      break;
    }
    partes.push(t);
    v = o.campos[enlace] as Valor;
  }
  return partes.join(' -> ');
}

/** A binary tree node: a struct with izquierda and derecha. */
const esArbol = (ctx: Contexto, tipo: string) => {
  const s = structDe(ctx, tipo);
  return !!s && s.campos.some((c) => c.nombre === 'izquierda') && s.campos.some((c) => c.nombre === 'derecha');
};

/** «8(3(1,6),10(,14))»: a value and, between brackets, its left and right subtrees. */
function forma(m: Memoria, v: Valor, vistos = new Set<number>()): string {
  if (v.k === 'basura') return '?';
  if (v.k !== 'ref' || v.r.k !== 'obj') return '';
  const o = m.objetos[v.r.id];
  if (!o) return '?';
  if (vistos.has(o.id)) return '(vuelve a un nodo ya visto)';
  vistos.add(o.id);
  const d = o.campos.valor as Valor;
  // the AVL node keeps its height: it is part of what has to be right
  const h = o.campos.altura as Valor | undefined;
  const t = (d?.k === 'int' ? String(d.v) : '?') + (h ? `[h=${h.k === 'int' ? h.v : '?'}]` : '') + (o.liberado ? ' (liberado)' : '');
  if (o.liberado) return t;
  const i = o.campos.izquierda as Valor;
  const r = o.campos.derecha as Valor;
  if (i.k === 'nulo' && r.k === 'nulo') return t;
  return `${t}(${forma(m, i, vistos)},${forma(m, r, vistos)})`;
}

const verArbol = (m: Memoria, v: Valor) => (v.k === 'nulo' ? 'NULL (árbol vacío)' : `el árbol ${forma(m, v)}`);

/** A vertex as the graphs write it: 0 = A. */
const letraV = (v: Valor | undefined) => (v && v.k === 'int' ? (v.v >= 0 && v.v < 26 ? String.fromCharCode(65 + v.v) : String(v.v)) : '?');

function describirValor(m: Memoria, ctx: Contexto, nombre: string, v: Valor): string {
  if (v.k === 'int') return `${nombre} = ${v.v}`;
  if (v.k === 'nulo') return `${nombre} = NULL`;
  if (v.k === 'basura') return `${nombre} sin valor`;
  const r = v.r;
  if (r.k === 'mat') {
    // a matrix, row by row: «A: 0 1 1 | B: 1 0 0»
    const o = m.objetos[r.id];
    if (!o) return `${nombre} -> una matriz que ya no existe`;
    const cs = o.campos[r.campo] as Valor[];
    const c = o.cols!;
    const filas = Array.from({ length: cs.length / c }, (_, i) =>
      `${String.fromCharCode(65 + i)}: ${cs
        .slice(i * c, i * c + c)
        .map((x) => (x.k === 'int' ? (x.v >= 9999 ? '∞' : x.v) : '?'))
        .join(' ')}`,
    );
    return `${nombre} = ${filas.join(' | ')}`;
  }
  if (r.k === 'obj' && m.objetos[r.id]?.tipo === 'ListaAdy') {
    // adjacency lists: «A: B → C | B: A → D»
    const o = m.objetos[r.id];
    const filas = (o.campos.cabeza as Valor[]).map((c, u) => {
      const vs: string[] = [];
      const vistos = new Set<number>();
      for (let x = c; x.k === 'ref' && x.r.k === 'obj' && !vistos.has(x.r.id) && vs.length < 20; ) {
        const nd = m.objetos[x.r.id];
        vistos.add(nd.id);
        const pe = nd.campos.peso as Valor;
        vs.push(letraV(nd.campos.vertice as Valor) + (pe.k === 'int' && pe.v !== 1 ? `(${pe.v})` : '') + (nd.liberado ? ' (liberado)' : ''));
        if (nd.liberado) break;
        x = nd.campos.sig as Valor;
      }
      return `${String.fromCharCode(65 + u)}: ${vs.length ? vs.join(' → ') : 'vacía'}`;
    });
    return `${nombre} = ${filas.join(' | ')}`;
  }
  if (r.k === 'var') return `${nombre} -> &${r.nombre}`;
  if (r.k === 'campo') return `${nombre} -> &(campo ${r.campo})`;
  if (r.k === 'elem') {
    const o = m.objetos[r.id];
    if (!o) return `${nombre} -> un array que ya no existe`;
    if (o.tipo === TIPO_ARRAY && r.i === 0) return `${nombre} = [${(o.campos[r.campo] as Valor[]).map((x) => (x.k === 'int' ? x.v : '?')).join(', ')}]`;
    return `${nombre} -> &${r.campo}[${r.i}]`;
  }
  const o = m.objetos[r.id];
  if (esNodo(ctx, o.tipo)) return `${nombre} -> ${cadena(m, ctx, v)}`;
  if (esArbol(ctx, o.tipo)) return `${nombre} -> ${verArbol(m, v)}`;
  const s = structDe(ctx, o.tipo)!;
  const partes: string[] = [];
  for (const [k, c] of camposLogicos(o)) {
    if (Array.isArray(c) && c.some((x) => x.k === 'ref')) c.forEach((x, i) => partes.push(describirValor(m, ctx, `${nombre}->${k}[${i}]`, x)));
    else if (Array.isArray(c)) partes.push(`${k === 'en orden' ? 'en orden' : `${nombre}->${k}`}: [${c.map((x) => (x.k === 'int' ? x.v : '?')).join(', ')}]`);
    else {
      const def = s.campos.find((x) => x.nombre === k);
      if (def && def.tipo.ptr > 0 && esArbol(ctx, def.tipo.base)) partes.push(`${nombre}->${k} -> ${verArbol(m, c)}`);
      else if (def && def.tipo.ptr > 0) {
        // a double list can be wrong in one direction only: cabeza is read forwards, cola backwards, acceso both ways
        const doble = structDe(ctx, def.tipo.base)?.campos.some((x) => x.nombre === 'anterior');
        if (!doble || k !== 'cola') partes.push(`${nombre}->${k} -> ${cadena(m, ctx, c)}`);
        if (doble && k !== 'cabeza') partes.push(`${nombre}->${k} hacia atrás -> ${cadena(m, ctx, c, 'anterior')}`);
      } else partes.push(`${nombre}->${k} = ${c.k === 'int' ? c.v : '?'}`);
    }
  }
  return partes.join(', ');
}
