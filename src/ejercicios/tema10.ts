// Topics 10 and 11 together: graphs (the adjacency matrix and the adjacency lists, with both
// traversals) and the algorithms on graphs (Dijkstra and Floyd). The code is the one of the
// projects: grafo_matriz.c, grafo_lista.c, dijkstra.c and floyd.c, all their functions available
// in every exercise (the student's replaces the one with the same name). Many come from the
// exercise sets and the paper booklets of both topics. Vertices are numbers (0 = A); N, INF and
// the letters A, B, C... are constants, as the enum of the mains.

import { conAristas, ctxGrafo, dijkstraTS, floydTS, Grafo, GRAFOS, listaAdy, matriz, matrizDist, matrizPred, matrizValores, vectorG, vectorSinValores } from '../grafos/catalogo';
import { entero } from '../memoria/construir';
import { c } from './sangrado';
import { porTipo } from './orden';
import { EjCodigo, EjTrazaGrafo, Tema } from './tipos';

const MATRIZ = 'Matriz';
const LISTAS = 'Listas';
const RECORRIDOS = 'Recorridos';
const DIJKSTRA = 'Dijkstra';
const FLOYD = 'Floyd';

// ---------------------------------------------------------------- the graphs of the exercises

const { mapa: MAPA, salas: SALAS, trampillas: TRAMP, pesos: PESOS, floyd3: F3, floyd4: F4 } = GRAFOS;
/** The map with one corridor more, B-C: two triangles. */
const MAPA_BC = conAristas(MAPA, 'A-B, A-C, B-C, B-D, C-D, C-E, D-F, E-F');
/** Three islands: A-B-C, D-E and F alone. */
const ISLAS = conAristas(MAPA, 'A-B, B-C, D-E');
const ESTRELLA = conAristas(MAPA, 'A-B, A-C, A-D, A-E, A-F');
const CAMINO = conAristas(MAPA, 'A-B, B-C, C-D, D-E, E-F');
/** The weighted map with D, E and F cut off. */
const PESOS_ISLA = conAristas(PESOS, 'C-A 2, A-B 3, B-C 4, D-E 1');
/** Directed and weighted: going and coming back cost different. */
const DIRP: Grafo = { ...conAristas(GRAFOS.pesos2, 'A->B 2, B->C 3, C->A 4, A->D 7, D->A 1, C->E 2, E->F 1, F->C 5'), dirigido: true };
const DIRP_SIN_VUELTA: Grafo = { ...conAristas(GRAFOS.pesos2, 'A->B 2, B->C 3, C->A 4, A->D 7, D->A 1, C->E 2, E->F 1'), dirigido: true };
/** Floyd with a negative cycle: A -> B -> C -> A costs 2 - 4 + 1 = -1. */
const NEG: Grafo = { ...conAristas(F4, 'A->B 2, B->C -4, C->A 1, C->D 3'), dirigido: true };
const F4_SIN_DA: Grafo = { ...conAristas(F4, 'A->B 3, A->D 7, B->A 8, B->C 2, C->D 1'), dirigido: true };

const ctxM = (g: Grafo, extra = '') => ctxGrafo('matriz', g, extra);
const ctxL = (g: Grafo, extra = '') => ctxGrafo('lista', g, extra);
const ctxP = (g: Grafo, extra = '') => ctxGrafo('pesos', g, extra);

/** «A-B, A-C...» for the names of the cases. */
const nombre = (g: Grafo) =>
  g.aristas.length
    ? g.aristas.map(([u, v, w]) => `${'ABCDEFG'[u]}${g.dirigido ? '→' : '-'}${'ABCDEFG'[v]}${w !== 1 ? ` ${w}` : ''}`).join(', ')
    : 'sin aristas';

/** Helpers of the exercise sets that later exercises use. */
const GRADO = c(`
  int grado(int adj[N][N], int u) {
      int g = 0;
      for (int v = 0; v < N; v++)
          if (existeArista(adj, u, v)) g++;
      return g;
  }`);
const GRADO_LISTA = c(`
  int gradoLista(ListaAdy *g, int u) {
      int n = 0;
      for (Nodo *p = g->cabeza[u]; p != NULL; p = p->sig) n++;
      return n;
  }`);

