// Topic 9, AVL trees: rotations by hand, the balancing functions and their typical bugs, on
// Nodo.c and Arbol.c of the AVL project (the node keeps its height: empty -1, a leaf 0). The
// static functions of Arbol.c (actualizarAltura, factorEquilibrio, rotarDerecha, rotarIzquierda,
// reequilibrar...) are available in every exercise, except the one to be written.

import { arbolAVL, CTX_AVL, raizFormaAVL } from '../arboles/catalogo';
import { c } from './sangrado';
import { EjCodigo } from './tipos';

const ctx = CTX_AVL;
const AVL = 'AVL';

/** The four unbalanced cases, named by where the extra weight is. */
const II = '30(20(10,),)';
const DD = '10(,20(,30))';
const ID = '30(10(,20),)';
const DI = '10(,30(20,))';
const BIEN = '20(10,30)';

const ROTACIONES = ['rotarDerecha()', 'rotarIzquierda()', 'reequilibrar()', 'insertar()'];

export const EJERCICIOS_AVL: (EjCodigo & { estructura: string })[] = [
  // ------------------------------------------------------------------ a mano
  {
    id: '9-01',
    tipo: 'programar',
    estructura: AVL,
    titulo: 'Rotación simple a la derecha, a mano',
    enunciado:
      'El árbol de `raiz` está cargado a la izquierda (30, su hijo 20 y su nieto 10: el 30 tiene `fe = +2`). Rótalo a la derecha a mano, sin llamar a `rotarDerecha`: el 20 tiene que quedar arriba y `raiz` apuntándolo. Deja bien las **alturas** guardadas (una hoja mide 0).',
    pistas: ['Llama `b` al hijo izquierdo. El 30 pasa a ser el hijo derecho de `b`.', 'El 30 se queda hoja (altura 0) y el 20 tiene altura 1. Cambia `raiz` al final.'],
    alResolver: 'El valor de en medio sube y los otros dos quedan como hijos: el inorden (10, 20, 30) no cambia, solo la forma.',
    ctx,
    casos: [{ nombre: II, inicial: [raizFormaAVL('raiz', II)] }],
    observar: ['raiz'],
    prohibidos: ROTACIONES,
    solucion: c(`
      Nodo *b = raiz->izquierda;
      raiz->izquierda = b->derecha;
      b->derecha = raiz;
      raiz->altura = 0;
      b->altura = 1;
      raiz = b;`),
  },
  {
    id: '9-02',
    tipo: 'programar',
    estructura: AVL,
    titulo: 'Rotación simple a la izquierda, a mano',
    enunciado: 'Ahora pesa la derecha: 10, su hijo 20 y su nieto 30 (`fe = -2` en el 10). Rótalo a la izquierda a mano, sin `rotarIzquierda`, y deja bien las alturas.',
    pistas: ['Es la de antes en el espejo: `b` es el hijo derecho y el 10 pasa a ser su hijo izquierdo.'],
    ctx,
    casos: [{ nombre: DD, inicial: [raizFormaAVL('raiz', DD)] }],
    observar: ['raiz'],
    prohibidos: ROTACIONES,
    solucion: c(`
      Nodo *b = raiz->derecha;
      raiz->derecha = b->izquierda;
      b->izquierda = raiz;
      raiz->altura = 0;
      b->altura = 1;
      raiz = b;`),
  },
  {
    id: '9-03',
    tipo: 'programar',
    estructura: AVL,
    titulo: 'El subárbol de en medio',
    enunciado:
      'El 50 tiene `fe = +2`: su hijo izquierdo es el 30, que tiene al 20 (con el 10 debajo) y al **40**. Rota a la derecha a mano. ¿Dónde acaba el 40? Deja bien las alturas.',
    pistas: ['El 40 es mayor que 30 y menor que 50: tiene que acabar a la izquierda del 50.', 'Después de rotar, el 50 tiene como hijos al 40 y al 60 (altura 1) y el 30 a 20 y 50 (altura 2).'],
    alResolver: 'Es el paso 1 de `rotarDerecha`: el subárbol derecho de `b` pasa a ser el izquierdo de `a`. Sin él, el 30 tendría tres hijos.',
    ctx,
    casos: [{ nombre: '50(30(20(10,),40),60)', inicial: [raizFormaAVL('raiz', '50(30(20(10,),40),60)')] }],
    observar: ['raiz'],
    prohibidos: ROTACIONES,
    solucion: c(`
      Nodo *b = raiz->izquierda;
      raiz->izquierda = b->derecha;
      b->derecha = raiz;
      raiz->altura = 1;
      b->altura = 2;
      raiz = b;`),
  },
  {
    id: '9-04',
    tipo: 'programar',
    estructura: AVL,
    titulo: 'Rotación doble, con dos simples',
    enunciado:
      'El 30 tiene `fe = +2`, pero su hijo izquierdo (el 10) pesa a la **derecha**: es el caso izquierda-derecha. Arréglalo con dos llamadas a `rotarIzquierda` y `rotarDerecha` (que devuelven la nueva raíz del subárbol), sin `reequilibrar`.',
    pistas: ['Una sola rotación a la derecha dejaría el árbol igual de torcido, hacia el otro lado.', 'Primero rota a la izquierda el hijo (y engánchalo en `raiz->izquierda`); después, a la derecha la raíz.'],
    ctx,
    casos: [{ nombre: ID, inicial: [raizFormaAVL('raiz', ID)] }],
    observar: ['raiz'],
    prohibidos: ['reequilibrar()', 'insertar()'],
    solucion: c(`
      raiz->izquierda = rotarIzquierda(raiz->izquierda);
      raiz = rotarDerecha(raiz);`),
  },

  // ------------------------------------------------------------------ escribe la función
  {
    id: '9-05',
    tipo: 'programar',
    estructura: AVL,
    titulo: 'Escribe actualizarAltura',
    enunciado:
      'Completa `actualizarAltura`: guarda en `n` su altura, que es 1 más la mayor de las de sus hijos. Las de los hijos ya están bien guardadas. Ojo: `obtenerAltura(NULL)` devuelve -1, así que una hoja mide 0. En los casos, la raíz tiene una altura vieja.',
    pistas: ['Lee las dos alturas con `obtenerAltura(n->izquierda)` y `obtenerAltura(n->derecha)`.', 'Guárdala con `n->altura = ...` o con `establecerAltura`.'],
    ctx,
    casos: [
      { nombre: '20(10,30(25,)), con h = 0 en la raíz', inicial: [raizFormaAVL('raiz', '20(10,30(25,))', 0)], llamada: 'actualizarAltura(raiz)' },
      { nombre: '20(10,), con h = 5', inicial: [raizFormaAVL('raiz', '20(10,)', 5)], llamada: 'actualizarAltura(raiz)' },
      { nombre: 'Solo el 7, con h = 3', inicial: [raizFormaAVL('raiz', '7', 3)], llamada: 'actualizarAltura(raiz)' },
    ],
    observar: ['raiz'],
    codigoInicial: c(`
      void actualizarAltura(Nodo *n) {

      }`),
    solucion: c(`
      void actualizarAltura(Nodo *n) {
          int hi = obtenerAltura(n->izquierda);
          int hd = obtenerAltura(n->derecha);
          if (hi > hd) n->altura = hi + 1;
          else n->altura = hd + 1;
      }`),
  },
  {
    id: '9-06',
    tipo: 'programar',
    estructura: AVL,
    titulo: 'Escribe factorEquilibrio',
    enunciado: 'Completa `factorEquilibrio`: altura del subárbol izquierdo menos la del derecho (con `obtenerAltura`, que da -1 para `NULL`).',
    ctx,
    casos: [
      { nombre: '20(10,30(25,))', inicial: [raizFormaAVL('raiz', '20(10,30(25,))')], llamada: 'factorEquilibrio(raiz)' },
      { nombre: II, inicial: [raizFormaAVL('raiz', II)], llamada: 'factorEquilibrio(raiz)' },
      { nombre: 'Solo el 7', inicial: [raizFormaAVL('raiz', '7')], llamada: 'factorEquilibrio(raiz)' },
      { nombre: DD, inicial: [raizFormaAVL('raiz', DD)], llamada: 'factorEquilibrio(raiz)' },
    ],
    observar: ['raiz'],
    codigoInicial: c(`
      int factorEquilibrio(Nodo *n) {

      }`),
    solucion: c(`
      int factorEquilibrio(Nodo *n) {
          return obtenerAltura(n->izquierda) - obtenerAltura(n->derecha);
      }`),
  },
  {
    id: '9-07',
    tipo: 'programar',
    estructura: AVL,
    titulo: 'Escribe rotarDerecha',
    enunciado:
      'Completa `rotarDerecha`: sube el hijo izquierdo `b` de `a` y devuelve `b`, la nueva raíz del subárbol. El subárbol derecho de `b` pasa a ser el izquierdo de `a`. Tienes `actualizarAltura`. Se llama así: `raiz = rotarDerecha(raiz);`.',
    pistas: ['Dos enlaces: `a->izquierda = b->derecha;` y `b->derecha = a;`.', 'Actualiza primero la altura de `a` (que ahora está debajo) y después la de `b`.'],
    ctx,
    casos: [
      { nombre: II, inicial: [raizFormaAVL('raiz', II)], llamada: 'raiz = rotarDerecha(raiz)' },
      { nombre: '50(30(20(10,),40),60)', inicial: [raizFormaAVL('raiz', '50(30(20(10,),40),60)')], llamada: 'raiz = rotarDerecha(raiz)' },
    ],
    observar: ['raiz'],
    codigoInicial: c(`
      Nodo *rotarDerecha(Nodo *a) {

      }`),
    solucion: c(`
      Nodo *rotarDerecha(Nodo *a) {
          Nodo *b = a->izquierda;
          a->izquierda = b->derecha;
          b->derecha = a;
          actualizarAltura(a);
          actualizarAltura(b);
          return b;
      }`),
  },
  {
    id: '9-08',
    tipo: 'programar',
    estructura: AVL,
    titulo: 'Escribe rotarIzquierda',
    enunciado: 'Completa `rotarIzquierda`, la simétrica: sube el hijo derecho de `a` y devuelve la nueva raíz. Se llama así: `raiz = rotarIzquierda(raiz);`.',
    ctx,
    casos: [
      { nombre: DD, inicial: [raizFormaAVL('raiz', DD)], llamada: 'raiz = rotarIzquierda(raiz)' },
      { nombre: '20(10,40(30,50(,60)))', inicial: [raizFormaAVL('raiz', '20(10,40(30,50(,60)))')], llamada: 'raiz = rotarIzquierda(raiz)' },
    ],
    observar: ['raiz'],
    codigoInicial: c(`
      Nodo *rotarIzquierda(Nodo *a) {

      }`),
    solucion: c(`
      Nodo *rotarIzquierda(Nodo *a) {
          Nodo *b = a->derecha;
          a->derecha = b->izquierda;
          b->izquierda = a;
          actualizarAltura(a);
          actualizarAltura(b);
          return b;
      }`),
  },
  {
    id: '9-09',
    tipo: 'programar',
    estructura: AVL,
    titulo: 'Escribe reequilibrar',
    enunciado:
      'Completa `reequilibrar`: actualiza la altura de `n`, mira su factor de equilibrio y, si pasa de 1 o de -1, rota con la rotación simple o doble que toque. Devuelve la raíz del subárbol. Tienes `actualizarAltura`, `factorEquilibrio`, `rotarDerecha` y `rotarIzquierda`.',
    pistas: [
      'Si `fe > 1` pesa la izquierda. Si además el hijo izquierdo pesa a la derecha (`fe < 0`), primero rota ese hijo a la izquierda.',
      'Después, la rotación simple a la derecha de `n`. El lado derecho es el espejo.',
    ],
    ctx,
    casos: [
      { nombre: `Izq-izq: ${II}`, inicial: [raizFormaAVL('raiz', II)], llamada: 'raiz = reequilibrar(raiz)' },
      { nombre: `Der-der: ${DD}`, inicial: [raizFormaAVL('raiz', DD)], llamada: 'raiz = reequilibrar(raiz)' },
      { nombre: `Izq-der: ${ID}`, inicial: [raizFormaAVL('raiz', ID)], llamada: 'raiz = reequilibrar(raiz)' },
      { nombre: `Der-izq: ${DI}`, inicial: [raizFormaAVL('raiz', DI)], llamada: 'raiz = reequilibrar(raiz)' },
      { nombre: `Ya equilibrado: ${BIEN}`, inicial: [raizFormaAVL('raiz', BIEN)], llamada: 'raiz = reequilibrar(raiz)' },
    ],
    observar: ['raiz'],
    codigoInicial: c(`
      Nodo *reequilibrar(Nodo *n) {

      }`),
    solucion: c(`
      Nodo *reequilibrar(Nodo *n) {
          if (n == NULL) return NULL;
          actualizarAltura(n);
          int fe = factorEquilibrio(n);
          if (fe > 1) {
              if (factorEquilibrio(n->izquierda) < 0) n->izquierda = rotarIzquierda(n->izquierda);
              return rotarDerecha(n);
          }
          if (fe < -1) {
              if (factorEquilibrio(n->derecha) > 0) n->derecha = rotarDerecha(n->derecha);
              return rotarIzquierda(n);
          }
          return n;
      }`),
  },
  {
    id: '9-10',
    tipo: 'programar',
    estructura: AVL,
    titulo: 'Inserta en un AVL',
    enunciado:
      'Completa `insertarAVL`: inserta `valor` como en un ABB (con `crearNodo`, sin repetidos) y devuelve la raíz del subárbol, pero **reequilibrado**. Se llama así: `raiz = insertarAVL(raiz, 5);`.',
    pistas: ['Es el `insertarNodo` del ABB que devuelve la raíz.', 'Solo cambia el final: en vez de `return raiz;`, `return reequilibrar(raiz);`. Así se reequilibra cada nodo del camino al volver.'],
    alResolver: 'Como `reequilibrar` va en cada vuelta de la recursión, se arregla el nodo más bajo que se desequilibra; al insertar, con eso basta.',
    ctx,
    casos: [
      { nombre: 'Vacío, inserta 5', inicial: [raizFormaAVL('raiz', '')], llamada: 'raiz = insertarAVL(raiz, 5)' },
      { nombre: '20(10,), inserta 5', inicial: [raizFormaAVL('raiz', '20(10,)')], llamada: 'raiz = insertarAVL(raiz, 5)' },
      { nombre: '20(10,30), inserta 25', inicial: [raizFormaAVL('raiz', BIEN)], llamada: 'raiz = insertarAVL(raiz, 25)' },
      { nombre: '20(10,30(,40)), inserta 50', inicial: [raizFormaAVL('raiz', '20(10,30(,40))')], llamada: 'raiz = insertarAVL(raiz, 50)' },
    ],
    observar: ['raiz'],
    codigoInicial: c(`
      Nodo *insertarAVL(Nodo *raiz, int valor) {

      }`),
    solucion: c(`
      Nodo *insertarAVL(Nodo *raiz, int valor) {
          if (raiz == NULL) return crearNodo(valor);
          if (valor < raiz->valor) raiz->izquierda = insertarAVL(raiz->izquierda, valor);
          else if (valor > raiz->valor) raiz->derecha = insertarAVL(raiz->derecha, valor);
          return reequilibrar(raiz);
      }`),
  },
  {
    id: '9-11',
    tipo: 'programar',
    estructura: AVL,
    titulo: '¿Está equilibrado?',
    enunciado: 'Completa `equilibrado`: devuelve 1 si en **todos** los nodos el factor de equilibrio vale -1, 0 o 1, y 0 si no. Las alturas guardadas están bien: usa `factorEquilibrio`.',
    pistas: ['El árbol vacío está equilibrado.', 'Mira la raíz y, con recursión, los dos subárboles.'],
    ctx,
    casos: [
      { nombre: '20(10(5,),30)', inicial: [raizFormaAVL('raiz', '20(10(5,),30)')], llamada: 'equilibrado(raiz)' },
      { nombre: DD, inicial: [raizFormaAVL('raiz', DD)], llamada: 'equilibrado(raiz)' },
      { nombre: '20(10(5(1,),),30(,40))', inicial: [raizFormaAVL('raiz', '20(10(5(1,),),30(,40))')], llamada: 'equilibrado(raiz)' },
      { nombre: 'Vacío', inicial: [raizFormaAVL('raiz', '')], llamada: 'equilibrado(raiz)' },
    ],
    observar: ['raiz'],
    codigoInicial: c(`
      int equilibrado(Nodo *raiz) {

      }`),
    solucion: c(`
      int equilibrado(Nodo *raiz) {
          if (raiz == NULL) return 1;
          int fe = factorEquilibrio(raiz);
          if (fe > 1 || fe < -1) return 0;
          return equilibrado(raiz->izquierda) && equilibrado(raiz->derecha);
      }`),
  },

  // ------------------------------------------------------------------ encuentra el fallo
  {
    id: '9-F1',
    tipo: 'fallo',
    estructura: AVL,
    titulo: 'Alturas al revés',
    enunciado: 'Esta `rotarDerecha` enlaza bien los nodos. Pero mira las alturas que deja.',
    ctx,
    casos: [
      { nombre: II, inicial: [raizFormaAVL('raiz', II)], llamada: 'raiz = rotarDerecha(raiz)' },
      { nombre: '50(30(20(10,),40),60)', inicial: [raizFormaAVL('raiz', '50(30(20(10,),40),60)')], llamada: 'raiz = rotarDerecha(raiz)' },
    ],
    observar: ['raiz'],
    codigo: c(`
      Nodo *rotarDerecha(Nodo *a) {
          Nodo *b = a->izquierda;
          a->izquierda = b->derecha;
          b->derecha = a;
          actualizarAltura(b);
          actualizarAltura(a);
          return b;
      }`),
    lineasFallo: [5, 6],
    tiposFallo: ['orden'],
    explicacion: 'La altura de `b` depende de la de `a`, que ahora es su hijo. Si se calcula `b` primero, usa la altura vieja de `a` (la de cuando estaba arriba) y sale una de más. Va primero `a` y después `b`.',
    solucion: c(`
      Nodo *rotarDerecha(Nodo *a) {
          Nodo *b = a->izquierda;
          a->izquierda = b->derecha;
          b->derecha = a;
          actualizarAltura(a);
          actualizarAltura(b);
          return b;
      }`),
  },
  {
    id: '9-F2',
    tipo: 'fallo',
    estructura: AVL,
    titulo: 'Una rotación que da vueltas',
    enunciado: 'A esta `rotarDerecha` le sobra una línea. O le falta.',
    ctx,
    casos: [
      { nombre: II, inicial: [raizFormaAVL('raiz', II)], llamada: 'raiz = rotarDerecha(raiz)' },
      { nombre: '50(30(20(10,),40),60)', inicial: [raizFormaAVL('raiz', '50(30(20(10,),40),60)')], llamada: 'raiz = rotarDerecha(raiz)' },
    ],
    observar: ['raiz'],
    codigo: c(`
      Nodo *rotarDerecha(Nodo *a) {
          Nodo *b = a->izquierda;
          b->derecha = a;
          actualizarAltura(a);
          actualizarAltura(b);
          return b;
      }`),
    lineasFallo: [2, 3],
    preguntaLinea: 'Marca dónde falta algo',
    tiposFallo: ['enlace'],
    explicacion: '`a->izquierda` sigue apuntando a `b`, y ahora `b->derecha` apunta a `a`: un ciclo. Antes de colgar `a` de `b` hay que darle a `a` el subárbol de en medio: `a->izquierda = b->derecha;` (y de paso se rescata el 40, que si no se perdería).',
    solucion: c(`
      Nodo *rotarDerecha(Nodo *a) {
          Nodo *b = a->izquierda;
          a->izquierda = b->derecha;
          b->derecha = a;
          actualizarAltura(a);
          actualizarAltura(b);
          return b;
      }`),
  },
  {
    id: '9-F3',
    tipo: 'fallo',
    estructura: AVL,
    titulo: 'Solo rotaciones simples',
    enunciado: 'Este `reequilibrar` es más corto que el del proyecto. Prueba los cuatro casos.',
    ctx,
    casos: [
      { nombre: `Izq-izq: ${II}`, inicial: [raizFormaAVL('raiz', II)], llamada: 'raiz = reequilibrar(raiz)' },
      { nombre: `Der-der: ${DD}`, inicial: [raizFormaAVL('raiz', DD)], llamada: 'raiz = reequilibrar(raiz)' },
      { nombre: `Izq-der: ${ID}`, inicial: [raizFormaAVL('raiz', ID)], llamada: 'raiz = reequilibrar(raiz)' },
    ],
    observar: ['raiz'],
    codigo: c(`
      Nodo *reequilibrar(Nodo *n) {
          if (n == NULL) return NULL;
          actualizarAltura(n);
          int fe = factorEquilibrio(n);
          if (fe > 1) return rotarDerecha(n);
          if (fe < -1) return rotarIzquierda(n);
          return n;
      }`),
    lineasFallo: [5, 6],
    tiposFallo: ['caso'],
    explicacion: 'Falta el caso doble. Si el hijo pesa hacia dentro (30, 10, 20), una rotación simple lo deja torcido hacia el otro lado: 10(,30(20,)) sigue con `fe = -2`. Primero hay que rotar el hijo para ponerlo en línea.',
    solucion: c(`
      Nodo *reequilibrar(Nodo *n) {
          if (n == NULL) return NULL;
          actualizarAltura(n);
          int fe = factorEquilibrio(n);
          if (fe > 1) {
              if (factorEquilibrio(n->izquierda) < 0) n->izquierda = rotarIzquierda(n->izquierda);
              return rotarDerecha(n);
          }
          if (fe < -1) {
              if (factorEquilibrio(n->derecha) > 0) n->derecha = rotarDerecha(n->derecha);
              return rotarIzquierda(n);
          }
          return n;
      }`),
  },
  {
    id: '9-F4',
    tipo: 'fallo',
    estructura: AVL,
    titulo: 'Un AVL que se olvida de serlo',
    enunciado: 'Este `insertarAVL` coloca bien los valores. ¿Qué más tenía que hacer?',
    ctx,
    casos: [
      { nombre: 'Vacío, inserta 5', inicial: [raizFormaAVL('raiz', '')], llamada: 'raiz = insertarAVL(raiz, 5)' },
      { nombre: '20(10,30), inserta 25', inicial: [raizFormaAVL('raiz', BIEN)], llamada: 'raiz = insertarAVL(raiz, 25)' },
      { nombre: '20(10,), inserta 5', inicial: [raizFormaAVL('raiz', '20(10,)')], llamada: 'raiz = insertarAVL(raiz, 5)' },
    ],
    observar: ['raiz'],
    codigo: c(`
      Nodo *insertarAVL(Nodo *raiz, int valor) {
          if (raiz == NULL) return crearNodo(valor);
          if (valor < raiz->valor) raiz->izquierda = insertarAVL(raiz->izquierda, valor);
          else if (valor > raiz->valor) raiz->derecha = insertarAVL(raiz->derecha, valor);
          return raiz;
      }`),
    lineasFallo: [5],
    tiposFallo: ['caso', 'recursion'],
    explicacion: 'Es el insertar de un ABB: no actualiza las alturas de los nodos del camino ni rota. Al volver de cada llamada hay que `return reequilibrar(raiz);`.',
    solucion: c(`
      Nodo *insertarAVL(Nodo *raiz, int valor) {
          if (raiz == NULL) return crearNodo(valor);
          if (valor < raiz->valor) raiz->izquierda = insertarAVL(raiz->izquierda, valor);
          else if (valor > raiz->valor) raiz->derecha = insertarAVL(raiz->derecha, valor);
          return reequilibrar(raiz);
      }`),
  },

  // ------------------------------------------------------------------ funciones misteriosas
  {
    id: '9-M1',
    tipo: 'misterio',
    estructura: AVL,
    titulo: 'Tres que se recolocan',
    enunciado: 'Predice qué escribe en cada caso: `arbol` es un AVL vacío en el primero y con el 40 en el segundo. Después di qué hace.',
    pistas: ['Inserta como en un ABB y, tras cada inserción, busca el nodo más bajo con `fe` de 2 o -2.'],
    ctx,
    casos: [
      { nombre: 'AVL vacío', inicial: [arbolAVL('arbol', [])] },
      { nombre: 'AVL con el 40', inicial: [arbolAVL('arbol', [40])] },
    ],
    observar: ['arbol'],
    responder: ['salida'],
    solucion: c(`
      insertar(arbol, 10);
      insertar(arbol, 20);
      insertar(arbol, 30);
      preOrden(arbol);`),
    opciones: [
      'Construye un AVL, que rota para no desequilibrarse, y lo escribe en preorden.',
      'Escribe los valores en el orden en que se insertan.',
      'Construye un ABB sin equilibrar y lo escribe en preorden.',
      'Construye un AVL y lo escribe ordenado.',
    ],
    correcta: 0,
    explicacion: 'Con el árbol vacío, el 30 deja al 10 con `fe = -2` (der-der) y una rotación simple sube el 20. Con el 40, el 20 desequilibra al 40 por dentro (izq-der) y una doble sube el 20; el 30 entra después sin rotar.',
  },
  {
    id: '9-M2',
    tipo: 'misterio',
    estructura: AVL,
    titulo: 'Datos ordenados',
    enunciado: 'Predice qué devuelve en cada caso (`arbol` es un AVL vacío). Después di qué hace.',
    ctx,
    casos: [
      { nombre: 'n = 3', inicial: [arbolAVL('arbol', [])], llamada: 'misterio(arbol, 3)' },
      { nombre: 'n = 7', inicial: [arbolAVL('arbol', [])], llamada: 'misterio(arbol, 7)' },
      { nombre: 'n = 15', inicial: [arbolAVL('arbol', [])], llamada: 'misterio(arbol, 15)' },
    ],
    observar: ['arbol'],
    responder: ['devuelve'],
    solucion: c(`
      int misterio(Arbol *a, int n) {
          for (int i = 1; i <= n; i++) {
              insertar(a, i);
          }
          return altura(a);
      }`),
    opciones: [
      'Inserta 1, 2, ..., n en orden y devuelve la altura del AVL, que crece como log n.',
      'Devuelve n - 1: con los datos ordenados el árbol degenera en una lista.',
      'Devuelve cuántas rotaciones se han hecho.',
      'Devuelve n / 2: la raíz es el valor de en medio.',
    ],
    correcta: 0,
    explicacion: 'Un ABB con 1..15 en orden sería una lista de altura 14. El AVL va rotando y deja un árbol completo: altura 3 con 15 nodos. Esa es la gracia del AVL: el peor caso de un ABB no le pasa.',
  },
  {
    id: '9-M3',
    tipo: 'misterio',
    estructura: AVL,
    titulo: '¿Qué toca?',
    enunciado: 'Predice qué devuelve en cada caso y di qué hace.',
    ctx,
    casos: [
      { nombre: II, inicial: [raizFormaAVL('raiz', II)], llamada: 'misterio(raiz)' },
      { nombre: ID, inicial: [raizFormaAVL('raiz', ID)], llamada: 'misterio(raiz)' },
      { nombre: DD, inicial: [raizFormaAVL('raiz', DD)], llamada: 'misterio(raiz)' },
      { nombre: BIEN, inicial: [raizFormaAVL('raiz', BIEN)], llamada: 'misterio(raiz)' },
    ],
    observar: ['raiz'],
    responder: ['devuelve'],
    solucion: c(`
      int misterio(Nodo *n) {
          int fe = factorEquilibrio(n);
          if (fe > 1) {
              if (factorEquilibrio(n->izquierda) < 0) return 2;
              return 1;
          }
          if (fe < -1) {
              if (factorEquilibrio(n->derecha) > 0) return 4;
              return 3;
          }
          return 0;
      }`),
    opciones: [
      'Dice qué hay que hacer en ese nodo: 0 nada, 1 rotar a la derecha, 2 doble izquierda-derecha, 3 rotar a la izquierda, 4 doble derecha-izquierda.',
      'Devuelve la altura del nodo.',
      'Devuelve el factor de equilibrio del nodo.',
      'Cuenta los nodos desequilibrados del árbol.',
    ],
    correcta: 0,
    explicacion: 'Son las mismas preguntas que hace `reequilibrar`: hacia qué lado pesa el nodo y, después, hacia qué lado pesa ese hijo. Si los dos pesan hacia el mismo lado basta una rotación; si no, hacen falta dos.',
  },
];
