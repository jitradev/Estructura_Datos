// Tipos de ejercicio. Todos se corrigen con el intérprete: la solución no se escribe
// a mano, se calcula ejecutando el código de referencia sobre cada caso.

import { Constructor } from '../memoria/construir';
import { Contexto } from '../memoria/modelo';
import type { AlgId } from '../ordenacion/pasos';

export interface Caso {
  nombre: string; // «Lista vacía», «9 → 3 → 7»
  inicial: Constructor[];
  llamada?: string; // «insertarFinal(&cab, 5)»
}

interface Base {
  id: string;
  titulo: string;
  /** Admite **negrita** y `código`. */
  enunciado: string;
  pistas?: string[];
  alResolver?: string;
  /** Section of the topic page, when it is not the exercise type. */
  bloque?: string;
  /** Structure it works on («Lista doble», «Pila array»...): a tag on the exercise and a filter on the topic page. */
  estructura?: string;
  ctx: Contexto;
  casos: Caso[];
  /** Variables de main que se comparan con la solución. */
  observar: string[];
  solucion: string;
}

/** Escribir sentencias (o una función) y verlas ejecutarse con animación. */
export interface EjProgramar extends Base {
  tipo: 'programar';
  codigoInicial?: string;
  /** Campos que no se pueden asignar, y funciones que no se pueden llamar si acaban en «()» (para obligar a mover nodos). */
  prohibidos?: string[];
}

export type TipoFallo = 'nulo' | 'liberado' | 'fuga' | 'pierde' | 'colgante' | 'array' | 'bucle' | 'caso' | 'enlace' | 'recursion' | 'inicializacion' | 'orden';

export const NOMBRE_FALLO: Record<TipoFallo, string> = {
  nulo: 'Acceso a NULL',
  liberado: 'Uso tras free',
  fuga: 'Fuga de memoria',
  pierde: 'Se pierde la lista',
  colgante: 'Puntero colgando',
  array: 'Fuera del array',
  bucle: 'Bucle infinito',
  caso: 'Caso sin contemplar',
  enlace: 'Enlace sin actualizar',
  recursion: 'Recursión mal planteada',
  inicializacion: 'Valor inicial equivocado',
  orden: 'Pasos en mal orden',
};

/** Una función con un fallo típico: encontrar el caso, la línea, el tipo y arreglarla. */
export interface EjFallo extends Base {
  tipo: 'fallo';
  codigo: string;
  /** Líneas que se aceptan como «la del fallo». */
  lineasFallo: number[];
  /** Texto del paso 2. */
  preguntaLinea?: string;
  tiposFallo: TipoFallo[];
  /** Se enseña al acertar el tipo de fallo. */
  explicacion: string;
}

/** Orders of growth offered in the cost exercises, from slowest to fastest. */
export const CLASES_COSTE = ['O(1)', 'O(log log n)', 'O(log n)', 'O(√n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)'] as const;
export type ClaseCoste = (typeof CLASES_COSTE)[number];

/** One step of the solution: «Vueltas.», «Cada vuelta cuesta.», «Total.» */
export interface PasoCoste {
  titulo: string;
  texto: string;
}

/**
 * A code fragment whose cost has to be written in O notation. Once solved, a table shows
 * the turns for several n (the interpreter runs `contar` and reads `x`).
 */
export interface EjCoste {
  id: string;
  tipo: 'coste';
  titulo: string;
  /** Section of the topic page («Bucles simples», «Bucles anidados»...). */
  bloque: string;
  enunciado: string;
  pistas?: string[];
  alResolver?: string;
  /** The fragment as the student reads it. */
  codigo: string;
  /** What `contar` counts (admits `código`). By default «¿Cuántas veces se ejecuta `x++`?». */
  pregunta?: string;
  /** Runnable version that leaves the count in `x`. By default `codigo`. `n`, `x`, `i`, `j` and `k` are already declared. */
  contar?: string;
  /** A small n whose count the tests check. */
  n: number;
  coste: ClaseCoste;
  /** The three steps of the method. */
  pasos: PasoCoste[];
  /** Two values of n whose counts follow `coste` (tests); worst case if it depends on n. */
  nCrecimiento?: [number, number];
}

/**
 * A function (or a few statements) to read and understand: first predict what it leaves in
 * each case (the interpreter runs `solucion`, which is the code shown), then pick what it does.
 */
export interface EjMisterio extends Base {
  tipo: 'misterio';
  /** What is asked in each case: «devuelve» (what the call returns), «salida» (what printf writes) or variables of main. */
  responder: string[];
  /** Descriptions to choose from; `correcta` is the index of the right one. */
  opciones: string[];
  correcta: number;
  /** Question of step 2. By default «¿Qué hace?». */
  preguntaOpciones?: string;
  /** Shown once solved. */
  explicacion: string;
}

/** Exercises run on memory states, case by case. */
export type EjCodigo = EjProgramar | EjFallo | EjMisterio;
/** One operation of a TAD: what its informal and formal specifications say. */
export interface OpEspec {
  nombre: string;
  /** Types of the arguments: entero, real, booleano, cadena or the TAD itself. */
  args: string[];
  devuelve: string;
  /** Marked with * in the syntax: it builds a value of the TAD from nothing. */
  constructora?: boolean;
  /** Its line in the informal specification. */
  descripcion: string;
}

/** An equation of the semantics whose right side the student writes. */
export interface EcuacionEspec {
  izq: string;
  /** Accepted right sides; the first is the one shown. */
  der: string[];
  /** Fixed text before the gap, such as «verdadero si». */
  antes?: string;
}