const ejercicios: (EjCodigo & { estructura: string })[] = [
  // ------------------------------------------------------------------ a mano
  {
    id: '10-01',
    tipo: 'programar',
    estructura: MATRIZ,
    titulo: 'Añade un pasillo a mano',
    enunciado: '`adj` es la matriz del mapa del deck (seis salas, no dirigido). Añade el pasillo **B–C** sin llamar a `anadirArista`: tocando tú las celdas. Recuerda que `B` y `C` son constantes (1 y 2).',
    pistas: ['Fila = origen, columna = destino: el pasillo de B a C es `adj[B][C]`.', 'No dirigido: la matriz tiene que seguir siendo simétrica, así que son **dos** celdas.'],
    ctx: ctxM(MAPA),
    casos: [{ nombre: 'El mapa del deck', inicial: [matriz('adj', MAPA)] }],
    observar: ['adj'],
    prohibidos: ['anadirArista()'],
    solucion: c(`
      adj[B][C] = 1;
      adj[C][B] = 1;`),
  },
  {
    id: '10-02',
    tipo: 'programar',
    estructura: MATRIZ,
    titulo: 'Quita un pasillo a mano',
    enunciado: 'Quita el pasillo **C–E** de la matriz `adj` del mapa del deck. La matriz tiene que seguir siendo la de un grafo no dirigido.',
    pistas: ['Quitar una arista es poner a 0 lo que `anadirArista` puso a 1: las dos celdas.'],
    alResolver: 'En la matriz quitar una arista es O(1), igual que ponerla. En las listas habría que buscar el nodo en dos listas.',
    ctx: ctxM(MAPA),
    casos: [{ nombre: 'El mapa del deck', inicial: [matriz('adj', MAPA)] }],
    observar: ['adj'],
    solucion: c(`
      adj[C][E] = 0;
      adj[E][C] = 0;`),
  },
  {
    id: '10-03',
    tipo: 'programar',
    estructura: MATRIZ,
    titulo: 'Cuenta los vecinos de D',
    enunciado: 'Deja en `n` (que vale 0) cuántos vecinos tiene la sala **D** en la matriz `adj`. Hazlo con un bucle: tiene que valer para cualquier mapa.',
    pistas: ['Los vecinos de D están en su fila: `adj[D][0]`, `adj[D][1]`... hasta `adj[D][N - 1]`.'],
    alResolver: 'Para saber los vecinos de un vértice la matriz obliga a mirar **toda** la fila: N celdas aunque tenga un solo vecino.',
    ctx: ctxM(MAPA),
    casos: [
      { nombre: 'El mapa del deck', inicial: [matriz('adj', MAPA), entero('n', 0)] },
      { nombre: 'Con B-C', inicial: [matriz('adj', MAPA_BC), entero('n', 0)] },
      { nombre: 'Estrella desde A', inicial: [matriz('adj', ESTRELLA), entero('n', 0)] },
    ],
    observar: ['n'],
    solucion: c(`
      for (int v = 0; v < N; v++)
          if (adj[D][v] == 1) n++;`),
  },
  {
    id: '10-04',
    tipo: 'programar',
    estructura: LISTAS,
    titulo: 'Engancha un vecino por la cabeza',
    enunciado: '`g` apunta al mapa del deck en listas de adyacencia. Añade **solo el arco A → F** (peso 1) sin llamar a `anadirArista`: reserva el nodo y engánchalo por la cabeza de la lista de A.',
    pistas: ['Es insertar al principio de una lista simple del tema 2: primero el `sig` del nuevo, después la cabeza.', 'La cabeza de la lista de A es `g->cabeza[A]`.'],
    ctx: ctxL(MAPA),
    casos: [{ nombre: 'El mapa del deck', inicial: [listaAdy('g', MAPA)] }],
    observar: ['g'],
    prohibidos: ['anadirArista()'],
    solucion: c(`
      Nodo *nuevo = malloc(sizeof(Nodo));
      nuevo->vertice = F;
      nuevo->peso = 1;
      nuevo->sig = g->cabeza[A];
      g->cabeza[A] = nuevo;`),
  },
  {
    id: '10-05',
    tipo: 'programar',
    estructura: LISTAS,
    titulo: 'El último vecino de C',
    enunciado: 'Deja en `x` el vértice del **último** nodo de la lista de C. La lista de C no está vacía.',
    pistas: ['Recorre la lista con un puntero y para cuando su `sig` sea `NULL`.'],
    ctx: ctxL(MAPA),
    casos: [
      { nombre: 'El mapa del deck', inicial: [listaAdy('g', MAPA), entero('x')] },
      { nombre: 'Con B-C', inicial: [listaAdy('g', conAristas(MAPA, 'A-B, B-C, B-D, C-D, A-C')), entero('x')] },
      { nombre: 'Camino A-B-C-D-E-F', inicial: [listaAdy('g', CAMINO), entero('x')] },
    ],
    observar: ['x', 'g'],
    solucion: c(`
      Nodo *p = g->cabeza[C];
      while (p->sig != NULL)
          p = p->sig;
      x = p->vertice;`),
  },

  // ------------------------------------------------------------------ escribe la función: matriz
  {
    id: '10-07',
    tipo: 'programar',
    estructura: MATRIZ,
    titulo: 'Escribe grado',
    enunciado: 'Completa `grado`: cuántos pasillos salen de la sala `u` en la matriz `adj` (no dirigida). Ejercicio 1 de la tanda.',
    pistas: ['El grado es la suma de la fila de u.'],
    ctx: ctxM(MAPA),
    casos: [
      { nombre: 'Mapa, sala C', inicial: [matriz('adj', MAPA)], llamada: 'grado(adj, C)' },
      { nombre: 'Mapa, sala A', inicial: [matriz('adj', MAPA)], llamada: 'grado(adj, A)' },
      { nombre: 'Islas, sala F (aislada)', inicial: [matriz('adj', ISLAS)], llamada: 'grado(adj, F)' },
    ],
    observar: ['adj'],
    codigoInicial: c(`
      int grado(int adj[N][N], int u) {

      }`),
    solucion: GRADO,
  },
  {
    id: '10-08',
    tipo: 'programar',
    estructura: MATRIZ,
    titulo: 'Escribe salaMasConectada',
    enunciado: 'Completa `salaMasConectada`: devuelve la sala de **mayor grado**; si empatan, la primera. Tienes `grado(adj, u)` del ejercicio anterior.',
    pistas: ['Quédate con la mejor hasta ahora y cámbiala solo si una es **estrictamente** mayor: así gana la primera.'],
    ctx: ctxM(MAPA, GRADO),
    casos: [
      { nombre: 'Mapa: C y D empatan a 3', inicial: [matriz('adj', MAPA)], llamada: 'salaMasConectada(adj)' },
      { nombre: 'Estrella desde A', inicial: [matriz('adj', ESTRELLA)], llamada: 'salaMasConectada(adj)' },
      { nombre: 'Camino A-B-C-D-E-F', inicial: [matriz('adj', CAMINO)], llamada: 'salaMasConectada(adj)' },
    ],
    observar: ['adj'],
    codigoInicial: c(`
      int salaMasConectada(int adj[N][N]) {

      }`),
    solucion: c(`
      int salaMasConectada(int adj[N][N]) {
          int mejor = 0;
          for (int u = 1; u < N; u++)
              if (grado(adj, u) > grado(adj, mejor)) mejor = u;
          return mejor;
      }`),
  },
  {
    id: '10-09',
    tipo: 'programar',
    estructura: MATRIZ,
    titulo: 'Escribe esSimetrica',
    enunciado: 'Completa `esSimetrica`: devuelve 1 si `adj[u][v] == adj[v][u]` para toda pareja, y 0 si no. Es la forma de comprobar que la matriz de un grafo no dirigido está bien construida (ejercicio 2 de la tanda).',
    pistas: ['Basta con mirar cada pareja una vez: el triángulo de encima de la diagonal (`v` desde `u + 1`).', 'En cuanto una no cuadre, ya puedes devolver 0.'],
    ctx: ctxM(MAPA),
    casos: [
      { nombre: 'El mapa del deck', inicial: [matriz('adj', MAPA)], llamada: 'esSimetrica(adj)' },
      { nombre: 'Dirigido: A→B, B→C, C→A', inicial: [matriz('adj', conAristas(MAPA, 'A->B, B->C, C->A'))], llamada: 'esSimetrica(adj)' },
      { nombre: 'Dirigido: A→B, B→A, E→F', inicial: [matriz('adj', conAristas(MAPA, 'A->B, B->A, E->F'))], llamada: 'esSimetrica(adj)' },
    ],
    observar: ['adj'],
    codigoInicial: c(`
      int esSimetrica(int adj[N][N]) {

      }`),
    solucion: c(`
      int esSimetrica(int adj[N][N]) {
          for (int u = 0; u < N; u++)
              for (int v = u + 1; v < N; v++)
                  if (adj[u][v] != adj[v][u]) return 0;
          return 1;
      }`),
  },
  {
    id: '10-10',
    tipo: 'programar',
    estructura: MATRIZ,
    titulo: 'Escribe contarAristas',
    enunciado: 'Completa `contarAristas`: cuántos pasillos tiene el mapa (no dirigido), **cada uno una sola vez**.',
    pistas: ['Cada pasillo está dos veces en la matriz: en `adj[u][v]` y en `adj[v][u]`.', 'Mira solo el triángulo de encima de la diagonal, o cuenta todos los unos y divide entre 2.'],
    ctx: ctxM(MAPA),
    casos: [
      { nombre: 'El mapa del deck', inicial: [matriz('adj', MAPA)], llamada: 'contarAristas(adj)' },
      { nombre: 'Estrella desde A', inicial: [matriz('adj', ESTRELLA)], llamada: 'contarAristas(adj)' },
      { nombre: 'Islas', inicial: [matriz('adj', ISLAS)], llamada: 'contarAristas(adj)' },
    ],
    observar: ['adj'],
    codigoInicial: c(`
      int contarAristas(int adj[N][N]) {

      }`),
    solucion: c(`
      int contarAristas(int adj[N][N]) {
          int n = 0;
          for (int u = 0; u < N; u++)
              for (int v = u + 1; v < N; v++)
                  if (existeArista(adj, u, v)) n++;
          return n;
      }`),
  },
  {
    id: '10-11',
    tipo: 'programar',
    estructura: MATRIZ,
    titulo: 'Escribe vecinosComunes',
    enunciado: 'Completa `vecinosComunes`: cuántas salas son vecinas de `u` **y también** de `v`, sin contar a `u` ni a `v`. Ejercicio 3 de la tanda.',
    pistas: ['Recorre las dos filas a la vez: para cada sala w, mira `adj[u][w]` y `adj[v][w]`.'],
    ctx: ctxM(MAPA),
    casos: [
      { nombre: 'Mapa, B y C', inicial: [matriz('adj', MAPA)], llamada: 'vecinosComunes(adj, B, C)' },
      { nombre: 'Mapa, A y E', inicial: [matriz('adj', MAPA)], llamada: 'vecinosComunes(adj, A, E)' },
      { nombre: 'Mapa, A y F', inicial: [matriz('adj', MAPA)], llamada: 'vecinosComunes(adj, A, F)' },
      { nombre: 'Con B-C: B y C son vecinas', inicial: [matriz('adj', MAPA_BC)], llamada: 'vecinosComunes(adj, B, C)' },
    ],
    observar: ['adj'],
    codigoInicial: c(`
      int vecinosComunes(int adj[N][N], int u, int v) {

      }`),
    solucion: c(`
      int vecinosComunes(int adj[N][N], int u, int v) {
          int n = 0;
          for (int w = 0; w < N; w++)
              if (w != u && w != v && existeArista(adj, u, w) && existeArista(adj, v, w))
                  n++;
          return n;
      }`),
  },
  {
    id: '10-12',
    tipo: 'programar',
    estructura: MATRIZ,
    titulo: 'Grado de entrada en la matriz',
    enunciado: 'El mapa es **dirigido** (el del ejercicio 4 del cuadernillo: cinco salas con trampillas). Completa `gradoEntrada`: cuántos arcos **llegan** a `v`.',
    pistas: ['Fila = origen y columna = destino: lo que llega a v está en su **columna**.'],
    alResolver: 'En la matriz, el grado de entrada cuesta lo mismo que el de salida: N celdas, la columna en vez de la fila. En las listas no: hay que mirar todas.',
    ctx: ctxM(TRAMP),
    casos: [
      { nombre: 'Trampillas, B', inicial: [matriz('adj', TRAMP)], llamada: 'gradoEntrada(adj, B)' },
      { nombre: 'Trampillas, A', inicial: [matriz('adj', TRAMP)], llamada: 'gradoEntrada(adj, A)' },
      { nombre: 'Trampillas, E', inicial: [matriz('adj', TRAMP)], llamada: 'gradoEntrada(adj, E)' },
    ],
    observar: ['adj'],
    codigoInicial: c(`
      int gradoEntrada(int adj[N][N], int v) {

      }`),
    solucion: c(`
      int gradoEntrada(int adj[N][N], int v) {
          int n = 0;
          for (int u = 0; u < N; u++)
              n += adj[u][v];
          return n;
      }`),
  },

  // ------------------------------------------------------------------ escribe la función: listas
  {
    id: '10-13',
    tipo: 'programar',
    estructura: LISTAS,
    titulo: 'Escribe gradoLista',
    enunciado: 'Completa `gradoLista`: el grado de `u` en las listas de adyacencia, que es la longitud de su lista. Ejercicio 4 de la tanda.',
    pistas: ['Contar los nodos de una lista, como en el tema 2.'],
    ctx: ctxL(MAPA),
    casos: [
      { nombre: 'Mapa, C', inicial: [listaAdy('g', MAPA)], llamada: 'gradoLista(g, C)' },
      { nombre: 'Mapa, F', inicial: [listaAdy('g', MAPA)], llamada: 'gradoLista(g, F)' },
      { nombre: 'Islas, F (lista vacía)', inicial: [listaAdy('g', ISLAS)], llamada: 'gradoLista(g, F)' },
    ],
    observar: ['g'],
    codigoInicial: c(`
      int gradoLista(ListaAdy *g, int u) {

      }`),
    solucion: GRADO_LISTA,
  },
  {
    id: '10-14',
    tipo: 'programar',
    estructura: LISTAS,
    titulo: 'Escribe contarCallejones',
    enunciado: 'Un **callejón** es una sala con un solo pasillo. Completa `contarCallejones`: cuántos tiene el mapa. Tienes `gradoLista(g, u)`.',
    ctx: ctxL(MAPA, GRADO_LISTA),
    casos: [
      { nombre: 'El mapa del deck', inicial: [listaAdy('g', MAPA)], llamada: 'contarCallejones(g)' },
      { nombre: 'Estrella desde A', inicial: [listaAdy('g', ESTRELLA)], llamada: 'contarCallejones(g)' },
      { nombre: 'Camino A-B-C-D-E-F', inicial: [listaAdy('g', CAMINO)], llamada: 'contarCallejones(g)' },
    ],
    observar: ['g'],
    codigoInicial: c(`
      int contarCallejones(ListaAdy *g) {

      }`),
    solucion: c(`
      int contarCallejones(ListaAdy *g) {
          int n = 0;
          for (int u = 0; u < N; u++)
              if (gradoLista(g, u) == 1) n++;
          return n;
      }`),
  },
  {
    id: '10-15',
    tipo: 'programar',
    estructura: LISTAS,
    titulo: 'Escribe gradoEntrada',
    enunciado: 'El mapa es **dirigido**: `anadirArista(g, u, v, 1)` es una trampilla de u a v. Completa `gradoEntrada`: cuántas listas contienen a `v`. Ejercicio 5 de la tanda.',
    pistas: ['v no sabe quién le apunta: hay que recorrer **todas** las listas.'],
    alResolver: 'Es la última fila de la tabla de costes: O(V + A). En la matriz sería una columna, O(V).',
    ctx: ctxL(TRAMP),
    casos: [
      { nombre: 'Trampillas, B', inicial: [listaAdy('g', TRAMP)], llamada: 'gradoEntrada(g, B)' },
      { nombre: 'Trampillas, A', inicial: [listaAdy('g', TRAMP)], llamada: 'gradoEntrada(g, A)' },
      { nombre: 'Trampillas, E', inicial: [listaAdy('g', TRAMP)], llamada: 'gradoEntrada(g, E)' },
    ],
    observar: ['g'],
    codigoInicial: c(`
      int gradoEntrada(ListaAdy *g, int v) {

      }`),
    solucion: c(`
      int gradoEntrada(ListaAdy *g, int v) {
          int n = 0;
          for (int u = 0; u < N; u++)
              for (Nodo *p = g->cabeza[u]; p != NULL; p = p->sig)
                  if (p->vertice == v) n++;
          return n;
      }`),
  },
  {
    id: '10-16',
    tipo: 'programar',
    estructura: LISTAS,
    titulo: 'Escribe existeArista en listas',
    enunciado: 'Completa `existeArista` para las listas de adyacencia: 1 si v está en la lista de u, 0 si no. Ejercicio 10 del cuadernillo.',
    pistas: ['Recorre la lista de u y para en cuanto encuentres v.'],
    alResolver: 'Cuesta O(grado de u): en el peor caso recorre la lista entera. En la matriz es una celda, O(1).',
    ctx: ctxL(MAPA),
    casos: [
      { nombre: 'Mapa, A-B', inicial: [listaAdy('g', MAPA)], llamada: 'existeArista(g, A, B)' },
      { nombre: 'Mapa, A-F', inicial: [listaAdy('g', MAPA)], llamada: 'existeArista(g, A, F)' },
      { nombre: 'Mapa, F-E (la última)', inicial: [listaAdy('g', MAPA)], llamada: 'existeArista(g, F, E)' },
    ],
    observar: ['g'],
    codigoInicial: c(`
      int existeArista(ListaAdy *g, int u, int v) {

      }`),
    solucion: c(`
      int existeArista(ListaAdy *g, int u, int v) {
          for (Nodo *p = g->cabeza[u]; p != NULL; p = p->sig)
              if (p->vertice == v) return 1;
          return 0;
      }`),
  },
  {
    id: '10-17',
    tipo: 'programar',
    estructura: LISTAS,
    titulo: 'Escribe alReves',
    enunciado:
      'Para un mapa **dirigido**, construye en `inv` (que llega inicializado y vacío) el mapa al revés: cada arco u → v pasa a ser v → u, con el mismo peso. Recorre las listas de `g` de la A a la última, cada una de principio a fin, y añade cada arco con `anadirArista`. Ejercicio 6 de la tanda.',
    pistas: ['Para cada u y cada nodo p de su lista, el arco es u → `p->vertice`: dale la vuelta.'],
    ctx: ctxL(TRAMP),
    casos: [
      { nombre: `Trampillas: ${nombre(TRAMP)}`, inicial: [listaAdy('g', TRAMP), listaAdy('inv', conAristas(TRAMP, ''))], llamada: 'alReves(g, inv)' },
      {
        nombre: 'A→B, B→C, C→A',
        inicial: [listaAdy('g', { ...conAristas(TRAMP, 'A->B, B->C, C->A') }), listaAdy('inv', conAristas(TRAMP, ''))],
        llamada: 'alReves(g, inv)',
      },
    ],
    observar: ['g', 'inv'],
    codigoInicial: c(`
      void alReves(ListaAdy *g, ListaAdy *inv) {

      }`),
    solucion: c(`
      void alReves(ListaAdy *g, ListaAdy *inv) {
          for (int u = 0; u < N; u++)
              for (Nodo *p = g->cabeza[u]; p != NULL; p = p->sig)
                  anadirArista(inv, p->vertice, u, p->peso);
      }`),
  },
  {
    id: '10-18',
    tipo: 'programar',
    estructura: LISTAS,
    titulo: 'Escribe quitarArista',
    enunciado: 'Completa `quitarArista`: quita el pasillo u–v de un mapa **no dirigido** y libera sus nodos. Si no está, no hace nada. Ejercicio 11 del cuadernillo.',
    pistas: ['Es quitar un nodo de una lista simple del tema 2, **dos veces**: v de la lista de u y u de la de v.', 'Puedes escribirte una función auxiliar, como `quitarDeLista(Nodo **cab, int v)`, con el puntero doble del tema 2.'],
    ctx: ctxL(MAPA),
    casos: [
      { nombre: 'Mapa, C-D (en medio)', inicial: [listaAdy('g', MAPA)], llamada: 'quitarArista(g, C, D)' },
      { nombre: 'Mapa, A-B (en la cabeza)', inicial: [listaAdy('g', MAPA)], llamada: 'quitarArista(g, A, B)' },
      { nombre: 'Mapa, A-F (no está)', inicial: [listaAdy('g', MAPA)], llamada: 'quitarArista(g, A, F)' },
    ],
    observar: ['g'],
    codigoInicial: c(`
      void quitarArista(ListaAdy *g, int u, int v) {

      }`),
    solucion: c(`
      void quitarDeLista(Nodo **cab, int v) {
          while (*cab != NULL && (*cab)->vertice != v)
              cab = &(*cab)->sig;
          if (*cab != NULL) {
              Nodo *borrar = *cab;
              *cab = borrar->sig;
              free(borrar);
          }
      }

      void quitarArista(ListaAdy *g, int u, int v) {
          quitarDeLista(&g->cabeza[u], v);
          quitarDeLista(&g->cabeza[v], u);
      }`),
  },
  {
    id: '10-19',
    tipo: 'programar',
    estructura: LISTAS,
    titulo: 'Escribe liberar',
    enunciado: 'Completa `liberar`: un `free` por nodo, lista a lista, y todas las cabeceras a `NULL`. Sin fugas.',
    pistas: ['Para cada lista, la de siempre del tema 2: guarda el siguiente **antes** del `free`.'],
    ctx: ctxL(MAPA),
    casos: [
      { nombre: 'El mapa del deck', inicial: [listaAdy('g', MAPA)], llamada: 'liberar(g)' },
      { nombre: 'Islas (F sin vecinos)', inicial: [listaAdy('g', ISLAS)], llamada: 'liberar(g)' },
    ],
    observar: ['g'],
    codigoInicial: c(`
      void liberar(ListaAdy *g) {

      }`),
    solucion: c(`
      void liberar(ListaAdy *g) {
          for (int i = 0; i < N; i++) {
              Nodo *p = g->cabeza[i];
              while (p != NULL) {
                  Nodo *sig = p->sig;
                  free(p);
                  p = sig;
              }
              g->cabeza[i] = NULL;
          }
      }`),
  },

  // ------------------------------------------------------------------ escribe la función: recorridos
  {
    id: '10-20',
    tipo: 'programar',
    estructura: RECORRIDOS,
    titulo: 'Escribe la anchura',
    enunciado: 'Escribe `bfs`, el recorrido en anchura de clase: una cola en un array de N, marcando al **encolar**, y `procesar(u)` (que escribe la letra) para cada vértice que sale de la cola.',
    pistas: ['`int visitado[N] = {0};` y `int cola[N], ini = 0, fin = 0;`.', 'Marca y encola el inicio. Mientras la cola no esté vacía: saca u, procésalo y encola sus vecinos sin marcar, marcándolos al meterlos.'],
    alResolver: 'Marcar al encolar es lo que garantiza que cada vértice entra una sola vez en la cola: por eso basta un array de N.',
    ctx: ctxL(MAPA),
    casos: [
      { nombre: 'Mapa, desde A', inicial: [listaAdy('g', MAPA)], llamada: 'bfs(g, A)' },
      { nombre: 'Mapa, desde F', inicial: [listaAdy('g', MAPA)], llamada: 'bfs(g, F)' },
      { nombre: 'Islas, desde B', inicial: [listaAdy('g', ISLAS)], llamada: 'bfs(g, B)' },
    ],
    observar: ['g'],
    codigoInicial: c(`
      void bfs(ListaAdy *g, int inicio) {

      }`),
    solucion: c(`
      void bfs(ListaAdy *g, int inicio) {
          int visitado[N] = {0};
          int cola[N], ini = 0, fin = 0;
          visitado[inicio] = 1;
          cola[fin++] = inicio;
          while (ini < fin) {
              int u = cola[ini++];
              procesar(u);
              for (Nodo *p = g->cabeza[u]; p; p = p->sig) {
                  if (!visitado[p->vertice]) {
                      visitado[p->vertice] = 1;
                      cola[fin++] = p->vertice;
                  }
              }
          }
      }`),
  },
  {
    id: '10-21',
    tipo: 'programar',
    estructura: RECORRIDOS,
    titulo: 'Escribe la profundidad',
    enunciado: 'Escribe `dfs`, el recorrido en profundidad recursivo de clase: marca u al **entrar**, procésalo y llama a `dfs` con cada vecino sin visitar. Se prueba con `dfsDesde`, que crea `visitado` y te llama.',
    pistas: ['Caso base implícito: si todos los vecinos están visitados, no hay llamadas y se vuelve.'],
    ctx: ctxL(MAPA),
    casos: [
      { nombre: 'Mapa, desde A', inicial: [listaAdy('g', MAPA)], llamada: 'dfsDesde(g, A)' },
      { nombre: 'Mapa, desde E', inicial: [listaAdy('g', MAPA)], llamada: 'dfsDesde(g, E)' },
      { nombre: 'Islas, desde D', inicial: [listaAdy('g', ISLAS)], llamada: 'dfsDesde(g, D)' },
    ],
    observar: ['g'],
    codigoInicial: c(`
      void dfs(ListaAdy *g, int u, int visitado[N]) {

      }`),
    solucion: c(`
      void dfs(ListaAdy *g, int u, int visitado[N]) {
          visitado[u] = 1;
          procesar(u);
          for (Nodo *p = g->cabeza[u]; p; p = p->sig) {
              if (!visitado[p->vertice])
                  dfs(g, p->vertice, visitado);
          }
      }`),
  },
  {
    id: '10-22',
    tipo: 'programar',
    estructura: RECORRIDOS,
    titulo: 'Escribe alcanzables',
    enunciado: 'Mapa **dirigido**. Completa `alcanzables`: a cuántas salas se llega desde `desde`, contando la de partida. Usa el `dfs` de clase con tu propio `visitado`. Ejercicio 7 de la tanda.',
    pistas: ['El `visitado` que deja `dfs` marcado es la respuesta: solo hay que contar los unos.'],
    ctx: ctxL(TRAMP),
    casos: [
      { nombre: 'Trampillas, desde A', inicial: [listaAdy('g', TRAMP)], llamada: 'alcanzables(g, A)' },
      { nombre: 'Trampillas, desde C', inicial: [listaAdy('g', TRAMP)], llamada: 'alcanzables(g, C)' },
      { nombre: 'Trampillas, desde E', inicial: [listaAdy('g', TRAMP)], llamada: 'alcanzables(g, E)' },
    ],
    observar: ['g'],
    codigoInicial: c(`
      int alcanzables(ListaAdy *g, int desde) {

      }`),
    solucion: c(`
      int alcanzables(ListaAdy *g, int desde) {
          int visitado[N] = {0};
          dfs(g, desde, visitado);
          int n = 0;
          for (int v = 0; v < N; v++) n += visitado[v];
          return n;
      }`),
  },
  {
    id: '10-23',
    tipo: 'programar',
    estructura: RECORRIDOS,
    titulo: 'Escribe aCuantosPasillos',
    enunciado:
      'Completa `aCuantosPasillos`: deja en `dist[v]` el número de pasillos del camino **con menos pasillos** desde `inicio`, y −1 si no se llega. Es la anchura de clase con un array más. Ejercicio 8 de la tanda.',
    pistas: ['`dist` puede hacer de `visitado`: −1 es «sin descubrir».', 'Quien entra en la cola está a uno más que el que lo descubre: `dist[p->vertice] = dist[u] + 1`.'],
    alResolver: 'Funciona por la anchura: el primer camino con el que se descubre un vértice es el de menos aristas. Con la profundidad no.',
    ctx: ctxL(MAPA),
    casos: [
      { nombre: 'Mapa, desde A', inicial: [listaAdy('g', MAPA), vectorSinValores('dist', 6)], llamada: 'aCuantosPasillos(g, A, dist)' },
      { nombre: 'Mapa, desde E', inicial: [listaAdy('g', MAPA), vectorSinValores('dist', 6)], llamada: 'aCuantosPasillos(g, E, dist)' },
      { nombre: 'Islas, desde A', inicial: [listaAdy('g', ISLAS), vectorSinValores('dist', 6)], llamada: 'aCuantosPasillos(g, A, dist)' },
    ],
    observar: ['dist', 'g'],
    codigoInicial: c(`
      void aCuantosPasillos(ListaAdy *g, int inicio, int dist[N]) {

      }`),
    solucion: c(`
      void aCuantosPasillos(ListaAdy *g, int inicio, int dist[N]) {
          int cola[N], ini = 0, fin = 0;
          for (int v = 0; v < N; v++) dist[v] = -1;
          dist[inicio] = 0;
          cola[fin++] = inicio;
          while (ini < fin) {
              int u = cola[ini++];
              for (Nodo *p = g->cabeza[u]; p != NULL; p = p->sig)
                  if (dist[p->vertice] == -1) {
                      dist[p->vertice] = dist[u] + 1;
                      cola[fin++] = p->vertice;
                  }
          }
      }`),
  },

  // ------------------------------------------------------------------ escribe la función: Dijkstra
  {
    id: '10-24',
    tipo: 'programar',
    estructura: DIJKSTRA,
    titulo: 'Escribe salaMasLejana',
    enunciado:
      'Completa `salaMasLejana`: con el `dijkstra` de clase, devuelve la sala **alcanzable** de mayor coste desde `org` (−1 si no se llega a ninguna otra; si empatan, la primera) y deja en `*inalcanzables` cuántas no se alcanzan. Ejercicio 1 de la tanda del tema 11.',
    pistas: ['Declara `int dist[N], pred[N];`, llama a `dijkstra` y busca el máximo de `dist` saltándote las que se quedaron en INF.'],
    ctx: ctxP(PESOS),
    casos: [
      { nombre: 'Mapa con pesos, desde C', inicial: [matriz('g', PESOS, true), entero('inal')], llamada: 'salaMasLejana(g, C, &inal)' },
      { nombre: 'Mapa con pesos, desde F', inicial: [matriz('g', PESOS, true), entero('inal')], llamada: 'salaMasLejana(g, F, &inal)' },
      { nombre: `Con islas (${nombre(PESOS_ISLA)}), desde C`, inicial: [matriz('g', PESOS_ISLA, true), entero('inal')], llamada: 'salaMasLejana(g, C, &inal)' },
    ],
    observar: ['inal', 'g'],
    codigoInicial: c(`
      int salaMasLejana(int g[N][N], int org, int *inalcanzables) {

      }`),
    solucion: c(`
      int salaMasLejana(int g[N][N], int org, int *inalcanzables) {
          int dist[N], pred[N];
          dijkstra(g, org, dist, pred);
          int mejor = -1;
          *inalcanzables = 0;
          for (int v = 0; v < N; v++) {
              if (dist[v] >= INF) {
                  (*inalcanzables)++;
                  continue;
              }
              if (v != org && (mejor < 0 || dist[v] > dist[mejor])) mejor = v;
          }
          return mejor;
      }`),
  },
  {
    id: '10-25',
    tipo: 'programar',
    estructura: DIJKSTRA,
    titulo: 'Escribe alcanzaCon',
    enunciado:
      'Un personaje en `org` tiene `energia` puntos y cada pasillo gasta su peso. Completa `alcanzaCon`: escribe con `printf("%c ", \'A\' + v)` las salas a las que llega **sin pasarse** y devuelve cuántas son (contando la de partida). Ejercicio 2 de la tanda del tema 11.',
    pistas: ['Con `dist` ya está: llega si su coste mínimo no pasa de la energía.'],
    ctx: ctxP(PESOS),
    casos: [
      { nombre: 'Desde C con 6', inicial: [matriz('g', PESOS, true)], llamada: 'alcanzaCon(g, C, 6)' },
      { nombre: 'Desde C con 2', inicial: [matriz('g', PESOS, true)], llamada: 'alcanzaCon(g, C, 2)' },
      { nombre: 'Desde F con 0', inicial: [matriz('g', PESOS, true)], llamada: 'alcanzaCon(g, F, 0)' },
    ],
    observar: ['g'],
    codigoInicial: c(`
      int alcanzaCon(int g[N][N], int org, int energia) {

      }`),
    solucion: c(`
      int alcanzaCon(int g[N][N], int org, int energia) {
          int dist[N], pred[N], n = 0;
          dijkstra(g, org, dist, pred);
          for (int v = 0; v < N; v++)
              if (dist[v] <= energia) {
                  printf("%c ", 'A' + v);
                  n++;
              }
          return n;
      }`),
  },
  {
    id: '10-26',
    tipo: 'programar',
    estructura: DIJKSTRA,
    titulo: 'Escribe idaYVuelta',
    enunciado:
      'El mapa es **dirigido**: `g[u][v]` es lo que cuesta ir de u a v y no tiene por qué coincidir con `g[v][u]`. Completa `idaYVuelta`: el coste mínimo de ir de `a` a `b` y volver a `a`; INF si alguno de los dos no se puede. Ejercicio 3 de la tanda del tema 11.',
    pistas: ['Dos `dijkstra`: uno desde a (la ida) y otro desde b (la vuelta).'],
    ctx: ctxP(DIRP),
    casos: [
      { nombre: 'A y C', inicial: [matriz('g', DIRP, true)], llamada: 'idaYVuelta(g, A, C)' },
      { nombre: 'B y D', inicial: [matriz('g', DIRP, true)], llamada: 'idaYVuelta(g, B, D)' },
      { nombre: 'A y F, sin F→C (no se vuelve)', inicial: [matriz('g', DIRP_SIN_VUELTA, true)], llamada: 'idaYVuelta(g, A, F)' },
    ],
    observar: ['g'],
    codigoInicial: c(`
      int idaYVuelta(int g[N][N], int a, int b) {

      }`),
    solucion: c(`
      int idaYVuelta(int g[N][N], int a, int b) {
          int da[N], db[N], pred[N];
          dijkstra(g, a, da, pred);
          dijkstra(g, b, db, pred);
          if (da[b] >= INF || db[a] >= INF) return INF;
          return da[b] + db[a];
      }`),
  },
  {
    id: '10-27',
    tipo: 'programar',
    estructura: DIJKSTRA,
    titulo: 'Escribe puntoDeEncuentro',
    enunciado:
      'Dos jugadores en las salas `x` e `y` quieren verse en la sala en la que el que **más tarde** llegue tarde lo menos posible. Completa `puntoDeEncuentro`: devuelve esa sala (si empatan, la primera) y deja ese máximo en `*espera`. Ejercicio 4 de la tanda del tema 11.',
    pistas: ['Dos `dijkstra` y una pasada por las salas: en cada una, el que llega el último tarda el mayor de los dos.'],
    ctx: ctxP(PESOS),
    casos: [
      { nombre: 'C y F', inicial: [matriz('g', PESOS, true), entero('espera')], llamada: 'puntoDeEncuentro(g, C, F, &espera)' },
      { nombre: 'A y C', inicial: [matriz('g', PESOS, true), entero('espera')], llamada: 'puntoDeEncuentro(g, A, C, &espera)' },
      { nombre: 'E y F', inicial: [matriz('g', PESOS, true), entero('espera')], llamada: 'puntoDeEncuentro(g, E, F, &espera)' },
    ],
    observar: ['espera', 'g'],
    codigoInicial: c(`
      int puntoDeEncuentro(int g[N][N], int x, int y, int *espera) {

      }`),
    solucion: c(`
      int puntoDeEncuentro(int g[N][N], int x, int y, int *espera) {
          int dx[N], dy[N], pred[N];
          dijkstra(g, x, dx, pred);
          dijkstra(g, y, dy, pred);
          int mejor = -1;
          *espera = INF;
          for (int v = 0; v < N; v++) {
              int peor = dx[v] > dy[v] ? dx[v] : dy[v];
              if (peor < *espera) {
                  *espera = peor;
                  mejor = v;
              }
          }
          return mejor;
      }`),
  },
  {
    id: '10-28',
    tipo: 'programar',
    estructura: DIJKSTRA,
    titulo: 'Escribe distanciasValidas',
    enunciado:
      'Alguien entrega un `dist[]` desde `org`. Sin volver a ejecutar `dijkstra`, comprueba que puede ser el bueno: `dist[org]` es 0 y **ninguna arista lo mejora** (no hay u–v con `dist[u] + g[u][v] < dist[v]`). Devuelve 1 o 0. Ejercicio 5 de la tanda del tema 11.',
    pistas: ['Es la condición de relajar de clase mirada al revés: al acabar Dijkstra no queda nada que relajar.', 'Cuidado con los INF: no sumes nada a un vértice que no se alcanza.'],
    ctx: ctxP(PESOS),
    casos: [
      { nombre: 'Las de verdad desde C', inicial: [matriz('g', PESOS, true), vectorG('dist', dijkstraTS(PESOS, 2).dist)], llamada: 'distanciasValidas(g, C, dist)' },
      { nombre: 'D a 7 (por B se llega con 6)', inicial: [matriz('g', PESOS, true), vectorG('dist', [2, 5, 0, 7, 8, 11])], llamada: 'distanciasValidas(g, C, dist)' },
      { nombre: 'El origen no está a 0', inicial: [matriz('g', PESOS, true), vectorG('dist', [2, 5, 1, 6, 8, 11])], llamada: 'distanciasValidas(g, C, dist)' },
    ],
    observar: ['dist', 'g'],
    codigoInicial: c(`
      int distanciasValidas(int g[N][N], int org, int dist[N]) {

      }`),
    solucion: c(`
      int distanciasValidas(int g[N][N], int org, int dist[N]) {
          if (dist[org] != 0) return 0;
          for (int u = 0; u < N; u++)
              for (int v = 0; v < N; v++)
                  if (g[u][v] && dist[u] < INF && dist[u] + g[u][v] < dist[v])
                      return 0;
          return 1;
      }`),
  },
  {
    id: '10-29',
    tipo: 'programar',
    estructura: DIJKSTRA,
    titulo: 'Escribe costeCamino',
    enunciado:
      'Completa `costeCamino`: el coste de recorrer en orden los `n` vértices de `camino` sobre la matriz de Dijkstra (0 = sin arista), o −1 si algún tramo no existe.',
    pistas: ['Cada tramo va de `camino[k]` a `camino[k + 1]`.', 'Con un solo vértice el coste es 0.'],
    ctx: ctxP(PESOS),
    casos: [
      { nombre: 'C, A, B, D', inicial: [matriz('g', PESOS, true), vectorG('camino', [2, 0, 1, 3])], llamada: 'costeCamino(g, camino, 4)' },
      { nombre: 'A, F (no hay pasillo)', inicial: [matriz('g', PESOS, true), vectorG('camino', [0, 5])], llamada: 'costeCamino(g, camino, 2)' },
      { nombre: 'Solo E', inicial: [matriz('g', PESOS, true), vectorG('camino', [4])], llamada: 'costeCamino(g, camino, 1)' },
    ],
    observar: ['camino', 'g'],
    codigoInicial: c(`
      int costeCamino(int g[N][N], int camino[], int n) {

      }`),
    solucion: c(`
      int costeCamino(int g[N][N], int camino[], int n) {
          int total = 0;
          for (int k = 0; k + 1 < n; k++) {
              int w = g[camino[k]][camino[k + 1]];
              if (w == 0) return -1;
              total += w;
          }
          return total;
      }`),
  },
  {
    id: '10-30',
    tipo: 'programar',
    estructura: DIJKSTRA,
    titulo: 'Dijkstra que para a tiempo',
    enunciado:
      'Si solo interesa la distancia a un destino, Dijkstra puede parar antes. Escribe `dijkstraHasta` a partir del código de clase (sin llamar a `dijkstra`): devuelve el coste mínimo de `org` a `dst`, o INF si no se llega.',
    pistas: ['Se para cuando `dst` se **visita**, no cuando recibe distancia por primera vez: hasta que se visita aún puede bajar.', 'Si el mínimo no visitado está a INF, ya no queda nadie alcanzable.'],
    ctx: ctxP(PESOS),
    casos: [
      { nombre: 'C a F', inicial: [matriz('g', PESOS, true)], llamada: 'dijkstraHasta(g, C, F)' },
      { nombre: 'C a C', inicial: [matriz('g', PESOS, true)], llamada: 'dijkstraHasta(g, C, C)' },
      { nombre: 'Con islas, C a E', inicial: [matriz('g', PESOS_ISLA, true)], llamada: 'dijkstraHasta(g, C, E)' },
    ],
    observar: ['g'],
    prohibidos: ['dijkstra()'],
    codigoInicial: c(`
      int dijkstraHasta(int g[N][N], int org, int dst) {

      }`),
    solucion: c(`
      int dijkstraHasta(int g[N][N], int org, int dst) {
          int dist[N], vis[N] = {0};
          for (int i = 0; i < N; i++) dist[i] = INF;
          dist[org] = 0;
          for (int c = 0; c < N; c++) {
              int u = -1;
              for (int i = 0; i < N; i++)
                  if (!vis[i] && (u < 0 || dist[i] < dist[u])) u = i;
              if (dist[u] >= INF) return INF;
              vis[u] = 1;
              if (u == dst) return dist[u];
              for (int v = 0; v < N; v++)
                  if (g[u][v] && !vis[v] && dist[u] + g[u][v] < dist[v])
                      dist[v] = dist[u] + g[u][v];
          }
          return dist[dst];
      }`),
  },

  // ------------------------------------------------------------------ escribe la función: Floyd
  {
    id: '10-31',
    tipo: 'programar',
    estructura: FLOYD,
    titulo: 'Escribe floyd',
    enunciado:
      'Escribe `floyd`. `dist` llega con los pesos (0 en la diagonal, INF sin arco) y `pred[i][j]` con i si hay arco y −1 si no. Para cada intermedio k, si ir de i a j pasando por k es más barato, cambia `dist[i][j]` y `pred[i][j]`.',
    pistas: ['Tres bucles, y **k por fuera**.', 'Antes de sumar, comprueba que ninguno de los dos tramos es INF.', 'El anterior a j en el camino nuevo es el anterior a j en el camino de k a j: `pred[k][j]`.'],
    ctx: ctxP(F4),
    casos: [
      { nombre: `Cuatro vértices: ${nombre(F4)}`, inicial: [matrizDist('dist', F4), matrizPred('pred', F4)], llamada: 'floyd(dist, pred)' },
      { nombre: `Sin D→A: ${nombre(F4_SIN_DA)}`, inicial: [matrizDist('dist', F4_SIN_DA), matrizPred('pred', F4_SIN_DA)], llamada: 'floyd(dist, pred)' },
    ],
    observar: ['dist', 'pred'],
    codigoInicial: c(`
      void floyd(int dist[N][N], int pred[N][N]) {

      }`),
    solucion: c(`
      void floyd(int dist[N][N], int pred[N][N]) {
          for (int k = 0; k < N; k++)
              for (int i = 0; i < N; i++)
                  for (int j = 0; j < N; j++)
                      if (dist[i][k] < INF && dist[k][j] < INF &&
                          dist[i][k] + dist[k][j] < dist[i][j]) {
                          dist[i][j] = dist[i][k] + dist[k][j];
                          pred[i][j] = pred[k][j];
                      }
      }`),
  },
  {
    id: '10-32',
    tipo: 'programar',
    estructura: FLOYD,
    titulo: 'Escribe matrizDeAlcance',
    enunciado:
      '`dist` llega con los pesos de un mapa dirigido. Completa `matrizDeAlcance`: ejecuta el `floyd` de clase (prepara tú su `pred`), escribe la matriz de alcance fila a fila con `printf(" %d", llega)` (1 si de i se llega a j) y devuelve cuántas parejas (i, j), con i ≠ j, **no** se comunican. Ejercicio 6 de la tanda del tema 11.',
    pistas: ['Después de floyd, «se llega» es «no es INF».', 'El `pred` de partida, como en el main: i si hay arco y −1 si no.'],
    ctx: ctxP({ ...F3, aristas: [] }),
    casos: [
      { nombre: `El del deck: ${nombre(F3)}`, inicial: [matrizDist('dist', F3)], llamada: 'matrizDeAlcance(dist)' },
      { nombre: 'A→B, B→C, C→A', inicial: [matrizDist('dist', { ...conAristas(F3, 'A->B 1, B->C 1, C->A 1') })], llamada: 'matrizDeAlcance(dist)' },
    ],
    observar: ['dist'],
    codigoInicial: c(`
      int matrizDeAlcance(int dist[N][N]) {

      }`),
    solucion: c(`
      int matrizDeAlcance(int dist[N][N]) {
          int pred[N][N];
          for (int i = 0; i < N; i++)
              for (int j = 0; j < N; j++)
                  pred[i][j] = (i != j && dist[i][j] < INF) ? i : -1;
          floyd(dist, pred);
          int sin = 0;
          for (int i = 0; i < N; i++) {
              for (int j = 0; j < N; j++) {
                  int llega = dist[i][j] < INF;
                  printf(" %d", llega);
                  if (i != j && !llega) sin++;
              }
              printf("\\n");
          }
          return sin;
      }`),
  },
  {
    id: '10-33',
    tipo: 'programar',
    estructura: FLOYD,
    titulo: 'Escribe cicloNegativo',
    enunciado:
      'Completa `cicloNegativo`: ejecuta el `floyd` de clase sobre `dist` y devuelve un vértice que esté en un **ciclo de peso negativo** (el primero), o −1 si no hay ninguno. Ejercicio 7 de la tanda del tema 11.',
    pistas: ['Mira la diagonal: `dist[i][i]` empieza en 0 y solo baja si hay un camino de i a i que cuesta menos que nada.'],
    ctx: ctxP({ ...F4, aristas: [] }),
    casos: [
      { nombre: `Con ciclo: ${nombre(NEG)}`, inicial: [matrizDist('dist', NEG)], llamada: 'cicloNegativo(dist)' },
      { nombre: `Sin ciclo: ${nombre(F4)}`, inicial: [matrizDist('dist', F4)], llamada: 'cicloNegativo(dist)' },
    ],
    observar: ['dist'],
    codigoInicial: c(`
      int cicloNegativo(int dist[N][N]) {

      }`),
    solucion: c(`
      int cicloNegativo(int dist[N][N]) {
          int pred[N][N];
          for (int i = 0; i < N; i++)
              for (int j = 0; j < N; j++)
                  pred[i][j] = (i != j && dist[i][j] < INF) ? i : -1;
          floyd(dist, pred);
          for (int i = 0; i < N; i++)
              if (dist[i][i] < 0) return i;
          return -1;
      }`),
  },
  {
    id: '10-34',
    tipo: 'programar',
    estructura: FLOYD,
    titulo: 'Los pasillos que no compensan',
    enunciado:
      'Un pasillo directo u → v **no compensa** si hay otro camino más barato. `g` tiene los pesos (0 = sin pasillo, como en Dijkstra). Completa `pasillosQueNoCompensan`: escribe cada uno con `printf("%c->%c ", \'A\' + i, \'A\' + j)`, recorriendo i y j en orden, y devuelve cuántos son. Usa el `floyd` de clase. Ejercicio 8 de la tanda del tema 11.',
    pistas: ['Monta la matriz de partida de floyd a partir de g: 0 en la diagonal, el peso si hay pasillo e INF si no.', 'Después compara cada pasillo con la distancia mínima.'],
    ctx: ctxP(F4),
    casos: [
      { nombre: `Cuatro vértices: ${nombre(F4)}`, inicial: [matriz('g', F4, true)], llamada: 'pasillosQueNoCompensan(g)' },
      { nombre: 'A→B 1, B→C 1, A→C 5, C→D 2', inicial: [matriz('g', { ...conAristas(F4, 'A->B 1, B->C 1, A->C 5, C->D 2') }, true)], llamada: 'pasillosQueNoCompensan(g)' },
    ],
    observar: ['g'],
    codigoInicial: c(`
      int pasillosQueNoCompensan(int g[N][N]) {

      }`),
    solucion: c(`
      int pasillosQueNoCompensan(int g[N][N]) {
          int dist[N][N], pred[N][N], n = 0;
          for (int i = 0; i < N; i++)
              for (int j = 0; j < N; j++) {
                  dist[i][j] = (i == j) ? 0 : (g[i][j] ? g[i][j] : INF);
                  pred[i][j] = (i != j && g[i][j]) ? i : -1;
              }
          floyd(dist, pred);
          for (int i = 0; i < N; i++)
              for (int j = 0; j < N; j++)
                  if (g[i][j] && dist[i][j] < g[i][j]) {
                      printf("%c->%c ", 'A' + i, 'A' + j);
                      n++;
                  }
          return n;
      }`),
  },

  // ------------------------------------------------------------------ encuentra el fallo
  {
    id: '10-F1',
    tipo: 'fallo',
    estructura: RECORRIDOS,
    titulo: 'Marcar al sacar',
    enunciado: 'Esta anchura marca al **sacar** de la cola, no al meter. Pruébala con las siete salas del cuadernillo (ejercicio 9).',
    ctx: ctxL(SALAS),
    casos: [
      { nombre: 'Siete salas, desde A', inicial: [listaAdy('g', SALAS)], llamada: 'bfs(g, A)' },
      { nombre: 'Siete salas, desde G', inicial: [listaAdy('g', SALAS)], llamada: 'bfs(g, G)' },
    ],
    observar: ['g'],
    codigo: c(`
      void bfs(ListaAdy *g, int inicio) {
          int visitado[N] = {0};
          int cola[N], ini = 0, fin = 0;
          cola[fin++] = inicio;
          while (ini < fin) {
              int u = cola[ini++];
              visitado[u] = 1;
              procesar(u);
              for (Nodo *p = g->cabeza[u]; p; p = p->sig)
                  if (!visitado[p->vertice])
                      cola[fin++] = p->vertice;
          }
      }`),
    lineasFallo: [7, 10, 11],
    preguntaLinea: 'Marca la línea donde se marca a destiempo (o donde debería marcarse)',
    tiposFallo: ['array'],
    explicacion:
      'E entra en la cola desde B y otra vez desde D, porque cuando sale D todavía no está marcada; F y G, tres veces. En la cola llegan a entrar 12 vértices y el array tiene N = 7: a partir del octavo se escribe **fuera del array**. Marcar al **encolar** garantiza que cada vértice entra una sola vez.',
    solucion: c(`
      void bfs(ListaAdy *g, int inicio) {
          int visitado[N] = {0};
          int cola[N], ini = 0, fin = 0;
          visitado[inicio] = 1;
          cola[fin++] = inicio;
          while (ini < fin) {
              int u = cola[ini++];
              procesar(u);
              for (Nodo *p = g->cabeza[u]; p; p = p->sig)
                  if (!visitado[p->vertice]) {
                      visitado[p->vertice] = 1;
                      cola[fin++] = p->vertice;
                  }
          }
      }`),
  },
  {
    id: '10-F2',
    tipo: 'fallo',
    estructura: MATRIZ,
    titulo: 'Un pasillo de ida',
    enunciado: 'Este `anadirArista` es para el mapa **no dirigido**. Algo se le olvida.',
    ctx: ctxM(MAPA),
    casos: [
      { nombre: 'Mapa, añadir A-F', inicial: [matriz('adj', MAPA)], llamada: 'anadirArista(adj, A, F)' },
      { nombre: 'Mapa, añadir B-C', inicial: [matriz('adj', MAPA)], llamada: 'anadirArista(adj, B, C)' },
    ],
    observar: ['adj'],
    codigo: c(`
      void anadirArista(int adj[N][N], int u, int v) {
          adj[u][v] = 1;
      }`),
    lineasFallo: [2, 3],
    preguntaLinea: 'Marca la línea donde falta algo',
    tiposFallo: ['enlace'],
    explicacion: 'Pone `adj[u][v]` pero no `adj[v][u]`: la matriz deja de ser **simétrica** y el pasillo solo existe en un sentido. `existeArista(adj, F, A)` dice que no.',
    solucion: c(`
      void anadirArista(int adj[N][N], int u, int v) {
          adj[u][v] = 1;
          adj[v][u] = 1;
      }`),
  },
  {
    id: '10-F3',
    tipo: 'fallo',
    estructura: RECORRIDOS,
    titulo: 'La profundidad que no acaba',
    enunciado: 'Este `dfs` hace lo mismo que el de clase... pero en otro orden. Se prueba con `dfsDesde`.',
    ctx: ctxL(MAPA),
    casos: [
      { nombre: 'Islas, desde F (sola)', inicial: [listaAdy('g', ISLAS)], llamada: 'dfsDesde(g, F)' },
      { nombre: 'Mapa, desde A', inicial: [listaAdy('g', MAPA)], llamada: 'dfsDesde(g, A)' },
    ],
    observar: ['g'],
    codigo: c(`
      void dfs(ListaAdy *g, int u, int visitado[N]) {
          procesar(u);
          for (Nodo *p = g->cabeza[u]; p; p = p->sig) {
              if (!visitado[p->vertice])
                  dfs(g, p->vertice, visitado);
          }
          visitado[u] = 1;
      }`),
    lineasFallo: [2, 7],
    preguntaLinea: 'Marca la línea que está en mal sitio',
    tiposFallo: ['recursion', 'bucle', 'orden'],
    explicacion:
      'Marca u al **salir**, después de los vecinos. Desde A llama a `dfs(B)`, y como A todavía no está marcada, B vuelve a llamar a `dfs(A)`, que llama a `dfs(B)`... La recursión no acaba nunca. Hay que marcar al **entrar**.',
    solucion: c(`
      void dfs(ListaAdy *g, int u, int visitado[N]) {
          visitado[u] = 1;
          procesar(u);
          for (Nodo *p = g->cabeza[u]; p; p = p->sig) {
              if (!visitado[p->vertice])
                  dfs(g, p->vertice, visitado);
          }
      }`),
  },
  {
    id: '10-F4',
    tipo: 'fallo',
    estructura: LISTAS,
    titulo: 'Liberar con prisa',
    enunciado: 'Este `liberar` hace un `free` por nodo. ¿Qué falla?',
    ctx: ctxL(MAPA),
    casos: [
      { nombre: 'Islas (F sin vecinos)', inicial: [listaAdy('g', conAristas(MAPA, ''))], llamada: 'liberar(g)' },
      { nombre: 'El mapa del deck', inicial: [listaAdy('g', MAPA)], llamada: 'liberar(g)' },
    ],
    observar: ['g'],
    codigo: c(`
      void liberar(ListaAdy *g) {
          for (int i = 0; i < N; i++) {
              Nodo *p = g->cabeza[i];
              while (p != NULL) {
                  free(p);
                  p = p->sig;
              }
              g->cabeza[i] = NULL;
          }
      }`),
    lineasFallo: [5, 6],
    preguntaLinea: 'Marca la línea que usa un nodo ya liberado',
    tiposFallo: ['liberado'],
    explicacion: 'Después de `free(p)` el nodo ya no es tuyo: leer `p->sig` es **usar memoria liberada**. Hay que guardar el siguiente antes del `free`, como en la lista del tema 2.',
    solucion: c(`
      void liberar(ListaAdy *g) {
          for (int i = 0; i < N; i++) {
              Nodo *p = g->cabeza[i];
              while (p != NULL) {
                  Nodo *sig = p->sig;
                  free(p);
                  p = sig;
              }
              g->cabeza[i] = NULL;
          }
      }`),
  },
  {
    id: '10-F5',
    tipo: 'fallo',
    estructura: LISTAS,
    titulo: 'Quitar media arista',
    enunciado: '`quitarArista` tiene que quitar el pasillo u–v de un mapa **no dirigido** y liberar sus nodos.',
    ctx: ctxL(MAPA),
    casos: [
      { nombre: 'Mapa, A-F (no está)', inicial: [listaAdy('g', MAPA)], llamada: 'quitarArista(g, A, F)' },
      { nombre: 'Mapa, C-D', inicial: [listaAdy('g', MAPA)], llamada: 'quitarArista(g, C, D)' },
    ],
    observar: ['g'],
    codigo: c(`
      void quitarArista(ListaAdy *g, int u, int v) {
          Nodo **cab = &g->cabeza[u];
          while (*cab != NULL && (*cab)->vertice != v)
              cab = &(*cab)->sig;
          if (*cab != NULL) {
              Nodo *borrar = *cab;
              *cab = borrar->sig;
              free(borrar);
          }
      }`),
    lineasFallo: [9, 10],
    preguntaLinea: 'Marca la línea donde falta algo',
    tiposFallo: ['enlace'],
    explicacion: 'Quita v de la lista de u, pero no u de la de v: el grafo deja de ser simétrico y la anchura sigue pasando por el pasillo en un sentido. En un no dirigido cada arista está **en dos listas**.',
    solucion: c(`
      void quitarArista(ListaAdy *g, int u, int v) {
          Nodo **cab = &g->cabeza[u];
          while (*cab != NULL && (*cab)->vertice != v)
              cab = &(*cab)->sig;
          if (*cab != NULL) {
              Nodo *borrar = *cab;
              *cab = borrar->sig;
              free(borrar);
          }
          cab = &g->cabeza[v];
          while (*cab != NULL && (*cab)->vertice != u)
              cab = &(*cab)->sig;
          if (*cab != NULL) {
              Nodo *borrar = *cab;
              *cab = borrar->sig;
              free(borrar);
          }
      }`),
  },
  {
    id: '10-F6',
    tipo: 'fallo',
    estructura: LISTAS,
    titulo: 'Por la cabeza, al revés',
    enunciado: 'Este `anadirArista` inserta por la cabeza, como el de clase. Casi.',
    ctx: ctxL(MAPA),
    casos: [
      { nombre: 'Mapa, arco A→F', inicial: [listaAdy('g', MAPA)], llamada: 'anadirArista(g, A, F, 1)' },
      { nombre: 'Islas, arco F→A (lista vacía)', inicial: [listaAdy('g', ISLAS)], llamada: 'anadirArista(g, F, A, 1)' },
    ],
    observar: ['g'],
    codigo: c(`
      void anadirArista(ListaAdy *g, int u, int v, int peso) {
          Nodo *nuevo = malloc(sizeof(Nodo));
          nuevo->vertice = v;
          nuevo->peso = peso;
          g->cabeza[u] = nuevo;
          nuevo->sig = g->cabeza[u];
      }`),
    lineasFallo: [5, 6],
    preguntaLinea: 'Marca una de las dos líneas cambiadas de orden',
    tiposFallo: ['orden', 'pierde'],
    explicacion:
      'Primero cambia la cabeza y después engancha el nuevo a... la cabeza, que ya es él mismo: el nodo se apunta a sí mismo y la lista vieja de u **se pierde** (y queda sin liberar). Hay que enganchar la lista vieja **antes** de mover la cabeza.',
    solucion: c(`
      void anadirArista(ListaAdy *g, int u, int v, int peso) {
          Nodo *nuevo = malloc(sizeof(Nodo));
          nuevo->vertice = v;
          nuevo->peso = peso;
          nuevo->sig = g->cabeza[u];
          g->cabeza[u] = nuevo;
      }`),
  },
  {
    id: '10-F7',
    tipo: 'fallo',
    estructura: DIJKSTRA,
    titulo: 'El mínimo que empieza en A',
    enunciado: 'En este `dijkstra` la búsqueda del mínimo no visitado empieza con `u = 0`.',
    ctx: ctxP(PESOS),
    casos: [
      { nombre: 'Mapa con pesos, desde C', inicial: [matriz('g', PESOS, true), vectorSinValores('dist', 6), vectorSinValores('pred', 6)], llamada: 'dijkstra(g, C, dist, pred)' },
      { nombre: 'Mapa con pesos, desde A', inicial: [matriz('g', PESOS, true), vectorSinValores('dist', 6), vectorSinValores('pred', 6)], llamada: 'dijkstra(g, A, dist, pred)' },
    ],
    observar: ['dist', 'pred'],
    codigo: c(`
      void dijkstra(int g[N][N], int org, int dist[N], int pred[N]) {
          int vis[N] = {0};
          for (int i = 0; i < N; i++) { dist[i] = INF; pred[i] = -1; }
          dist[org] = 0;
          for (int c = 0; c < N; c++) {
              int u = 0;
              for (int i = 0; i < N; i++)
                  if (!vis[i] && dist[i] < dist[u]) u = i;
              vis[u] = 1;
              for (int v = 0; v < N; v++)
                  if (g[u][v] && !vis[v] && dist[u] + g[u][v] < dist[v]) {
                      dist[v] = dist[u] + g[u][v];
                      pred[v] = u;
                  }
          }
      }`),
    lineasFallo: [6, 8],
    preguntaLinea: 'Marca la línea donde empieza mal la búsqueda',
    tiposFallo: ['inicializacion'],
    explicacion:
      'Si A ya está visitada y nadie tiene menos distancia que ella, `u` se queda en 0 y se «visita» A otra vez: los demás no se visitan nunca. Por eso el de clase empieza con `u = -1` y acepta el primero no visitado: `u < 0 || dist[i] < dist[u]`.',
    solucion: c(`
      void dijkstra(int g[N][N], int org, int dist[N], int pred[N]) {
          int vis[N] = {0};
          for (int i = 0; i < N; i++) { dist[i] = INF; pred[i] = -1; }
          dist[org] = 0;
          for (int c = 0; c < N; c++) {
              int u = -1;
              for (int i = 0; i < N; i++)
                  if (!vis[i] && (u < 0 || dist[i] < dist[u])) u = i;
              vis[u] = 1;
              for (int v = 0; v < N; v++)
                  if (g[u][v] && !vis[v] && dist[u] + g[u][v] < dist[v]) {
                      dist[v] = dist[u] + g[u][v];
                      pred[v] = u;
                  }
          }
      }`),
  },
  {
    id: '10-F8',
    tipo: 'fallo',
    estructura: DIJKSTRA,
    titulo: 'Todos a cero',
    enunciado: 'Este `dijkstra` termina sin errores. Mira lo que deja en `dist`.',
    ctx: ctxP(PESOS),
    casos: [
      { nombre: 'Mapa con pesos, desde C', inicial: [matriz('g', PESOS, true), vectorSinValores('dist', 6), vectorSinValores('pred', 6)], llamada: 'dijkstra(g, C, dist, pred)' },
    ],
    observar: ['dist', 'pred'],
    codigo: c(`
      void dijkstra(int g[N][N], int org, int dist[N], int pred[N]) {
          int vis[N] = {0};
          for (int i = 0; i < N; i++) { dist[i] = 0; pred[i] = -1; }
          dist[org] = 0;
          for (int c = 0; c < N; c++) {
              int u = -1;
              for (int i = 0; i < N; i++)
                  if (!vis[i] && (u < 0 || dist[i] < dist[u])) u = i;
              vis[u] = 1;
              for (int v = 0; v < N; v++)
                  if (g[u][v] && !vis[v] && dist[u] + g[u][v] < dist[v]) {
                      dist[v] = dist[u] + g[u][v];
                      pred[v] = u;
                  }
          }
      }`),
    lineasFallo: [3],
    tiposFallo: ['inicializacion'],
    explicacion: 'Las distancias empiezan en 0, que ya es lo mínimo posible: ninguna relajación consigue bajarlas. Tienen que empezar en **INF** («todavía no sé llegar») y solo el origen en 0.',
    solucion: c(`
      void dijkstra(int g[N][N], int org, int dist[N], int pred[N]) {
          int vis[N] = {0};
          for (int i = 0; i < N; i++) { dist[i] = INF; pred[i] = -1; }
          dist[org] = 0;
          for (int c = 0; c < N; c++) {
              int u = -1;
              for (int i = 0; i < N; i++)
                  if (!vis[i] && (u < 0 || dist[i] < dist[u])) u = i;
              vis[u] = 1;
              for (int v = 0; v < N; v++)
                  if (g[u][v] && !vis[v] && dist[u] + g[u][v] < dist[v]) {
                      dist[v] = dist[u] + g[u][v];
                      pred[v] = u;
                  }
          }
      }`),
  },
  {
    id: '10-F9',
    tipo: 'fallo',
    estructura: FLOYD,
    titulo: '¿Por qué k va por fuera?',
    enunciado: 'En este Floyd el bucle de k va **por dentro**.',
    ctx: ctxP(F4),
    casos: [
      { nombre: `El del deck: ${nombre(F3)}`, inicial: [matrizDist('dist', { ...F3, n: 4 }), matrizPred('pred', { ...F3, n: 4 })], llamada: 'floyd(dist, pred)' },
      { nombre: `Cuatro vértices: ${nombre(F4)}`, inicial: [matrizDist('dist', F4), matrizPred('pred', F4)], llamada: 'floyd(dist, pred)' },
    ],
    observar: ['dist', 'pred'],
    codigo: c(`
      void floyd(int dist[N][N], int pred[N][N]) {
          for (int i = 0; i < N; i++)
              for (int j = 0; j < N; j++)
                  for (int k = 0; k < N; k++)
                      if (dist[i][k] < INF && dist[k][j] < INF &&
                          dist[i][k] + dist[k][j] < dist[i][j]) {
                          dist[i][j] = dist[i][k] + dist[k][j];
                          pred[i][j] = pred[k][j];
                      }
      }`),
    lineasFallo: [2, 3, 4],
    preguntaLinea: 'Marca uno de los bucles que están en mal orden',
    tiposFallo: ['orden'],
    explicacion:
      'Sale mal `dist[B][A]`: da 8 y es 5. Se calcula al principio (i = B, j = A), cuando `dist[B][D]` todavía es ∞: el camino B-C-D-A necesita que B→D ya se haya mejorado a 3 por C, y eso pasa después. Con **k por fuera**, al calcular el paso k todas las celdas del paso k − 1 ya están listas.',
    solucion: c(`
      void floyd(int dist[N][N], int pred[N][N]) {
          for (int k = 0; k < N; k++)
              for (int i = 0; i < N; i++)
                  for (int j = 0; j < N; j++)
                      if (dist[i][k] < INF && dist[k][j] < INF &&
                          dist[i][k] + dist[k][j] < dist[i][j]) {
                          dist[i][j] = dist[i][k] + dist[k][j];
                          pred[i][j] = pred[k][j];
                      }
      }`),
  },
  {
    id: '10-F10',
    tipo: 'fallo',
    estructura: DIJKSTRA,
    titulo: 'Justo con la energía',
    enunciado: '`alcanzaCon` escribe las salas a las que se llega desde `org` **sin pasarse** de la energía y devuelve cuántas son.',
    ctx: ctxP(PESOS),
    casos: [
      { nombre: 'Desde C con 7', inicial: [matriz('g', PESOS, true)], llamada: 'alcanzaCon(g, C, 7)' },
      { nombre: 'Desde C con 6', inicial: [matriz('g', PESOS, true)], llamada: 'alcanzaCon(g, C, 6)' },
    ],
    observar: ['g'],
    codigo: c(`
      int alcanzaCon(int g[N][N], int org, int energia) {
          int dist[N], pred[N], n = 0;
          dijkstra(g, org, dist, pred);
          for (int v = 0; v < N; v++)
              if (dist[v] < energia) {
                  printf("%c ", 'A' + v);
                  n++;
              }
          return n;
      }`),
    lineasFallo: [5],
    tiposFallo: ['caso'],
    explicacion: 'Con 6 de energía se llega a D, que está justo a 6: gastarlo todo no es pasarse. La condición es `<=`. Con 7 no se nota porque ninguna sala está justo a 7.',
    solucion: c(`
      int alcanzaCon(int g[N][N], int org, int energia) {
          int dist[N], pred[N], n = 0;
          dijkstra(g, org, dist, pred);
          for (int v = 0; v < N; v++)
              if (dist[v] <= energia) {
                  printf("%c ", 'A' + v);
                  n++;
              }
          return n;
      }`),
  },
  {
    id: '10-F11',
    tipo: 'fallo',
    estructura: LISTAS,
    titulo: 'Entradas por la puerta equivocada',
    enunciado: 'En un mapa **dirigido**, `gradoEntrada` tiene que contar cuántos arcos **llegan** a `v`.',
    ctx: ctxL(TRAMP),
    casos: [
      { nombre: 'Trampillas, C', inicial: [listaAdy('g', TRAMP)], llamada: 'gradoEntrada(g, C)' },
      { nombre: 'Trampillas, B', inicial: [listaAdy('g', TRAMP)], llamada: 'gradoEntrada(g, B)' },
    ],
    observar: ['g'],
    codigo: c(`
      int gradoEntrada(ListaAdy *g, int v) {
          int n = 0;
          for (Nodo *p = g->cabeza[v]; p != NULL; p = p->sig)
              n++;
          return n;
      }`),
    lineasFallo: [3, 4],
    tiposFallo: ['caso'],
    explicacion: 'Cuenta la lista de v, que son los arcos que **salen** de v: eso es el grado de salida. Lo que llega a v está repartido por las listas de los demás, así que hay que recorrerlas **todas** buscando v.',
    solucion: c(`
      int gradoEntrada(ListaAdy *g, int v) {
          int n = 0;
          for (int u = 0; u < N; u++)
              for (Nodo *p = g->cabeza[u]; p != NULL; p = p->sig)
                  if (p->vertice == v) n++;
          return n;
      }`),
  },

  // ------------------------------------------------------------------ función misteriosa
  {
    id: '10-M1',
    tipo: 'misterio',
    estructura: MATRIZ,
    titulo: '¿Qué cuenta en la matriz?',
    enunciado: 'Predice qué devuelve en cada caso y di qué cuenta. Ejercicio 8 del cuadernillo.',
    ctx: ctxM(SALAS),
    casos: [
      { nombre: 'Las siete salas', inicial: [matriz('adj', SALAS)], llamada: 'misterio(adj)' },
      { nombre: 'Sin F-G', inicial: [matriz('adj', conAristas(SALAS, 'A-B, A-D, B-C, B-E, C-F, D-E, E-F'))], llamada: 'misterio(adj)' },
      { nombre: 'Un ciclo A-B-C-D-E-F-G-A', inicial: [matriz('adj', conAristas(SALAS, 'A-B, B-C, C-D, D-E, E-F, F-G, G-A'))], llamada: 'misterio(adj)' },
    ],
    observar: ['adj'],
    responder: ['devuelve'],
    solucion: c(`
      int misterio(int adj[N][N]) {
          int r = 0;
          for (int u = 0; u < N; u++) {
              int g = 0;
              for (int v = 0; v < N; v++)
                  g += adj[u][v];
              if (g % 2 == 1) r++;
          }
          return r;
      }`),
    opciones: ['Cuenta los vértices de grado impar.', 'Cuenta las aristas.', 'Cuenta los vértices con algún vecino.', 'Cuenta los vértices de grado par.'],
    correcta: 0,
    explicacion:
      'Suma cada fila (el grado) y cuenta las impares. Nunca puede dar un número impar: la suma de todos los grados es el doble de las aristas, así que es par, y para eso los grados impares tienen que ir de dos en dos.',
  },
  {
    id: '10-M2',
    tipo: 'misterio',
    estructura: MATRIZ,
    titulo: 'Tres a la vez',
    enunciado: 'Predice qué devuelve en cada caso y di qué cuenta.',
    ctx: ctxM(MAPA),
    casos: [
      { nombre: 'El mapa del deck', inicial: [matriz('adj', MAPA)], llamada: 'misterio(adj)' },
      { nombre: 'Con B-C', inicial: [matriz('adj', MAPA_BC)], llamada: 'misterio(adj)' },
      { nombre: 'A, B, C y D todos con todos', inicial: [matriz('adj', conAristas(MAPA, 'A-B, A-C, A-D, B-C, B-D, C-D'))], llamada: 'misterio(adj)' },
    ],
    observar: ['adj'],
    responder: ['devuelve'],
    solucion: c(`
      int misterio(int adj[N][N]) {
          int r = 0;
          for (int u = 0; u < N; u++)
              for (int v = u + 1; v < N; v++)
                  for (int w = v + 1; w < N; w++)
                      if (adj[u][v] && adj[v][w] && adj[u][w]) r++;
          return r;
      }`),
    opciones: ['Cuenta los triángulos: tríos de vértices unidos los tres entre sí.', 'Cuenta los caminos de dos aristas.', 'Cuenta los vértices de grado 3.', 'Cuenta las aristas tres veces.'],
    correcta: 0,
    explicacion: 'Mira cada trío u < v < w una sola vez y lo cuenta si están las tres aristas. El mapa del deck no tiene ninguno; con B-C aparecen A-B-C y B-C-D, y cuatro vértices todos con todos tienen 4.',
  },
  {
    id: '10-M3',
    tipo: 'misterio',
    estructura: RECORRIDOS,
    titulo: 'Varias profundidades',
    enunciado: 'Predice qué devuelve en cada caso y di qué cuenta. (Por el camino `dfs` escribe letras; aquí solo importa lo que devuelve.)',
    ctx: ctxL(MAPA),
    casos: [
      { nombre: 'El mapa del deck', inicial: [listaAdy('g', MAPA)], llamada: 'misterio(g)' },
      { nombre: `Islas: ${nombre(ISLAS)}`, inicial: [listaAdy('g', ISLAS)], llamada: 'misterio(g)' },
      { nombre: 'Sin aristas', inicial: [listaAdy('g', conAristas(MAPA, ''))], llamada: 'misterio(g)' },
    ],
    observar: ['g'],
    responder: ['devuelve'],
    solucion: c(`
      int misterio(ListaAdy *g) {
          int visitado[N] = {0};
          int r = 0;
          for (int u = 0; u < N; u++)
              if (!visitado[u]) {
                  dfs(g, u, visitado);
                  r++;
              }
          return r;
      }`),
    opciones: ['Cuenta las componentes conexas.', 'Cuenta los vértices.', 'Cuenta los vértices aislados.', 'Devuelve 1 si el grafo es conexo y 0 si no.'],
    correcta: 0,
    explicacion:
      '`visitado` **no** se reinicia entre una llamada a `dfs` y la siguiente: lo que marcó un recorrido sigue marcado, así que cada `dfs` nuevo solo descubre una componente que nadie había tocado. Un grafo conexo da 1.',
  },
  {
    id: '10-M4',
    tipo: 'misterio',
    estructura: LISTAS,
    titulo: 'Ida y vuelta en las listas',
    enunciado: 'Predice qué devuelve en cada caso y di qué comprueba.',
    ctx: ctxL(MAPA),
    casos: [
      { nombre: 'El mapa del deck', inicial: [listaAdy('g', MAPA)], llamada: 'misterio(g)' },
      { nombre: 'Arcos A→B, B→A y B→C', inicial: [listaAdy('g', conAristas(MAPA, 'A->B, B->A, B->C'))], llamada: 'misterio(g)' },
      { nombre: 'Arcos A→B y B→A', inicial: [listaAdy('g', conAristas(MAPA, 'A->B, B->A'))], llamada: 'misterio(g)' },
    ],
    observar: ['g'],
    responder: ['devuelve'],
    solucion: c(`
      int misterio(ListaAdy *g) {
          for (int u = 0; u < N; u++)
              for (Nodo *p = g->cabeza[u]; p != NULL; p = p->sig) {
                  int hay = 0;
                  for (Nodo *q = g->cabeza[p->vertice]; q != NULL; q = q->sig)
                      if (q->vertice == u) hay = 1;
                  if (!hay) return 0;
              }
          return 1;
      }`),
    opciones: ['Devuelve 1 si cada arco u→v tiene su vuelta v→u: si las listas son las de un grafo no dirigido.', 'Devuelve 1 si el grafo es conexo.', 'Devuelve 1 si no hay arcos repetidos.', 'Devuelve 1 si hay algún ciclo.'],
    correcta: 0,
    explicacion: 'Para cada arco u→v busca u en la lista de v. Es el `esSimetrica` de la matriz, pero en las listas cuesta mucho más: por cada arco recorre otra lista entera.',
  },
  {
    id: '10-M5',
    tipo: 'misterio',
    estructura: LISTAS,
    titulo: 'Sumando por la lista',
    enunciado: 'Las listas tienen los pesos del mapa del tema 11. Predice qué devuelve y di qué calcula.',
    ctx: ctxL(PESOS),
    casos: [
      { nombre: 'Lista de D', inicial: [listaAdy('g', PESOS)], llamada: 'misterio(g, D)' },
      { nombre: 'Lista de F', inicial: [listaAdy('g', PESOS)], llamada: 'misterio(g, F)' },
      { nombre: 'Lista de A', inicial: [listaAdy('g', PESOS)], llamada: 'misterio(g, A)' },
    ],
    observar: ['g'],
    responder: ['devuelve'],
    solucion: c(`
      int misterio(ListaAdy *g, int u) {
          int r = 0;
          for (Nodo *p = g->cabeza[u]; p != NULL; p = p->sig)
              r += p->peso;
          return r;
      }`),
    opciones: ['Suma los pesos de las aristas de u.', 'Cuenta los vecinos de u.', 'Devuelve la arista más cara de u.', 'Suma los vértices vecinos de u.'],
    correcta: 0,
    explicacion: 'Recorre la lista de u sumando el campo `peso` de cada nodo: el coste de todos los pasillos que salen de u.',
  },
  {
    id: '10-M6',
    tipo: 'misterio',
    estructura: DIJKSTRA,
    titulo: 'Siguiendo a pred',
    enunciado: '`pred` es el que deja `dijkstra` desde C en el mapa con pesos. Predice qué devuelve y di qué calcula.',
    ctx: ctxP(PESOS),
    casos: [
      { nombre: 'Hasta F', inicial: [matriz('g', PESOS, true), vectorG('pred', dijkstraTS(PESOS, 2).pred)], llamada: 'misterio(pred, F)' },
      { nombre: 'Hasta B', inicial: [matriz('g', PESOS, true), vectorG('pred', dijkstraTS(PESOS, 2).pred)], llamada: 'misterio(pred, B)' },
      { nombre: 'Hasta C', inicial: [matriz('g', PESOS, true), vectorG('pred', dijkstraTS(PESOS, 2).pred)], llamada: 'misterio(pred, C)' },
    ],
    observar: ['pred'],
    responder: ['devuelve'],
    solucion: c(`
      int misterio(int pred[N], int v) {
          int n = 0;
          while (pred[v] != -1) {
              v = pred[v];
              n++;
          }
          return n;
      }`),
    opciones: ['Cuenta las aristas del camino mínimo desde el origen hasta v.', 'Devuelve el coste del camino mínimo hasta v.', 'Cuenta los vértices alcanzables desde v.', 'Devuelve el vértice anterior a v.'],
    correcta: 0,
    explicacion: 'Sube por `pred` desde v hasta el origen (el único con −1) contando los saltos: F ← E ← D ← C son 3 aristas, aunque cuesten 11. Es el número de aristas, no el coste.',
  },
  {
    id: '10-M7',
    tipo: 'misterio',
    estructura: DIJKSTRA,
    titulo: 'Los que se quedan en INF',
    enunciado: 'Predice qué devuelve en cada caso y di qué cuenta.',
    ctx: ctxP(PESOS),
    casos: [
      { nombre: 'Mapa con pesos, desde C', inicial: [matriz('g', PESOS, true)], llamada: 'misterio(g, C)' },
      { nombre: `Con islas (${nombre(PESOS_ISLA)}), desde C`, inicial: [matriz('g', PESOS_ISLA, true)], llamada: 'misterio(g, C)' },
      { nombre: 'Con islas, desde D', inicial: [matriz('g', PESOS_ISLA, true)], llamada: 'misterio(g, D)' },
    ],
    observar: ['g'],
    responder: ['devuelve'],
    solucion: c(`
      int misterio(int g[N][N], int org) {
          int dist[N], pred[N], r = 0;
          dijkstra(g, org, dist, pred);
          for (int v = 0; v < N; v++)
              if (dist[v] == INF) r++;
          return r;
      }`),
    opciones: ['Cuenta los vértices a los que no se llega desde org.', 'Cuenta los vértices a los que se llega desde org.', 'Cuenta los vértices sin aristas.', 'Devuelve la distancia al más lejano.'],
    correcta: 0,
    explicacion: 'Después de Dijkstra, un vértice sigue en INF si no se ha podido relajar nunca: no hay camino desde el origen. Desde D solo se llega a E.',
  },
  {
    id: '10-M8',
    tipo: 'misterio',
    estructura: FLOYD,
    titulo: '¿Qué cuenta después de Floyd?',
    enunciado: '`dist` es lo que deja `floyd`. Predice qué devuelve y di qué cuenta.',
    ctx: ctxP({ ...F4, aristas: [] }),
    casos: [
      { nombre: `Cuatro vértices: ${nombre(F4)}`, inicial: [matrizValores('dist', floydTS(F4))], llamada: 'misterio(dist)' },
      { nombre: 'Sin el arco D→A', inicial: [matrizValores('dist', floydTS(F4_SIN_DA))], llamada: 'misterio(dist)' },
    ],
    observar: ['dist'],
    responder: ['devuelve'],
    solucion: c(`
      int misterio(int dist[N][N]) {
          int r = 0;
          for (int i = 0; i < N; i++)
              for (int j = i + 1; j < N; j++)
                  if (dist[i][j] < INF && dist[j][i] < INF)
                      r++;
          return r;
      }`),
    opciones: ['Cuenta las parejas de vértices que se comunican en los dos sentidos.', 'Cuenta los arcos.', 'Cuenta las parejas que no se comunican.', 'Cuenta los caminos mínimos que pasan por un intermedio.'],
    correcta: 0,
    explicacion: 'Con el de cuatro vértices todos llegan a todos: las seis parejas. Sin D→A, D se queda sin salidas y C solo llega a D: la única pareja que se comunica en los dos sentidos es A–B (por el arco B→A).',
  },
];

