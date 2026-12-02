// The structures of the Laboratorio: every list, stack and queue of the course projects,
// created and empty, with all the functions of their .c files ready to be called (they run
// as a single step, like in Visualizar). Built from the same catalogs as Visualizar.

import { ReactNode } from 'react';
import { temaVisible } from '../ejercicios/registro';
import { DibujoLista } from '../listas/DibujoLista';
import { LISTAS } from '../listas/catalogo';
import { construirLista } from '../listas/preparar';
import { trocear } from '../listas/trocear';
import { Contexto, Memoria } from '../memoria/modelo';
import { QueueDrawing } from '../queues/QueueDrawing';
import { COLAS } from '../queues/catalog';
import { buildQueue } from '../queues/prepare';
import { StackDrawing } from '../stacks/StackDrawing';
import { PILAS } from '../stacks/catalog';
import { buildStack } from '../stacks/prepare';
import { GrupoVer } from './SelectorTipo';
import { DibujoVector } from '../dibujo/DibujoVector';
import { construir, CTX_VECTOR, entero, vector } from '../memoria/construir';
import { AlgId, ALGORITMOS } from '../ordenacion/pasos';
import { construirArbol, construirAVL, CTX_ARBOL, CTX_AVL, srcArbol, srcArbolAVL, srcNodo, srcNodoAVL } from '../arboles/catalogo';
import { DibujoArbol } from '../arboles/DibujoArbol';
import { ctxGrafo, Familia, Grafo, GRAFOS, listaAdy, matriz, srcDijkstra, srcFloyd, srcLista, srcMatriz } from '../grafos/catalogo';
import { DibujoGrafo } from '../grafos/DibujoGrafo';
import { Constructor } from '../memoria/construir';
import { memoriaVacia } from '../memoria/modelo';


export interface MesaLab {
  id: string;
  grupo: GrupoVer;
  nombre: string;
  corto: string;
  familia?: string;
  resumen: string;
  ctx: Contexto; // with every function of the project as preludio
  inicial: () => Memoria;
  dibujar: (mem: Memoria, prev?: Memoria, mini?: boolean, historia?: Memoria[]) => ReactNode;
  /** Headers of the functions that can be called. */
  funciones: string[];
  ejemplo: string;
  /** Code already in the editor when the table opens. */
  codigoInicial?: string;
}

/** Printing is left out: the students do not print. */
const sinImprimir = (n: string) => !/^(mostrar|imprimir)/.test(n);