/** Topic 1: write the informal and formal specification of a TAD, step by step. */
export interface EjEspec {
  id: string;
  tipo: 'especificacion';
  titulo: string;
  bloque: string;
  enunciado: string;
  pistas?: string[];
  alResolver?: string;
  tad: string;
  /** What its values are, in the header «TAD Fraccion (...)». */
  valores: string;
  /** «a, b enteros y f, g de tipo Fraccion», for «Para todo ...». */
  variables: string;
  operaciones: OpEspec[];
  /** Wrong descriptions offered next to the right ones in the informal step. */
  distractores: string[];
  ecuaciones: EcuacionEspec[];
}

/** How collisions are solved in the fill-the-table exercises. */
export type Sondeo = 'encadenamiento' | 'lineal' | 'cuadratica' | 'doble';

export interface OpHash {
  op: 'insertar' | 'buscar' | 'eliminar';
  clave: number;
}

/** A numeric question asked once the table is done (α, nodes...). */
export interface PreguntaHash {
  texto: string;
  respuesta: number;
}

/**
 * Topic 6: run a sequence of operations on a hash table by hand. First the hash of each key,
 * then (with `traza`) what each operation looks at and its result, then the final table.
 * The solution is not written: it is simulated (src/ejercicios/dispersion.ts).
 */
export interface EjDispersion {
  id: string;
  tipo: 'dispersion';
  titulo: string;
  bloque?: string;
  enunciado: string;
  pistas?: string[];
  alResolver?: string;
  /** Cells or buckets; h(x) = x % tam. */
  tam: number;
  sondeo: Sondeo;
  /** Double hashing: h2(x) = q - (x % q). */
  q?: number;
  ops: OpHash[];
  /** Ask what each operation looks at and its result, not only the final table. */
  traza?: boolean;
  preguntas?: PreguntaHash[];
  /** Shown once solved. */
  explicacion: string;
}

/**
 * Topic 7: run a sorting algorithm (or binary search) by hand, writing the array after each
 * pass, and then count its comparisons. The rows are simulated (src/ejercicios/traza.ts).
 */
export interface EjTraza {
  id: string;
  tipo: 'traza';
  titulo: string;
  bloque?: string;
  /** The algorithm, as a tag and a filter on the topic page. */
  estructura?: string;
  enunciado: string;
  pistas?: string[];
  alResolver?: string;
  alg: AlgId;
  datos: number[];
  /** Binary search: the value looked for. */
  x?: number;
  /** Ask the comparisons and the moves once the trace is done. */
  cuentas?: boolean;
  /** Shown once solved. */
  explicacion: string;
}

/**
 * Topic 11: run Dijkstra (a row per visited vertex, each cell «dist←pred») or Floyd (a matrix
 * after each k) by hand on a small graph, as in the paper booklet. The tables are simulated with
 * the code of class (src/ejercicios/trazaGrafo.ts).
 */
export interface EjTrazaGrafo {
  id: string;
  tipo: 'trazaGrafo';
  titulo: string;
  bloque?: string;
  estructura?: string;
  enunciado: string;
  pistas?: string[];
  alResolver?: string;
  alg: 'dijkstra' | 'floyd';
  /** Names of the vertices in column order, one letter each («ABCDE», «SABCDT»). */
  nombres: string;
  /** «A-B 4, A-C 1» (not directed) or «S->A 4» (directed), with the names above. */
  aristas: string;
  /** Where each vertex is drawn, in the order of `nombres`. */
  pos: [number, number][];
  /** Dijkstra: the origin, by name. */
  origen?: string;
  /** Dijkstra: also ask how many relaxations tie. */
  empates?: boolean;
  /** Floyd: also ask the final pred matrix. */
  pred?: boolean;
  /** Ask the path between these two vertices (by name) and its cost. */
  camino?: [string, string];
  /** Shown once solved. */
  explicacion: string;
}

/** A question about a whole tree, answered with a number (or yes/no as 1/0). */
export interface PreguntaArbol {
  q: 'nodos' | 'hojas' | 'internos' | 'niveles' | 'nivel' | 'fe' | 'esABB' | 'esAVL';
  /** The node asked about (nivel, fe). */
  x?: number;
}

/**
 * Topics 8 and 9 on paper. `recorridos`: write the traversals of a drawn tree. `reconstruir`:
 * from the preorder and inorder, find the tree and write its postorder and level order.
 * `propiedades`: count and check things on a drawn tree. `abb` and `avl`: run insertions and
 * deletions, writing the preorder after each one (and, in an AVL, the rotation it needs).
 * Everything is simulated in src/ejercicios/trazaArbol.ts.
 */
export interface EjTrazaArbol {
  id: string;
  tipo: 'trazaArbol';
  titulo: string;
  bloque?: string;
  estructura?: string;
  enunciado: string;
  pistas?: string[];
  alResolver?: string;
  modo: 'recorridos' | 'reconstruir' | 'propiedades' | 'abb' | 'avl';
  /** The tree of the statement, «8(3(1,6),10(,14))». */
  forma?: string;
  /** abb, avl: values already inserted in this order (no steps asked for them). */
  inicial?: number[];
  ops?: { op: 'insertar' | 'eliminar'; x: number }[];
  /** recorridos: which traversals are asked (the three of class by default). */
  recorridos?: ('pre' | 'in' | 'post' | 'niveles')[];
  preguntas?: PreguntaArbol[];
  /** Shown once solved. */
  explicacion: string;
}

export type Ejercicio = (EjCodigo | EjCoste | EjEspec | EjDispersion | EjTraza | EjTrazaGrafo | EjTrazaArbol) & { estructura?: string };

export interface Tema {
  id: string;
  titulo: string;
  resumen: string;
  ejercicios: Ejercicio[];
  /** Order of the structure filters on the topic page; by default, the order in which they first appear. */
  ordenEstructuras?: string[];
}