// ---------------------------------------------------------------- traces of the topic 11 paper booklet

const ENUN_DIJ = 'Una fila por iteración: qué vértice se visita y, en cada celda, la distancia y su predecesor.';
const ENUN_FLOYD = 'Una matriz por cada k, fijándote en lo que cambia.';

const TRAZAS: EjTrazaGrafo[] = [
  {
    id: '11-T1',
    tipo: 'trazaGrafo',
    estructura: DIJKSTRA,
    titulo: 'Dijkstra con cinco vértices',
    enunciado: `Aplica Dijkstra desde A sobre este grafo **no dirigido**. ${ENUN_DIJ}`,
    alg: 'dijkstra',
    nombres: 'ABCDE',
    aristas: 'A-B 4, A-C 1, B-C 2, B-D 5, B-E 6, C-E 8, D-E 2',
    pos: [[0, 1], [1, 0], [1, 2], [2, 0], [2, 2]],
    origen: 'A',
    pistas: ['Empieza por A, que tiene distancia 0. Después visita siempre el no visitado con menor distancia.', 'B no se queda en 4: mira lo que cuesta llegar pasando por C.'],
    explicacion: 'Orden de visita A, C, B, D, E. B baja de 4 a 3 (A–C–B). E empata al visitar B (3 + 6 = 9, el mismo 9 que traía por C) y se queda con 9←C: un empate no cambia el predecesor. El B es el que más falla: la arista A–B cuesta 4, pero A–C–B cuesta 3.',
  },
  {
    id: '11-T2',
    tipo: 'trazaGrafo',
    estructura: DIJKSTRA,
    titulo: 'Dijkstra con seis vértices',
    enunciado: `Aplica Dijkstra desde A sobre este grafo **no dirigido**. ${ENUN_DIJ} Después, con la última fila, escribe el camino de A a F y su coste.`,
    alg: 'dijkstra',
    nombres: 'ABCDEF',
    aristas: 'A-B 7, A-C 2, B-C 3, B-D 2, C-D 9, C-E 6, D-E 1, D-F 5, E-F 4',
    pos: [[0, 1], [1, 0], [1, 2], [2, 0], [2, 2], [3, 1]],
    origen: 'A',
    camino: ['A', 'F'],
    pistas: ['D se escribe primero desde C, pero no se queda ahí.', 'Para el camino, lee pred hacia atrás desde F: F←?, y así hasta llegar a A.'],
    explicacion: 'Bajan después de escritos B (7 → 5) y D (11 → 7). E y F empatan una vez cada uno y no cambian. Camino de A a F, leyendo pred hacia atrás (F←D, D←B, B←C, C←A): A-C-B-D-F, coste 2 + 3 + 2 + 5 = 12. D se escribe primero con 11 por la arista C–D (9) y baja a 7 por B: la arista directa no era la buena.',
  },
  {
    id: '11-T3',
    tipo: 'trazaGrafo',
    estructura: DIJKSTRA,
    titulo: 'Dijkstra dirigido, y uno al que no se llega',
    enunciado: `Aplica Dijkstra desde S sobre este grafo **dirigido**, tal cual el código de clase. ${ENUN_DIJ} ¿Qué le pasa a D?`,
    alg: 'dijkstra',
    nombres: 'SABCDT',
    aristas: 'S->A 4, S->B 1, B->A 2, A->C 3, B->C 7, D->C 1, C->T 2, D->T 3',
    pos: [[0, 1], [1, 0], [1, 2], [2, 0], [2, 2], [3, 1]],
    origen: 'S',
    pistas: ['En un grafo dirigido, al visitar u solo se miran las flechas que salen de u.', 'El código de clase da N vueltas: también visita al que se ha quedado en ∞.'],
    explicacion: 'A baja de 4 a 3 (S→B→A) y C de 8 a 6 (S→B→A→C). A D no llega ninguna flecha, así que su distancia se queda en ∞: el código de clase lo visita el último, con ∞, y como ∞ + algo nunca mejora nada, no cambia ninguna celda. Fíjate en el sentido: D→C existe, pero C→D no.',
  },
  {
    id: '11-T4',
    tipo: 'trazaGrafo',
    estructura: DIJKSTRA,
    titulo: 'Dijkstra con siete vértices y empates',
    enunciado: `Aplica Dijkstra desde A sobre este grafo **no dirigido**. ${ENUN_DIJ} Después di cuántas relajaciones empatan.`,
    alg: 'dijkstra',
    nombres: 'ABCDEFG',
    aristas: 'A-B 2, A-C 5, B-C 3, B-D 6, C-D 4, C-E 4, D-E 1, D-F 3, E-G 5, F-G 2',
    pos: [[0, 1], [1, 0], [1, 2], [2, 0], [2, 2], [3, 0], [3, 2]],
    origen: 'A',
    empates: true,
    pistas: ['Una relajación solo cambia algo si sale estrictamente menor: si sale igual, se queda el predecesor que había.'],
    explicacion: 'Dos empates: C al visitar B (2 + 3 = 5, lo mismo que la arista A–C) y E al visitar D (8 + 1 = 9, el mismo 9 que traía por C). En los dos se queda el predecesor que había. D, al visitar C, no empata: 5 + 4 = 9 es peor que el 8 que ya tenía. Solo G baja después de escrito: de 14 (por E) a 13 (por F). Con «≤» en vez de «<», C pasaría a 5←B y E a 9←D: las distancias serían las mismas, pero el árbol de caminos cambiaría.',
  },
  {
    id: '11-T5',
    tipo: 'trazaGrafo',
    estructura: DIJKSTRA,
    titulo: 'Dijkstra dirigido desde D',
    enunciado: `Aplica Dijkstra desde D sobre este grafo **dirigido**. ${ENUN_DIJ} Después escribe el camino de D a G y su coste.`,
    alg: 'dijkstra',
    nombres: 'ABCDEFG',
    aristas: 'D->A 3, D->B 8, A->B 4, A->C 9, B->C 2, B->E 6, C->E 2, C->F 1, F->G 2, E->G 7, G->C 1',
    pos: [[1, 0], [1, 2], [2, 0], [0, 1], [2, 2], [3, 0], [3, 2]],
    origen: 'D',
    camino: ['D', 'G'],
    pistas: ['El origen no es A: la columna D es la que empieza a 0.'],
    explicacion: 'Bajan después de escritos B (8 → 7), C (12 → 9) y E (13 → 11). Camino de D a G: G←F, F←C, C←B, B←A, A←D, es decir D-A-B-C-F-G, coste 3 + 4 + 2 + 1 + 2 = 12. G→C no sirve de nada desde D, porque a G se llega después de C.',
  },
  {
    id: '11-T6',
    tipo: 'trazaGrafo',
    estructura: FLOYD,
    titulo: 'Floyd con tres vértices',
    enunciado: `Aplica Floyd a este grafo **dirigido**. ${ENUN_FLOYD}`,
    alg: 'floyd',
    nombres: 'ABC',
    aristas: 'A->B 4, A->C 6, B->C 1, C->A 2',
    pos: [[0, 0], [1.6, 0], [0.8, 1.4]],
    pistas: ['Con k fijo, dist[i][j] cambia si dist[i][k] + dist[k][j] es menor.', 'Con tres vértices, en cada k solo hay dos casillas que mirar: las que no están en la fila, la columna ni la diagonal.'],
    explicacion: 'k = A: C→B 6; k = B: A→C 5; k = C: B→A 3. A→C baja de 6 a 5 pasando por B: la arista directa no era la buena.',
  },
  {
    id: '11-T7',
    tipo: 'trazaGrafo',
    estructura: FLOYD,
    titulo: 'Floyd con cuatro vértices',
    enunciado: `Aplica Floyd a este grafo **dirigido**. ${ENUN_FLOYD}`,
    alg: 'floyd',
    nombres: 'ABCD',
    aristas: 'A->B 3, A->D 7, B->A 8, B->C 2, C->D 1, D->A 2',
    pos: [[0, 0], [1.6, 0], [1.6, 1.4], [0, 1.4]],
    pistas: ['Comprueba cada cambio con la suma concreta: con k = A, B→D es 8 + 7.'],
    explicacion: 'k = A: B→D 15, D→B 5; k = B: A→C 5, D→C 7; k = C: A→D 6, B→D 3; k = D: B→A 5, C→A 3, C→B 6. B→D baja dos veces: 15 con k = A (8 + 7) y 3 con k = C (2 + 1).',
  },
  {
    id: '11-T8',
    tipo: 'trazaGrafo',
    estructura: FLOYD,
    titulo: 'Floyd con cuatro vértices, no dirigido',
    enunciado: `Aplica Floyd a este grafo **no dirigido**. ${ENUN_FLOYD} ¿Qué tienen de especial todas las matrices?`,
    alg: 'floyd',
    nombres: 'ABCD',
    aristas: 'A-B 5, A-C 1, B-C 7, B-D 3, C-D 1',
    pos: [[0, 0], [1.6, 0], [0, 1.4], [1.6, 1.4]],
    pistas: ['Cada arista vale en los dos sentidos: lo que cambia en i→j cambia igual en j→i.'],
    explicacion: 'k = A: B→C 6, C→B 6; k = B: A→D 8, D→A 8; k = C: A→D 2, D→A 2; k = D: B→C 4, C→B 4. Todas son simétricas: cada arista vale en los dos sentidos, así que cada cambio sale dos veces (i→j y j→i) y basta con calcular la mitad. B–C empieza en 7 y acaba en 4 (B-D-C), con dos bajadas: 6 con k = A y 4 con k = D.',
  },
  {
    id: '11-T9',
    tipo: 'trazaGrafo',
    estructura: FLOYD,
    titulo: 'Floyd con cinco vértices',
    enunciado: `Aplica Floyd a este grafo **dirigido**. ${ENUN_FLOYD}`,
    alg: 'floyd',
    nombres: 'ABCDE',
    aristas: 'A->B 2, B->C 3, B->E 6, C->D 4, D->B 2, D->E 1, E->A 5',
    pos: [[0, 0.6], [1, 0], [2, 0.6], [1.6, 1.8], [0.4, 1.8]],
    pistas: ['Con k = A solo puede cambiar la fila de quien llega a A.'],
    explicacion: 'k = A: E→B 7; k = B: A→C 5, A→E 8, D→C 5, E→C 10; k = C: A→D 9, B→D 7, E→D 14; k = D: C→B 6, C→E 5; k = E: B→A 11, C→A 10, D→A 6. En k = A solo puede cambiar la fila de E, que es el único que llega a A.',
  },
  {
    id: '11-T10',
    tipo: 'trazaGrafo',
    estructura: FLOYD,
    titulo: 'Floyd con cinco vértices y los caminos',
    enunciado: `Aplica Floyd a este grafo **dirigido**. ${ENUN_FLOYD} Después rellena la matriz \`pred\` final (\`pred[i][j]\` es el vértice anterior a j en el camino de i a j) y reconstruye con ella el camino de D a C.`,
    alg: 'floyd',
    nombres: 'ABCDE',
    aristas: 'A->B 9, A->D 4, B->C 5, C->A 8, C->D 7, D->E 5, E->A 5',
    pos: [[1, 0], [2, 0.7], [1.6, 1.8], [0.4, 1.8], [0, 0.7]],
    pred: true,
    camino: ['D', 'C'],
    pistas: ['pred[i][j] empieza siendo i si hay arco i→j; cuando dist[i][j] cambia con k, pasa a ser pred[k][j].', 'Para el camino, lee siempre la fila de D: pred[D][C], luego pred[D][ese]... Nunca saltes a la fila del intermedio.'],
    explicacion: 'Camino de D a C, leyendo siempre la fila de D: pred[D][C] = B, pred[D][B] = A, pred[D][A] = E, pred[D][E] = D. Es D-E-A-B-C, coste 5 + 5 + 9 + 5 = 24. Nunca se salta a la fila del intermedio.',
  },
];

export const tema10: Tema = {
  id: '10-11',
  titulo: 'Grafos',
  resumen:
    'Los temas 10 y 11 juntos: la matriz y las listas de adyacencia, los recorridos en anchura y en profundidad, Dijkstra y Floyd. El código es el de grafo_matriz.c, grafo_lista.c, dijkstra.c y floyd.c, y muchos vienen de las tandas y los cuadernillos.',
  ejercicios: [...TRAZAS, ...porTipo(ejercicios, (e) => e.estructura ?? MATRIZ)],
  ordenEstructuras: [MATRIZ, LISTAS, RECORRIDOS, DIJKSTRA, FLOYD],
};
