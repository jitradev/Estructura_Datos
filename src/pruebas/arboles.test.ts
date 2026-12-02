import { describe, expect, it } from 'vitest';
import { ARBOLES, construirArbol, construirAVL, ejecutarOpArbol, enOrden, formaDe } from '../arboles/catalogo';
import { Memoria, Valor } from '../memoria/modelo';

const raiz = (m: Memoria): Valor => {
  const a = m.marcos[0].vars.find((v) => v.nombre === 'arbol')!.valor;
  return a.k === 'ref' && a.r.k === 'obj' ? (m.objetos[a.r.id].campos.raiz as Valor) : { k: 'nulo' };
};
const ABB_T = ARBOLES.filter((t) => t.id !== 'avl');
const op = (fn: string) => ABB_T.flatMap((t) => t.operaciones).find((o) => o.fn === fn)!;
const tipoDe = (o: ReturnType<typeof op>) => ARBOLES.find((t) => t.operaciones.includes(o))!;
const correr = (o: ReturnType<typeof op>, vals: number[], v: number) => ejecutarOpArbol(tipoDe(o), o, vals, v);
const EJ = [8, 3, 10, 1, 6, 14, 4];

describe('árboles: Arbol.c en el intérprete', () => {
  it('construye un ABB insertando en orden', () => {
    const m = construirArbol(EJ);
    expect(formaDe(m, raiz(m))).toBe('8(3(1,6(4,)),10(,14))');
  });
  it('cada operación se ejecuta sin errores ni fugas', () => {
    for (const t of ARBOLES)
      for (const o of t.operaciones)
        for (const vals of [EJ, [], [5]]) {
          // a rotation needs the child that goes up
          if (o.fn.startsWith('rotar') && vals.length < 2) continue;
          const r = ejecutarOpArbol(t, o, vals, 6);
          expect(r.error, `${o.fn} ${vals}: ${r.error?.mensaje}`).toBeUndefined();
          if (o.fn !== 'crearArbol') expect(r.fugas.length, `${o.fn} ${vals}`).toBe(0);
        }
  });
  it('los recorridos escriben lo que deben', () => {
    expect(correr(op('preOrden'), EJ, 0).memFinal.salida).toBe('8 3 1 6 4 10 14 ');
    expect(correr(op('inOrden'), EJ, 0).memFinal.salida).toBe('1 3 4 6 8 10 14 ');
    expect(correr(op('postOrden'), EJ, 0).memFinal.salida).toBe('1 4 6 3 14 10 8 ');
  });
  it('consultas', () => {
    const dev = (fn: string, v = 0, vals = EJ) => {
      const d = correr(op(fn), vals, v).devuelve;
      return d?.k === 'int' ? d.v : d?.k;
    };
    expect(dev('contarNodos')).toBe(7);
    expect(dev('contarHojas')).toBe(3);
    expect(dev('altura')).toBe(4);
    expect(dev('altura', 0, [])).toBe(0);
    expect(dev('buscar', 6)).toBe(1);
    expect(dev('buscar', 7)).toBe(0);
  });
  it('insertar y eliminar dejan un ABB', () => {
    const ins = correr(op('insertar'), EJ, 7);
    expect(enOrden(ins.memFinal, raiz(ins.memFinal))).toEqual([1, 3, 4, 6, 7, 8, 10, 14]);
    for (const x of [1, 6, 3, 8, 14]) {
      const el = correr(op('eliminar'), EJ, x);
      expect(el.fugas.length).toBe(0);
      expect(enOrden(el.memFinal, raiz(el.memFinal))).toEqual([1, 3, 4, 6, 8, 10, 14].filter((y) => y !== x));
    }
  });
});

describe('printf', () => {
  it('escribe enteros y cadenas, y avisa si falta un valor', async () => {
    const { ejecutar } = await import('../interprete/ejecutar');
    const { memoriaVacia } = await import('../memoria/modelo');
    const ctx = { structs: [] };
    const r = ejecutar('int x = 4;\nprintf("x = %d, %d%%\\n", x, x + 1);\nputs("fin");', ctx, memoriaVacia());
    expect(r.error).toBeUndefined();
    expect(r.memFinal.salida).toBe('x = 4, 5%\nfin\n');
    expect(ejecutar('printf("%d %d", 1);', ctx, memoriaVacia()).error?.mensaje).toMatch(/Falta un valor/);
    expect(ejecutar('int y = "hola";', ctx, memoriaVacia()).error?.mensaje).toMatch(/printf/);
  });
});

