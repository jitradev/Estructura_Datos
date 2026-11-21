// Topics 10 and 11: the project files run in the interpreter as they are, and their mains give
// the outputs of salidas.txt. Also the operations of Visualizar and the 2D arrays.

import { describe, expect, it } from 'vitest';
import { ejecutar } from '../interprete/ejecutar';
import { memoriaVacia } from '../memoria/modelo';
import { ctxGrafo, dijkstraTS, ejecutarOpGrafo, floydTS, GRAFOS, GRAFOS_VER, INF, leerGrafo, textoGrafo } from '../grafos/catalogo';

const correr = (fam: 'matriz' | 'lista' | 'pesos', n: number, main: string) => {
  const r = ejecutar(main, ctxGrafo(fam, { n }), memoriaVacia(), { maxPasos: 20000 });
  expect(r.error?.mensaje).toBeUndefined();
  return r;
};

describe('grafos: los main del proyecto', () => {
  it('main_grafo_matriz.c', () => {
    const r = correr(
      'matriz',
      6,
      `int adj[N][N];
inicializar(adj);
anadirArista(adj, A, B);  anadirArista(adj, A, C);
anadirArista(adj, B, D);  anadirArista(adj, C, D);
anadirArista(adj, C, E);  anadirArista(adj, D, F);
anadirArista(adj, E, F);
printf("%d %d %d\\n", existeArista(adj, A, B), existeArista(adj, B, A), existeArista(adj, A, F));
for (int v = 0; v < N; v++)
    if (existeArista(adj, D, v)) printf("%c ", 'A' + v);
printf("\\n");
for (int u = 0; u < N; u++) {
    int g = 0;
    for (int v = 0; v < N; v++) g += adj[u][v];
    printf("%c: %d   ", 'A' + u, g);
}`,
    );
    expect(r.memFinal.salida).toBe('1 1 0\nB C F \nA: 2   B: 2   C: 3   D: 3   E: 2   F: 2   ');
  });

  it('main_grafo_lista.c: las listas en orden y los dos recorridos', () => {
    const r = correr(
      'lista',
      6,
      `int pasillos[14] = {A, B, A, C, B, D, C, D, C, E, D, F, E, F};
ListaAdy *g = malloc(sizeof(ListaAdy));
inicializar(g);
for (int k = 6; k >= 0; k--) {
    anadirArista(g, pasillos[2 * k], pasillos[2 * k + 1], 1);
    anadirArista(g, pasillos[2 * k + 1], pasillos[2 * k], 1);
}
bfs(g, A);
printf("| ");
dfsDesde(g, A);
liberar(g);
free(g);`,
    );
    expect(r.memFinal.salida).toBe('A B C D E F | A B D C E F ');
    expect(r.fugas).toHaveLength(0);
  });

  it('main_dijkstra.c: distancias desde C', () => {
    const r = correr(
      'pesos',
      6,
      `int g[N][N] = {{0}};
g[C][A] = 2; g[A][C] = 2; g[C][D] = 6; g[D][C] = 6; g[A][B] = 3; g[B][A] = 3;
g[A][D] = 8; g[D][A] = 8; g[B][D] = 1; g[D][B] = 1; g[B][E] = 5; g[E][B] = 5;
g[D][E] = 2; g[E][D] = 2; g[D][F] = 6; g[F][D] = 6; g[E][F] = 3; g[F][E] = 3;
int dist[N], pred[N];
dijkstra(g, C, dist, pred);
for (int v = 0; v < N; v++)
    printf("%c: dist = %2d   pred = %c\\n", 'A' + v, dist[v], pred[v] < 0 ? '-' : 'A' + pred[v]);`,
    );
    expect(r.memFinal.salida).toBe(
      'A: dist =  2   pred = C\nB: dist =  5   pred = A\nC: dist =  0   pred = -\nD: dist =  6   pred = C\nE: dist =  8   pred = D\nF: dist = 11   pred = E\n',
    );
  });

  it('main_floyd.c: solo cambia dist[A][B]', () => {
    const r = correr(
      'pesos',
      3,
      `int dist[N][N] = {{0, 3, 1}, {INF, 0, INF}, {INF, 1, 0}};
int pred[N][N];
for (int i = 0; i < N; i++)
    for (int j = 0; j < N; j++)
        pred[i][j] = (i != j && dist[i][j] < INF) ? i : -1;
floyd(dist, pred);
printf("%d %c", dist[A][B], 'A' + pred[A][B]);`,
    );
    expect(r.memFinal.salida).toBe('2 C');
  });
});

describe('grafos: matrices en el intérprete', () => {
  it('una fila fuera de la matriz y una columna fuera de la fila son errores', () => {
    const fuera = (codigo: string) => ejecutar(codigo, ctxGrafo('matriz', { n: 3 }), memoriaVacia()).error;
    expect(fuera('int m[N][N] = {{0}};\nm[3][0] = 1;')?.tipo).toBe('array');
    expect(fuera('int m[N][N] = {{0}};\nm[0][3] = 1;')?.tipo).toBe('array');
    expect(fuera('int m[N][N] = {{0}};\nm[1] = 1;')?.tipo).toBe('tipo');
    expect(fuera('int m[N][N] = {{0}};\nm[2][2] = 1;')).toBeUndefined();
  });
});

describe('grafos: Dijkstra y Floyd en TypeScript coinciden con los del cuadernillo', () => {
  it('dijkstra del ejercicio 1 del tema 11', () => {
    expect(dijkstraTS(GRAFOS.pesos2, 0).dist).toEqual([0, 3, 1, 8, 10, 13]);
  });
  it('floyd del ejercicio 5 del tema 11', () => {
    expect(floydTS(GRAFOS.floyd4)).toEqual([
      [0, 3, 5, 6],
      [5, 0, 2, 3],
      [3, 6, 0, 1],
      [2, 5, 7, 0],
    ]);
    expect(floydTS(GRAFOS.floyd3)[0][1]).toBe(2);
    expect(INF).toBe(9999);
  });
  it('el texto de un grafo va y vuelve', () => {
    expect(textoGrafo(leerGrafo('A->B 3, C->B 1'))).toBe('A->B 3, C->B 1');
  });
});

describe('grafos: las operaciones de Visualizar funcionan con todos sus ejemplos', () => {
  for (const t of GRAFOS_VER)
    for (const o of t.operaciones)
      for (const e of t.ejemplos)
        it(`${t.id} · ${o.titulo} · ${e.nombre}`, () => {
          const r = ejecutarOpGrafo(t, o, e.grafo, { ...t.params, u: Math.min(t.params.u, e.grafo.n - 1), v: Math.min(t.params.v, e.grafo.n - 1), inicio: Math.min(t.params.inicio, e.grafo.n - 1) });
          expect(r.error?.mensaje).toBeUndefined();
          expect(r.pasos.length).toBeGreaterThan(1);
          if (o.titulo !== 'Liberar') expect(r.fugas).toHaveLength(0);
        });
});