function funcionesDe(fuentes: string[]): { preludio: string; cabeceras: string[] } {
  const fs = fuentes.flatMap((s) => [...trocear(s).funciones.values()]).filter((f) => sinImprimir(f.nombre));
  const cabecera = (texto: string) =>
    texto
      .split('\n')
      .find((l) => /\w+\s*\(/.test(l) && !/^\s*(\/\/|\/\*|\*)/.test(l))!
      .replace(/\s*\{\s*$/, '')
      .trim();
  return { preludio: fs.map((f) => f.texto).join('\n\n'), cabeceras: fs.map((f) => cabecera(f.texto)) };
}

const listas: MesaLab[] = LISTAS.map((t) => {
  const { preludio, cabeceras } = funcionesDe([t.srcNodo, t.srcLista]);
  const [crear, asignar] = t.nodo === 'Nodo' ? ['crearNodo', 'asignarValor'] : ['crearNodoDoble', 'asignarValorNodoDoble'];
  const ins = `insertarPrincipio${t.sufijo}`;
  return {
    id: t.id,
    grupo: 'listas',
    nombre: t.nombre,
    corto: t.corto,
    resumen: t.resumen.slice(0, 2).join(' '),
    ctx: { ...t.ctx, preludio },
    inicial: () => construirLista(t, []),
    dibujar: (mem, prev, mini) => <DibujoLista mem={mem} prev={prev} tipo={t} compacto={mini} />,
    funciones: cabeceras,
    ejemplo: [10, 20].map((v, i) => `${t.nodo} *n${i + 1} = ${crear}();\n${asignar}(n${i + 1}, ${v});\n${ins}(lista, n${i + 1});\n`).join(''),
  };
});

const pilas: MesaLab[] = PILAS.map((t) => {
  const { preludio, cabeceras } = funcionesDe([t.src]);
  const push = t.operaciones.find((o) => o.args[0] === 'valor')!.fn;
  const pop = t.operaciones.find((o) => o.args[0] === '&valor' && o.grupo === 'Apilar y desapilar')!.fn;
  return {
    id: t.id,
    grupo: 'pilas',
    nombre: t.nombre,
    corto: t.corto,
    resumen: t.resumen.slice(0, 2).join(' '),
    ctx: { ...t.ctx, preludio },
    inicial: () => buildStack(t, []),
    dibujar: (mem, prev) => <StackDrawing mem={mem} prev={prev} tipo={t} />,
    funciones: cabeceras,
    ejemplo: `${push}(pila, 4);\n${push}(pila, 7);\n${push}(pila, 1);\n${pop}(pila, &valor);\n`,
  };
});

const colas: MesaLab[] = COLAS.map((t) => {
  const { preludio, cabeceras } = funcionesDe([t.src, ...t.otros]);
  const meter = t.operaciones.find((o) => o.args[0] === 'x')!;
  const sacar = t.operaciones.find((o) => o.args[0] === '&x' && o.grupo === 'Insertar y extraer')!;
  const con = (v: number, p: number) => `${meter.fn}(cola, ${v}${meter.args.includes('prioridad') ? `, ${p}` : ''});\n`;
  return {
    id: t.id,
    grupo: 'colas',
    nombre: t.nombre,
    corto: t.corto,
    familia: t.familia,
    resumen: t.resumen.slice(0, 2).join(' '),
    ctx: { ...t.ctx, preludio },
    inicial: () => buildQueue(t, { valores: [], prioridades: [], frente: 0 }),
    dibujar: (mem, prev) => <QueueDrawing mem={mem} prev={prev} tipo={t} />,
    funciones: cabeceras,
    ejemplo: con(5, 2) + con(8, 0) + con(3, 1) + `${sacar.fn}(cola, ${sacar.args.join(', ')});\n`,
  };
});

/** Topic 7: an int array with every function of ordenacion.c, to sort it by hand or with them. */
const ordenacion: MesaLab[] = (() => {
  const envoltorios = `
void ordMezcla(int v[], int n) {
    int aux[n];
    mezclaRec(v, aux, 0, n - 1);
}

void ordRapida(int v[], int n) {
    rapidaRec(v, 0, n - 1);
}`;
  const { preludio, cabeceras } = funcionesDe([CTX_VECTOR.preludio!, ...ALGORITMOS.map((a) => a.codigo), envoltorios]);
  const ctx = { ...CTX_VECTOR, preludio };
  const dibujar: MesaLab['dibujar'] = (mem, prev, mini) => <DibujoVector mem={mem} prev={prev} compacto={mini} />;
  const conDatos = (datos: number[]) => () => construir(CTX_VECTOR, [vector('v', datos), entero('n', datos.length)]);
  const FAMILIA: Record<AlgId, string> = { seleccion: 'Sencillos', insercion: 'Sencillos', burbuja: 'Sencillos', mezcla: 'Divide y vencerás', rapida: 'Divide y vencerás', binaria: 'Búsqueda' };
  const CORTO: Record<AlgId, string> = { seleccion: 'Selection', insercion: 'Insertion', burbuja: 'Bubble', mezcla: 'Merge', rapida: 'Quicksort', binaria: 'Binaria' };
  const LLAMADA: Record<AlgId, string> = {
    seleccion: 'ordSeleccion(v, n);',
    insercion: 'ordInsercion(v, n);',
    burbuja: 'ordBurbuja(v, n);',
    mezcla: 'int aux[n];\nmezclaRec(v, aux, 0, n - 1);',
    rapida: 'rapidaRec(v, 0, n - 1);',
    binaria: 'int pos = busquedaBinaria(v, n, 23);',
  };
  // one table per algorithm: its example is the code of the deck, so it runs line by line
  const porAlgoritmo: MesaLab[] = ALGORITMOS.map((a) => {
    const datos = a.id === 'binaria' ? [2, 5, 8, 12, 16, 23, 38, 56, 72, 91] : [5, 2, 8, 1, 4];
    return {
      id: a.id,
      grupo: 'ordenacion',
      nombre: a.nombre,
      corto: CORTO[a.id],
      familia: FAMILIA[a.id],
      resumen: `${a.idea} Empiezas con \`v = {${datos.join(', ')}}\` y \`n = ${datos.length}\`: el código ya está cargado: pulsa «Paso a paso» para verlo, o cámbialo y prueba tu versión.`,
      ctx,
      inicial: conDatos(datos),
      dibujar,
      funciones: cabeceras,
      ejemplo: `${a.codigo}\n\n${LLAMADA[a.id]}\n`,
      codigoInicial: `${a.codigo}\n\n${LLAMADA[a.id]}\n`,
    };
  });
  return [
    ...porAlgoritmo,
    {
      id: 'array',
      grupo: 'ordenacion',
      nombre: 'Array libre',
      corto: 'Libre',
      familia: 'Libre',
      resumen:
        'Empiezas con `int v[] = {5, 2, 8, 1, 4}` y `n = 5`. Escribe tu propia ordenación (funciones incluidas) y mírala paso a paso, o declara más arrays, como `int w[] = {9, 3, 7};` o `int aux[8];`.',
      ctx,
      inicial: conDatos([5, 2, 8, 1, 4]),
      dibujar,
      funciones: cabeceras,
      ejemplo: `void miBurbuja(int v[], int n) {
    for (int i = 0; i < n - 1; i++)
        for (int j = 0; j < n - 1 - i; j++)
            if (v[j] > v[j + 1])
                intercambiar(&v[j], &v[j + 1]);
}

miBurbuja(v, n);
int pos = busquedaBinaria(v, n, 4);
`,
    },
  ];
})();

/** Topics 8 and 9: the tree of the Arboles project, empty or with an example, with every function of Nodo.c and Arbol.c. */
const arboles: MesaLab[] = (() => {
  const { preludio, cabeceras } = funcionesDe([srcNodo, srcArbol]);
  const ctx = { ...CTX_ARBOL, preludio };
  const dibujar: MesaLab['dibujar'] = (mem, prev, mini, historia) => <DibujoArbol mem={mem} prev={prev} compacto={mini} historia={historia} />;
  const EJEMPLO = [8, 3, 10, 1, 6, 14, 4];
  return [
    {
      id: 'abb-vacio',
      grupo: 'arboles',
      nombre: 'Árbol vacío',
      corto: 'Vacío',
      resumen: 'Empiezas con `arbol` creado y vacío (`arbol->raiz` es `NULL`). Inserta con `insertar(arbol, x)` o cuelga los nodos tú con `crearNodo` y `establecerIzquierda`, y recórrelo con `preOrden(arbol->raiz)`: lo que escribe printf sale debajo del dibujo.',
      ctx,
      inicial: () => construirArbol([]),
      dibujar,
      funciones: cabeceras,
      ejemplo: [50, 30, 70, 20, 40, 60].map((v) => `insertar(arbol, ${v});\n`).join('') + 'inOrden(arbol->raiz);\n',
    },
    {
      id: 'abb-ejemplo',
      grupo: 'arboles',
      nombre: 'Árbol con datos',
      corto: 'Con datos',
      resumen: `Empiezas con el ABB que dejan \`insertar\` de ${EJEMPLO.join(', ')}. Escribe tus propias funciones recursivas sobre él y míralas paso a paso: arriba del dibujo salen las llamadas en curso.`,
      ctx,
      inicial: () => construirArbol(EJEMPLO),
      dibujar,
      funciones: cabeceras,
      ejemplo: `int sumar(Nodo *raiz) {
    if (raiz == NULL) return 0;
    return raiz->valor + sumar(raiz->izquierda) + sumar(raiz->derecha);
}

int total = sumar(arbol->raiz);
eliminar(arbol, 3);
`,
    },
    (() => {
      const avl = funcionesDe([srcNodoAVL, srcArbolAVL]);
      const fns = avl.cabeceras.filter((c) => !/\b(dibujar|mostrarArbol)\s*\(/.test(c));
      return {
        id: 'avl',
        grupo: 'arboles' as const,
        nombre: 'Árbol AVL',
        corto: 'AVL',
        resumen:
          'Empiezas con un AVL creado y vacío, con las funciones del proyecto AVL: `insertar` y `eliminar` ya reequilibran. Mete los valores en orden y mira cómo rota: debajo de cada nodo salen su altura (`h`) y su factor de equilibrio (`fe`).',
        // the print functions that use %*s and %+d are left out of CTX_AVL
        ctx: CTX_AVL,
        inicial: () => construirAVL([]),
        dibujar,
        funciones: fns,
        ejemplo: [10, 20, 30, 40, 50, 25].map((v) => `insertar(arbol, ${v});\n`).join('') + 'int ok = esAVL(arbol);\n',
      };
    })(),
  ];
})();

/** Topics 10 and 11: the level map in a matrix, in lists and with weights, with every function of its project. */
const grafos: MesaLab[] = (() => {
  const mesa = (id: string, nombre: string, corto: string, familia: string, fam: Familia, g: Grafo, srcs: string[], inicial: () => Memoria, resumen: string, ejemplo: string): MesaLab => {
    const { preludio, cabeceras } = funcionesDe(srcs);
    const ctx = { ...ctxGrafo(fam, g), preludio };
    return {
      id,
      grupo: 'grafos',
      nombre,
      corto,
      familia,
      resumen,
      ctx,
      inicial,
      dibujar: (mem, prev, mini) => <DibujoGrafo mem={mem} prev={prev} ctx={ctx} compacto={mini} />,
      funciones: cabeceras,
      ejemplo,
    };
  };
  const conPartes = (fam: Familia, g: Grafo, partes: Constructor[]) => () => {
    const m = memoriaVacia();
    partes.forEach((p) => p(m, ctxGrafo(fam, g)));
    return m;
  };
  return [
    mesa(
      'grafo-matriz-lab',
      'Matriz de adyacencia',
      'Matriz',
      'Tema 10',
      'matriz',
      GRAFOS.mapa,
      [srcMatriz],
      conPartes('matriz', GRAFOS.mapa, [matriz('adj', GRAFOS.mapa)]),
      'Empiezas con `int adj[N][N]` con el mapa del deck (seis salas, de A a F). Llama a `anadirArista(adj, A, F)` o escribe tus funciones sobre la matriz; `N` y las letras son constantes.',
      `int grado(int adj[N][N], int u) {
    int g = 0;
    for (int v = 0; v < N; v++)
        if (existeArista(adj, u, v)) g++;
    return g;
}

anadirArista(adj, A, F);
int gA = grado(adj, A);
`,
    ),
    mesa(
      'grafo-lista-lab',
      'Listas de adyacencia',
      'Listas',
      'Tema 10',
      'lista',
      GRAFOS.mapa,
      [srcLista],
      conPartes('lista', GRAFOS.mapa, [listaAdy('g', GRAFOS.mapa)]),
      'Empiezas con el mapa del deck en listas: `g` apunta al `ListaAdy` (en el proyecto es `ListaAdy g;` y se pasa `&g`). Recórrelo con `bfs(g, A)` o `dfsDesde(g, A)`, o escribe tus funciones: lo que escribe printf sale debajo.',
      `int gradoLista(ListaAdy *g, int u) {
    int n = 0;
    for (Nodo *p = g->cabeza[u]; p != NULL; p = p->sig) n++;
    return n;
}

int gC = gradoLista(g, C);
bfs(g, A);
`,
    ),
    mesa(
      'grafo-pesos-lab',
      'Grafo con pesos',
      'Con pesos',
      'Tema 11',
      'pesos',
      GRAFOS.pesos,
      [srcDijkstra, srcFloyd],
      conPartes('pesos', GRAFOS.pesos, [matriz('g', GRAFOS.pesos, true)]),
      'Empiezas con `int g[N][N]` con los pesos del mapa del deck (0 = no hay pasillo). Tienes `dijkstra` y `floyd`: declara los arrays que necesites, como `int dist[N], pred[N];`.',
      `int dist[N], pred[N];
dijkstra(g, C, dist, pred);
int v = F;
while (v != -1) {
    printf("%c ", 'A' + v);
    v = pred[v];
}
`,
    ),
  ];
})();

const TEMA: Record<GrupoVer, string> = { listas: '2', pilas: '3', colas: '4', ordenacion: '7', arboles: '8-9', grafos: '10-11' };

/** Only the structures of the visible topics. */
export const MESAS: MesaLab[] = [...listas, ...pilas, ...colas, ...ordenacion, ...arboles, ...grafos].filter((m) => temaVisible(TEMA[m.grupo]));
