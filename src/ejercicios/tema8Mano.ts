// Topics 8 and 9, programming by hand: loose statements on a given tree (no functions to write),
// moving and freeing nodes, loops down one path of an ABB, and AVL rotations with their heights.

import { arbolABB, CTX_ARBOL, CTX_AVL, raizForma, raizFormaAVL } from '../arboles/catalogo';
import { entero } from '../memoria/construir';
import { c } from './sangrado';
import { EjCodigo } from './tipos';

const BIN = 'Árbol binario';
const ABB = 'ABB';
const AVL = 'AVL';
const EJ = [8, 3, 10, 1, 6, 14, 4, 7, 13];
const SIN_ABB = ['insertar()', 'insertarNodo()', 'eliminar()', 'eliminarNodo()', 'buscar()', 'minimo()', 'maximo()'];
const SIN_AVL = ['rotarDerecha()', 'rotarIzquierda()', 'reequilibrar()', 'insertar()', 'eliminar()'];

export const EJERCICIOS_MANO: (EjCodigo & { estructura: string })[] = [
  // ------------------------------------------------------------------ árbol binario
  {
    id: '8-21',
    tipo: 'programar',
    estructura: BIN,
    titulo: 'Construye un árbol desde cero',
    enunciado: '`raiz` está a `NULL`. Construye a mano el árbol con el **5** en la raíz, el **3** a su izquierda y el **8** a su derecha. Tienes `crearNodo(valor)`.',
    pistas: ['Primero la raíz: `raiz = crearNodo(5);`. Después cuelga los otros dos de ella.'],
    ctx: CTX_ARBOL,
    casos: [{ nombre: 'Árbol vacío', inicial: [raizForma('raiz', '')] }],
    observar: ['raiz'],
    prohibidos: SIN_ABB,
    solucion: c(`
      raiz = crearNodo(5);
      raiz->izquierda = crearNodo(3);
      raiz->derecha = crearNodo(8);`),
  },
  {
    id: '8-22',
    tipo: 'programar',
    estructura: BIN,
    titulo: 'Cambia los hijos de sitio',
    enunciado: 'Intercambia los dos hijos de la raíz: el 2 tiene que acabar a la derecha y el 6 a la izquierda. Mueve punteros, no valores.',
    pistas: ['Con un puntero auxiliar, como cuando se intercambian dos variables.'],
    ctx: CTX_ARBOL,
    casos: [
      { nombre: '4(2(1,3),6)', inicial: [raizForma('raiz', '4(2(1,3),6)')] },
      { nombre: '4(2,)', inicial: [raizForma('raiz', '4(2,)')] },
    ],
    observar: ['raiz'],
    prohibidos: ['valor'],
    solucion: c(`
      Nodo *aux = raiz->izquierda;
      raiz->izquierda = raiz->derecha;
      raiz->derecha = aux;`),
  },
  {
    id: '8-23',
    tipo: 'programar',
    estructura: BIN,
    titulo: 'Lee un nieto',
    enunciado: 'Deja en `x` el valor del hijo **derecho** del hijo **derecho** de la raíz.',
    ctx: CTX_ARBOL,
    casos: [{ nombre: '5(9(2,),7(4,1))', inicial: [raizForma('raiz', '5(9(2,),7(4,1))'), entero('x')] }],
    observar: ['raiz', 'x'],
    solucion: c(`
      x = raiz->derecha->derecha->valor;`),
  },
  {
    id: '8-24',
    tipo: 'programar',
    estructura: BIN,
    titulo: 'Suma la rama izquierda',
    enunciado: 'Con un bucle, suma en `suma` (que vale 0) los valores de la rama que baja siempre por la izquierda desde la raíz, raíz incluida. El árbol puede estar vacío.',
    pistas: ['Un puntero `p` que empieza en `raiz` y baja con `p = p->izquierda` mientras no sea `NULL`.'],
    ctx: CTX_ARBOL,
    casos: [
      { nombre: '5(9(2,),7(4,1))', inicial: [raizForma('raiz', '5(9(2,),7(4,1))'), entero('suma', 0)] },
      { nombre: '3(,8(6,))', inicial: [raizForma('raiz', '3(,8(6,))'), entero('suma', 0)] },
      { nombre: 'Vacío', inicial: [raizForma('raiz', ''), entero('suma', 0)] },
    ],
    observar: ['raiz', 'suma'],
    solucion: c(`
      Nodo *p = raiz;
      while (p != NULL) {
          suma += p->valor;
          p = p->izquierda;
      }`),
  },
  {
    id: '8-25',
    tipo: 'programar',
    estructura: BIN,
    titulo: 'Cuelga un subárbol entero',
    enunciado: '`otro` apunta a un árbol con el 20 y sus hijos 15 y 25. Cuélgalo entero como hijo **derecho** del 10, y deja `otro` a `NULL`.',
    pistas: ['Basta con un enlace: el subárbol viaja entero porque sus nodos siguen enlazados entre sí.'],
    ctx: CTX_ARBOL,
    casos: [{ nombre: '8(3,10) y 20(15,25)', inicial: [raizForma('raiz', '8(3,10)'), raizForma('otro', '20(15,25)')] }],
    observar: ['raiz', 'otro'],
    solucion: c(`
      raiz->derecha->derecha = otro;
      otro = NULL;`),
  },
  {
    id: '8-26',
    tipo: 'programar',
    estructura: BIN,
    titulo: 'Poda una rama',
    enunciado: 'Quita **todo** el subárbol izquierdo de la raíz (el 3 con sus hijos 1 y 6) liberando sus tres nodos a mano, sin `liberarNodos`. No dejes punteros colgando.',
    pistas: ['Libera primero los hijos y después el 3: si no, ya no podrías leer sus enlaces.', 'Al final, `raiz->izquierda` tiene que quedar a `NULL`.'],
    ctx: CTX_ARBOL,
    casos: [{ nombre: '8(3(1,6),10)', inicial: [raizForma('raiz', '8(3(1,6),10)')] }],
    observar: ['raiz'],
    prohibidos: ['liberarNodos()', 'liberarArbol()', 'eliminar()', 'eliminarNodo()'],
    solucion: c(`
      Nodo *tres = raiz->izquierda;
      free(tres->izquierda);
      free(tres->derecha);
      free(tres);
      raiz->izquierda = NULL;`),
  },

  // ------------------------------------------------------------------ ABB
  {
    id: '8-27',
    tipo: 'programar',
    estructura: ABB,
    titulo: 'Inserta el 5 con un bucle',
    enunciado: 'Inserta el **5** en el ABB `arbol` (que no está vacío) con un bucle, sin recursión y sin llamar a `insertar`: baja con un puntero hasta el hueco donde le toca y cuélgalo allí.',
    pistas: ['En cada nodo, mira si tienes que ir a la izquierda o a la derecha. Si ese hijo es `NULL`, ese es el hueco: cuelga el nodo y sal con `break`.'],
    ctx: CTX_ARBOL,
    casos: [
      { nombre: '8(3(1,6(4,7)),10(,14(13,)))', inicial: [arbolABB('arbol', EJ)] },
      { nombre: 'ABB 10', inicial: [arbolABB('arbol', [10])] },
      { nombre: 'ABB 1 2 3', inicial: [arbolABB('arbol', [1, 2, 3])] },
    ],
    observar: ['arbol'],
    prohibidos: SIN_ABB,
    solucion: c(`
      Nodo *p = arbol->raiz;
      while (1) {
          if (5 < p->valor) {
              if (p->izquierda == NULL) {
                  p->izquierda = crearNodo(5);
                  break;
              }
              p = p->izquierda;
          } else {
              if (p->derecha == NULL) {
                  p->derecha = crearNodo(5);
                  break;
              }
              p = p->derecha;
          }
      }`),
  },
  {
    id: '8-28',
    tipo: 'programar',
    estructura: ABB,
    titulo: 'Busca el 7 con un bucle',
    enunciado: 'Pon `encontrado` (que vale 0) a 1 si el **7** está en el ABB `arbol`. Con un bucle que baje por un solo camino, sin llamar a `buscar`.',
    ctx: CTX_ARBOL,
    casos: [
      { nombre: '8(3(1,6(4,7)),10(,14(13,)))', inicial: [arbolABB('arbol', EJ), entero('encontrado', 0)] },
      { nombre: 'ABB 8 3 10', inicial: [arbolABB('arbol', [8, 3, 10]), entero('encontrado', 0)] },
      { nombre: 'Vacío', inicial: [arbolABB('arbol', []), entero('encontrado', 0)] },
    ],
    observar: ['arbol', 'encontrado'],
    prohibidos: SIN_ABB,
    solucion: c(`
      Nodo *p = arbol->raiz;
      while (p != NULL && encontrado == 0) {
          if (p->valor == 7) encontrado = 1;
          else if (7 < p->valor) p = p->izquierda;
          else p = p->derecha;
      }`),
  },
  {
    id: '8-29',
    tipo: 'programar',
    estructura: ABB,
    titulo: 'Elimina un nodo con dos hijos a mano',
    enunciado: 'En el ABB de 50, 30, 70, 20, 40, 60 y 80, elimina el **30** a mano, como hace `eliminarNodo`: copia en él el valor de su sucesor (el menor de su derecha) y quita el sucesor, que aquí es una hoja.',
    pistas: ['El sucesor del 30 es el 40.', 'Copia el 40 en el nodo del 30, deja a `NULL` el enlace que apuntaba al 40 y haz `free`.'],
    ctx: CTX_ARBOL,
    casos: [{ nombre: 'ABB 50 30 70 20 40 60 80', inicial: [arbolABB('arbol', [50, 30, 70, 20, 40, 60, 80])] }],
    observar: ['arbol'],
    prohibidos: SIN_ABB,
    solucion: c(`
      Nodo *n = arbol->raiz->izquierda;
      Nodo *s = n->derecha;
      n->valor = s->valor;
      n->derecha = NULL;
      free(s);`),
  },
  {
    id: '8-30',
    tipo: 'programar',
    estructura: ABB,
    titulo: 'El mayor, con un bucle',
    enunciado: 'Deja en `mayor` el valor más grande del ABB `arbol`, que no está vacío, sin llamar a `maximo`.',
    ctx: CTX_ARBOL,
    casos: [
      { nombre: '8(3(1,6(4,7)),10(,14(13,)))', inicial: [arbolABB('arbol', EJ), entero('mayor')] },
      { nombre: 'ABB 9 7 5', inicial: [arbolABB('arbol', [9, 7, 5]), entero('mayor')] },
    ],
    observar: ['arbol', 'mayor'],
    prohibidos: SIN_ABB,
    solucion: c(`
      Nodo *p = arbol->raiz;
      while (p->derecha != NULL) {
          p = p->derecha;
      }
      mayor = p->valor;`),
  },

  // ------------------------------------------------------------------ AVL
  {
    id: '9-12',
    tipo: 'programar',
    estructura: AVL,
    titulo: 'Rotación doble derecha-izquierda, a mano',
    enunciado:
      'El 10 tiene `fe = -2` y su hijo derecho (el 30) pesa a la **izquierda**. Haz la rotación doble a mano, moviendo punteros, sin funciones de rotación: el 20 tiene que quedar arriba con el 10 y el 30 como hijos. Deja bien las alturas.',
    pistas: ['Llama `a` al 10, `c` al 30 y `b` al 20, el que sube.', 'Los hijos de `b` pasan a `a` y a `c`; después `a` y `c` cuelgan de `b`. Alturas: 0, 0 y 1.'],
    ctx: CTX_AVL,
    casos: [{ nombre: '10(,30(20,))', inicial: [raizFormaAVL('raiz', '10(,30(20,))')] }],
    observar: ['raiz'],
    prohibidos: SIN_AVL,
    solucion: c(`
      Nodo *a = raiz;
      Nodo *c = raiz->derecha;
      Nodo *b = c->izquierda;
      a->derecha = b->izquierda;
      c->izquierda = b->derecha;
      b->izquierda = a;
      b->derecha = c;
      a->altura = 0;
      c->altura = 0;
      b->altura = 1;
      raiz = b;`),
  },
  {
    id: '9-13',
    tipo: 'programar',
    estructura: AVL,
    titulo: 'Inserta y arregla',
    enunciado: 'En el AVL 20(10,), cuelga a mano un nodo con el **5** donde le toca. El 20 se queda con `fe = +2`: arréglalo llamando a la rotación que haga falta, sin `insertar` ni `reequilibrar`.',
    pistas: ['5 < 20 y 5 < 10: va a la izquierda del 10.', 'Pesa la izquierda y en línea (izq-izq): rotación simple a la derecha en la raíz, guardando lo que devuelve.'],
    ctx: CTX_AVL,
    casos: [{ nombre: '20(10,)', inicial: [raizFormaAVL('raiz', '20(10,)')] }],
    observar: ['raiz'],
    prohibidos: ['insertar()', 'insertarNodo()', 'reequilibrar()'],
    solucion: c(`
      raiz->izquierda->izquierda = crearNodo(5);
      raiz = rotarDerecha(raiz);`),
  },
  {
    id: '9-14',
    tipo: 'programar',
    estructura: AVL,
    titulo: 'Actualiza las alturas a mano',
    enunciado: 'En el AVL 30(20,40), cuelga a mano un nodo con el **10** donde le toca y actualiza **a mano** las alturas que cambian (sin `actualizarAltura`). No hace falta rotar.',
    pistas: ['Solo cambian las alturas de los nodos del camino: el 20 y el 30.', 'El 20 pasa a medir 1 y el 30, 2. El nuevo nace con altura 0.'],
    ctx: CTX_AVL,
    casos: [{ nombre: '30(20,40)', inicial: [raizFormaAVL('raiz', '30(20,40)')] }],
    observar: ['raiz'],
    prohibidos: ['insertar()', 'insertarNodo()', 'reequilibrar()', 'actualizarAltura()'],
    solucion: c(`
      raiz->izquierda->izquierda = crearNodo(10);
      raiz->izquierda->altura = 1;
      raiz->altura = 2;`),
  },
];