describe('AVL: Arbol.c del proyecto AVL en el intérprete', () => {
  const avl = ARBOLES.find((t) => t.id === 'avl')!;
  const opA = (fn: string) => avl.operaciones.find((o) => o.fn === fn)!;
  const dev = (fn: string, vals: number[], v = 0) => {
    const d = ejecutarOpArbol(avl, opA(fn), vals, v).devuelve;
    return d?.k === 'int' ? d.v : d?.k;
  };
  it('los cuatro casos de rotación dejan el de en medio arriba', () => {
    for (const vals of [[30, 20, 10], [10, 20, 30], [30, 10, 20], [10, 30, 20]]) {
      const m = construirAVL(vals);
      expect(formaDe(m, raiz(m))).toBe(vals[0] === 30 && vals[1] === 20 ? '20(10,30)' : '20(10,30)');
    }
  });
  it('1..15 en orden: altura 3 y sigue siendo AVL', () => {
    const vals = Array.from({ length: 15 }, (_, i) => i + 1);
    expect(dev('altura', vals)).toBe(3);
    expect(dev('esAVL', vals)).toBe(1);
  });
  it('insertar y eliminar con rotaciones siguen dando un AVL', () => {
    const base = [50, 30, 70, 20, 40, 60, 80, 10, 25, 5];
    const ins = ejecutarOpArbol(avl, opA('insertar'), base, 3);
    expect(ins.error).toBeUndefined();
    expect(enOrden(ins.memFinal, raiz(ins.memFinal))).toEqual([3, 5, 10, 20, 25, 30, 40, 50, 60, 70, 80]);
    for (const x of [60, 80, 70, 30, 50]) {
      const el = ejecutarOpArbol(avl, opA('eliminar'), base, x);
      expect(el.error, el.error?.mensaje).toBeUndefined();
      expect(el.fugas.length).toBe(0);
      expect(enOrden(el.memFinal, raiz(el.memFinal))).toEqual([5, 10, 20, 25, 30, 40, 50, 60, 70, 80].filter((y) => y !== x));
    }
    expect(dev('esAVL', base)).toBe(1);
  });
  it('cada operación se ejecuta sin errores ni fugas', () => {
    for (const o of avl.operaciones) {
      const r = ejecutarOpArbol(avl, o, avl.ejemplo, 5);
      expect(r.error, `${o.fn}: ${r.error?.mensaje}`).toBeUndefined();
      if (o.fn !== 'crearArbol') expect(r.fugas.length, o.fn).toBe(0);
    }
  });
});

describe('dibujo del árbol: los nodos no saltan mientras se reenlazan', () => {
  it('en los pasos con un nodo suelto, los que ya estaban no se mueven', async () => {
    const { calcular, anclasDe } = await import('../arboles/DibujoArbol');
    const avl = ARBOLES.find((t) => t.id === 'avl')!;
    for (const [fn, v] of [['insertar', 5], ['eliminar', 70], ['rotarDerecha', 0]] as const) {
      const o = avl.operaciones.find((x) => x.fn === fn)!;
      const mems = ejecutarOpArbol(avl, o, avl.ejemplo, v).pasos.map((p) => p.mem);
      const lay = mems.map((m, i) => calcular(m, anclasDe(mems.slice(0, i), true), true));
      let congelados = 0;
      lay.forEach((l, i) => {
        if (i === 0 || l.entero) return;
        congelados++;
        for (const [id, n] of Object.entries(lay[i - 1].nodos)) {
          const ahora = l.nodos[Number(id)];
          if (ahora && !mems[i].objetos[Number(id)].liberado) expect(ahora, `${fn} paso ${i} nodo ${id}`).toEqual(n);
        }
      });
      if (fn !== 'eliminar') expect(congelados, fn).toBeGreaterThan(0);
    }
  });
});
