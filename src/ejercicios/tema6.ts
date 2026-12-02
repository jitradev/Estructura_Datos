import { CTX_TABLA_ABIERTA, tablaAbierta } from '../memoria/construir';
import { c } from './tema2';
import { Ejercicio, OpHash, Tema } from './tipos';

// The fill-the-table ones are simulated (dispersion.ts). The code ones use tabla_abierta.c,
// the open table of the slides: TAM 10, hash(x) = x % TAM, linear probing and the three
// marks VACIA (0), OCUPADA (1) and BORRADA (2). A table is written as in the booklet:
// «.» empty, «B33» deleted (it still holds the old key) and a number for an occupied cell.
const CT = CTX_TABLA_ABIERTA;
const T = (celdas: string) => [tablaAbierta('t', celdas)];

const ins = (...xs: number[]): OpHash[] => xs.map((clave) => ({ op: 'insertar', clave }));
const bus = (clave: number): OpHash => ({ op: 'buscar', clave });
const eli = (clave: number): OpHash => ({ op: 'eliminar', clave });

const CAD = 'Encadenamiento';
const LIN = 'Exploración lineal';
const CUA = 'Cuadrática';
const DOB = 'Doble hashing';

/** The code exercises use tabla_abierta.c, which probes linearly. */
const conEstructura = (ejercicios: Ejercicio[]): Ejercicio[] => ejercicios.map((e) => ({ estructura: LIN, ...e }));

const MARCAS = 'En el dibujo, `marca` vale 0 (VACIA), 1 (OCUPADA) o 2 (BORRADA).';

export const tema6: Tema = {
  id: '6',
  titulo: 'Tablas hash',
  resumen:
    'Encadenamiento (cada cubo es una lista) y direccionamiento abierto con exploración lineal, cuadrática y doble hashing, con la marca de borrada. Las trazas del cuadernillo a papel y el código de tabla_abierta.c: TAM 10 y hash(x) = x % TAM.',
  ejercicios: conEstructura([
    // ------------------------------------------------------------ encadenamiento
    {
      id: '6-01',
      tipo: 'dispersion',
      titulo: 'Dibujar la tabla con encadenamiento',
      estructura: CAD,
      enunciado: 'Del cuadernillo a papel. Tabla de 7 cubos, insertando **por delante** de la lista como en clase. Inserta 15, 3, 22, 9, 17, 28 y 36, y después busca el 15 y el 43.',
      tam: 7,
      sondeo: 'encadenamiento',
      ops: [...ins(15, 3, 22, 9, 17, 28, 36), bus(15), bus(43)],
      traza: true,
      preguntas: [{ texto: '¿Cuánto vale α (claves / cubos)?', respuesta: 1 }],
      explicacion:
        'Como se inserta por delante, en el cubo 1 el último en llegar va el primero: 36 → 22 → 15. `buscar(15)` mira 3 nodos, porque es el último de su lista, y `buscar(43)` también: 43 % 7 = 1 y recorre la lista entera sin encontrarlo. Tres claves en un cubo y tres cubos vacíos con α = 1: así de desigual reparte una hash con pocos datos.',
    },
    {
      id: '6-02',
      tipo: 'dispersion',
      titulo: 'Borrar es quitar un nodo',
      estructura: CAD,
      enunciado: 'Tabla de 5 cubos, insertando por delante. Sigue las operaciones: cuenta los nodos que mira cada búsqueda y cada borrado.',
      tam: 5,
      sondeo: 'encadenamiento',
      ops: [...ins(12, 7, 3, 17, 22, 8), eli(7), bus(22), eli(4), bus(2)],
      traza: true,
      preguntas: [{ texto: '¿Cuánto vale α al final?', respuesta: 1 }],
      explicacion:
        'El 7 está en el cubo 2 detrás del 22 y el 17: mirar 3 nodos y quitarlo como en una lista simple, sin marcas. `eliminar(4)` mira 0 nodos (el cubo 4 está vacío) y `buscar(2)` recorre los 3 que quedan en el cubo 2. Con encadenamiento, borrar no deja rastro.',
    },
    {
      id: '6-03',
      tipo: 'dispersion',
      titulo: 'Más claves que cubos',
      estructura: CAD,
      enunciado: 'Tabla de 5 cubos, insertando por delante: 10, 21, 33, 5, 14, 46, 19, 27 y 40. Dibuja los cubos y haz las cuentas.',
      tam: 5,
      sondeo: 'encadenamiento',
      ops: ins(10, 21, 33, 5, 14, 46, 19, 27, 40),
      preguntas: [
        { texto: '¿Cuánto vale α?', respuesta: 1.8 },
        { texto: '¿Cuántos nodos mira `buscar(35)`?', respuesta: 3 },
      ],
      explicacion:
        'α = 9/5 = 1,8. Con encadenamiento α puede pasar de 1: es la longitud media de las listas. `buscar(35)` va al cubo 0 (40 → 5 → 10) y mira los 3 sin encontrarlo. En direccionamiento abierto esto no cabría: cada clave ocupa una casilla.',
    },
    {
      id: '6-14',
      tipo: 'dispersion',
      titulo: 'Borrar la cabeza del cubo',
      estructura: CAD,
      enunciado: 'Tabla de 5 cubos, insertando por delante. Fíjate en `eliminar(13)`: es el primer nodo de su lista.',
      pistas: ['El cubo hace de cabeza de lista: si se borra el primero, el cubo pasa a apuntar al segundo.'],
      tam: 5,
      sondeo: 'encadenamiento',
      ops: [...ins(3, 8, 13, 4, 9), eli(13), bus(3), eli(3), bus(13), ...ins(18)],
      traza: true,
      preguntas: [{ texto: '¿Cuánto vale α al final?', respuesta: 0.8 }],
      explicacion:
        'El 3, el 8 y el 13 van al cubo 3 y, por delante, quedan 13 → 8 → 3. `eliminar(13)` mira 1 nodo y el cubo pasa a apuntar al 8: es el borrado de la cabeza de una lista simple, y es justo el caso que falla si se escribe `ant->sig = n->sig` sin mirar si `ant` es `NULL`. Al final el 18 entra por delante: 18 → 8.',
    },
    {
      id: '6-18',
      tipo: 'dispersion',
      titulo: 'Once cubos y dos listas largas',
      estructura: CAD,
      enunciado: 'Tabla de 11 cubos, insertando por delante: 22, 35, 44, 13, 57, 66 y 24. Después busca el 46, borra el 44 y busca el 66.',
      pistas: ['Calcula primero x % 11 de todas: verás que solo salen dos cubos.'],
      tam: 11,
      sondeo: 'encadenamiento',
      ops: [...ins(22, 35, 44, 13, 57, 66, 24), bus(46), eli(44), bus(66)],
      traza: true,
      preguntas: [{ texto: '¿Cuánto vale α al final?', respuesta: 6 / 11 }],
      explicacion:
        'Todas caen en el cubo 0 (22, 44, 66) o en el 2 (35, 13, 57, 24): α ≈ 0,55 parece poco, pero `buscar(46)` recorre los 4 nodos del cubo 2. α es la media; lo que cuesta de verdad es la lista en la que caes. `eliminar(44)` mira 66 y 44, y `buscar(66)` lo encuentra a la primera porque fue el último en entrar.',
    },
    {
      id: '6-19',
      tipo: 'dispersion',
      titulo: 'Un tamaño que no es primo',
      estructura: CAD,
      enunciado: 'Tabla de **6** cubos, insertando por delante: 12, 18, 24, 7, 30 y 13. Después busca el 36.',
      pistas: ['Las claves son casi todas múltiplos de 6. ¿Qué da x % 6 para todas ellas?'],
      tam: 6,
      sondeo: 'encadenamiento',
      ops: [...ins(12, 18, 24, 7, 30, 13), bus(36)],
      traza: true,
      preguntas: [{ texto: '¿Cuánto vale α?', respuesta: 1 }],
      explicacion:
        'Cuatro claves al cubo 0, dos al 1 y cuatro cubos vacíos, con α = 1. Si las claves comparten un divisor con el tamaño, `x % TAM` solo usa unos pocos cubos. Con un tamaño primo, como 7, estas mismas claves se reparten: por eso las tablas se dimensionan a un primo.',
    },
    // ------------------------------------------------------------ exploración lineal
    {
      id: '6-04',
      tipo: 'dispersion',
      titulo: 'Exploración lineal: el racimo',
      estructura: LIN,
      enunciado: 'La tabla de clase: 10 casillas y exploración lineal. Inserta 23, 43, 13, 27, 33, 9 y 19.',
      tam: 10,
      sondeo: 'lineal',
      ops: ins(23, 43, 13, 27, 33, 9, 19),
      preguntas: [
        { texto: '¿Cuánto vale α?', respuesta: 0.7 },
        { texto: '¿Cuántas casillas mira `buscar(53)`, contando la vacía donde para?', respuesta: 6 },
      ],
      explicacion:
        'Cuatro claves con hash 3 forman un bloque de la 3 a la 6, y el 27 lo alarga hasta la 7. El 19 cae en la 9, ocupada, y da la vuelta a la 0. `buscar(53)` recorre 3, 4, 5, 6, 7 y para en la 8: 6 casillas para decir que no está. Eso es el agrupamiento primario: los bloques crecen y cada clave que cae en ellos los alarga.',
    },
    {
      id: '6-05',
      tipo: 'dispersion',
      titulo: 'Exploración lineal con borrados',
      estructura: LIN,
      enunciado:
        'Del cuadernillo a papel. Tabla de 7 casillas, exploración lineal y marca de borrada. `insertar` reutiliza la primera borrada, pero solo después de comprobar que la clave no está más adelante.',
      pistas: ['Una B no para la búsqueda: detrás puede haber una clave que la saltó para colocarse. Solo una casilla vacía dice «aquí ya no hay nada».'],
      tam: 7,
      sondeo: 'lineal',
      ops: [...ins(10, 17, 24), eli(17), bus(24), ...ins(31), bus(17), ...ins(5)],
      traza: true,
      explicacion:
        'Las dos filas que importan: en `buscar(24)` la casilla 4 está borrada y hay que **seguir**; si se parara, diría que el 24 no está. En `insertar(31)` se ve la B en la 4, pero se sigue hasta la vacía 6 para asegurar que el 31 no está, y solo entonces se vuelve a la 4 a dejarlo.',
    },
    {
      id: '6-06',
      tipo: 'dispersion',
      titulo: 'La clave que ya estaba detrás de la B',
      estructura: LIN,
      enunciado: 'Tabla de 7 casillas, exploración lineal. Fíjate en el segundo `insertar(22)`: ¿se queda en la borrada?',
      tam: 7,
      sondeo: 'lineal',
      ops: [...ins(8, 15, 22), eli(15), ...ins(22, 29), bus(15), eli(8), bus(22)],
      traza: true,
      explicacion:
        'El segundo `insertar(22)` ve la B en la 2, pero sigue y encuentra el 22 en la 3: ya estaba. Si se quedara en la primera borrada sin mirar más, habría dos 22. El 29 sí acaba en la B. Y al borrar el 8, la casilla 1 queda B: `buscar(22)` la salta y lo sigue encontrando.',
    },
    {
      id: '6-07',
      tipo: 'dispersion',
      titulo: 'Tabla llena',
      estructura: LIN,
      enunciado: 'Tabla de 5 casillas, exploración lineal. Llénala y prueba a meter una más y a buscar una que no está.',
      tam: 5,
      sondeo: 'lineal',
      ops: [...ins(4, 9, 14, 3, 8, 13), bus(19)],
      traza: true,
      explicacion:
        'Con la tabla llena no hay ninguna vacía que pare la búsqueda: `insertar(13)` y `buscar(19)` dan la vuelta entera, las 5 casillas. Por eso el bucle de `posicion` lleva `pasos < TAM`: sin él no acabaría nunca. Y por eso se redimensiona mucho antes de llegar aquí.',
    },
    {
      id: '6-12',
      tipo: 'dispersion',
      titulo: 'Buscar con la clave, no con el hash',
      estructura: LIN,
      enunciado:
        'Del cuadernillo a papel. Una tabla de 7 casillas con exploración lineal guarda ids de jugador (y su nombre al lado). Mete 10, 17, 24, 5 y 14 y después busca el 17, el 5, el 14 y el 31.',
      pistas: ['En cada casilla ocupada se compara la clave guardada con la buscada. Si no es ella, la siguiente; si está vacía, ya no hay más que mirar.'],
      tam: 7,
      sondeo: 'lineal',
      ops: [...ins(10, 17, 24, 5, 14), bus(17), bus(5), bus(14), bus(31)],
      traza: true,
      explicacion:
        'El 10, el 17 y el 24 tienen hash 3: `buscar(17)` empieza en la 3, ve un 10 y sigue hasta la 4. `buscar(31)` da la vuelta al array y para en la 1, la primera vacía. Comparar hashes no serviría: `buscar(17)` pararía en la 3, que también tiene hash 3, y devolvería el nombre del 10. El hash dice dónde empezar; la clave dice si es la buena, y por eso cada casilla guarda la clave además del dato.',
    },
    {
      id: '6-13',
      tipo: 'dispersion',
      titulo: 'Factor de carga y rehash',
      estructura: LIN,
      enunciado:
        'Del cuadernillo a papel. Tabla de 13 casillas con exploración lineal: mete 40, 3, 16, 29, 7, 20, 11, 25, 38 y 51. Después haz las cuentas del rehash: se meten dos claves más y, con 12 dentro, la tabla pasa al siguiente primo después del doble.',
      pistas: ['El doble de 13 es 26. ¿Cuál es el primer primo mayor?', 'Al cambiar el tamaño cambia el módulo: cada clave se vuelve a insertar con su hash nuevo.'],
      tam: 13,
      sondeo: 'lineal',
      ops: ins(40, 3, 16, 29, 7, 20, 11, 25, 38, 51),
      preguntas: [
        { texto: '¿Cuánto vale α con las 10 claves?', respuesta: 10 / 13 },
        { texto: 'Tras el rehash, con 12 claves, ¿cuánto vale el factor de carga de la tabla nueva?', respuesta: 12 / 29 },
        { texto: '¿En qué casilla cae el 40 en la tabla nueva?', respuesta: 11 },
      ],
      explicacion:
        'α = 10/13 ≈ 0,77, y con una más ya pasaría de 0,8. El primo después de 26 es 29, así que α = 12/29 ≈ 0,41. El 40 estaba en la 1 (40 % 13) y pasa a la 11 (40 % 29): las casillas no se copian tal cual, cada clave se vuelve a insertar. El 51 de esta tabla da la vuelta hasta la 2: un racimo de 12, 0, 1, 2 que el rehash deshace.',
    },
    {
      id: '6-15',
      tipo: 'dispersion',
      titulo: 'Borradas que alargan la búsqueda',
      estructura: LIN,
      enunciado: 'Tabla de 7 casillas, exploración lineal. Las cuatro primeras claves tienen hash 6. Sigue las operaciones y cuenta las casillas que mira cada una.',
      tam: 7,
      sondeo: 'lineal',
      ops: [...ins(6, 13, 20, 27), eli(13), eli(20), bus(27), ...ins(34), bus(41)],
      traza: true,
      explicacion:
        'Se borran dos claves pero las B siguen ahí: `buscar(27)` mira 6, 0, 1 y 2 aunque solo haya dos claves. `insertar(34)` recorre hasta la vacía 3 para asegurarse de que no está y vuelve a la primera B, la 0. Y `buscar(41)` mira 5 casillas con α = 3/7: las borradas cuestan como ocupadas, por eso cuentan para el rehash.',
    },
    {
      id: '6-20',
      tipo: 'dispersion',
      titulo: 'La tabla de clase: 12, 22, 32, 42 y 52',
      estructura: LIN,
      enunciado: 'La tabla de las diapositivas: 10 casillas, exploración lineal. Inserta 12, 22, 32, 42 y 52, borra el 32, busca el 52, inserta el 62 y busca el 32.',
      tam: 10,
      sondeo: 'lineal',
      ops: [...ins(12, 22, 32, 42, 52), eli(32), bus(52), ...ins(62), bus(32)],
      traza: true,
      explicacion:
        'Las cinco tienen hash 2 y forman un racimo de la 2 a la 6. Tras borrar el 32, `buscar(52)` cruza la B de la 4 y lo encuentra en la 6. `insertar(62)` sigue hasta la vacía 7 para saber que no está y vuelve a la B: el 62 acaba en la 4. `buscar(32)` mira 6 casillas para decir que no está.',
    },
    {
      id: '6-21',
      tipo: 'dispersion',
      titulo: 'El racimo que da la vuelta',
      estructura: LIN,
      enunciado: 'Tabla de 7 casillas, exploración lineal: 5, 12, 19, 6 y 26. Después busca el 33, borra el 5 y busca el 26.',
      pistas: ['Después de la 6 viene la 0: `i = (i + 1) % TAM`.'],
      tam: 7,
      sondeo: 'lineal',
      ops: [...ins(5, 12, 19, 6, 26), bus(33), eli(5), bus(26)],
      traza: true,
      explicacion:
        'El racimo empieza en la 5 y sigue por 6, 0, 1 y 2: para el array son casillas separadas, pero para el sondeo van seguidas. El 6, que tiene hash propio, cae dentro y acaba en la 1. `buscar(33)` mira 6 casillas, y tras borrar el 5 `buscar(26)` empieza en una B y tiene que recorrer el racimo entero.',
    },
    // ------------------------------------------------------------ cuadrática y doble
    {
      id: '6-08',
      tipo: 'dispersion',
      titulo: 'Exploración cuadrática',
      estructura: CUA,
      enunciado: 'Del cuadernillo a papel. Tabla de 11 casillas, exploración **cuadrática**: el intento i prueba la casilla (h + i²) % 11. Inserta 4, 15, 26, 37 y 5.',
      pistas: ['Las cuatro primeras tienen el mismo hash. Lo que cambia con cada intento es i, no la clave: 4, 4+1, 4+4, 4+9...'],
      tam: 11,
      sondeo: 'cuadratica',
      ops: ins(4, 15, 26, 37, 5),
      traza: true,
      explicacion:
        'El 15, el 26 y el 37 siguen la misma secuencia 4, 5, 8, 2...: la cuadrática deshace el bloque de la lineal, pero las claves con el mismo hash siguen pisándose. Es el agrupamiento secundario.',
    },
    {
      id: '6-09',
      tipo: 'dispersion',
      titulo: 'Doble hashing',
      estructura: DOB,
      enunciado: 'Del cuadernillo a papel. Las mismas claves, 4, 15, 26, 37 y 5, en una tabla de 11 con **doble hashing**: el intento i prueba (h + i·h2) % 11.',
      pistas: ['Calcula h y h2 de las cinco claves antes de colocar ninguna. h2 es el tamaño del salto de cada clave.'],
      tam: 11,
      sondeo: 'doble',
      q: 7,
      ops: ins(4, 15, 26, 37, 5),
      traza: true,
      explicacion: 'Cada clave salta con su paso: 6 el 15, 2 el 26, 5 el 37. Ninguna pasa de 2 casillas, frente a las 4 del 37 con la cuadrática. Es lo que se gana con la segunda hash.',
    },
    {
      id: '6-10',
      tipo: 'dispersion',
      titulo: 'La cuadrática que no encuentra sitio',
      estructura: CUA,
      enunciado: 'Tabla de 7 casillas, exploración cuadrática. Inserta 0, 7, 14, 21 y 28: todas tienen hash 0.',
      pistas: ['Apunta i² % 7 para i = 0...6: 0, 1, 4, 2, 2, 4, 1. ¿Cuántas casillas distintas salen?'],
      tam: 7,
      sondeo: 'cuadratica',
      ops: ins(0, 7, 14, 21, 28),
      traza: true,
      preguntas: [{ texto: '¿Cuánto vale α cuando el 28 ya no cabe?', respuesta: 4 / 7 }],
      explicacion:
        'La secuencia 0, 1, 4, 2, 2, 4, 1 solo visita 4 de las 7 casillas, así que el 28 no cabe aunque quedan 3 libres (α ≈ 0,57). Con TAM primo, la cuadrática solo garantiza sitio si la tabla está como mucho a la mitad: otra razón para mantener α bajo.',
    },
    {
      id: '6-16',
      tipo: 'dispersion',
      titulo: 'Cuadrática con borrados',
      estructura: CUA,
      enunciado: 'Tabla de 7 casillas, exploración cuadrática y marca de borrada. Las cuatro claves tienen hash 3.',
      pistas: ['La secuencia de las cuatro es la misma: 3, 3+1, 3+4, 3+9... módulo 7.'],
      tam: 7,
      sondeo: 'cuadratica',
      ops: [...ins(3, 10, 17), eli(10), bus(17), ...ins(24)],
      traza: true,
      explicacion:
        'El 17 prueba 3, 4 y 0 (3 + 4 = 7). Al borrar el 10 la casilla 4 queda B y `buscar(17)` la salta: si parara, diría que el 17 no está. `insertar(24)` sigue la misma secuencia hasta la vacía 5 (3 + 9 = 12 % 7) para asegurarse de que no está, y lo deja en la primera B, la 4. Las B funcionan igual con cualquier sondeo.',
    },
    {
      id: '6-22',
      tipo: 'dispersion',
      titulo: 'Cinco claves con hash 3',
      estructura: CUA,
      enunciado: 'Tabla de 11 casillas, exploración cuadrática: 3, 14, 25, 36 y 47, todas con hash 3. Después busca el 58.',
      pistas: ['i² % 11 para i = 0...5: 0, 1, 4, 9, 5, 3.'],
      tam: 11,
      sondeo: 'cuadratica',
      ops: [...ins(3, 14, 25, 36, 47), bus(58)],
      traza: true,
      explicacion:
        'Las cinco siguen la secuencia 3, 4, 7, 1, 8 y cada una mira una casilla más que la anterior: el 47 mira 5. Es el agrupamiento secundario en estado puro. `buscar(58)` recorre las mismas 5 y para en la 6, vacía.',
    },
    {
      id: '6-23',
      tipo: 'dispersion',
      titulo: 'La que cae dentro de otra secuencia',
      estructura: CUA,
      enunciado: 'Tabla de 13 casillas, exploración cuadrática: 7, 20, 33, 46 y 8. Después busca el 59.',
      tam: 13,
      sondeo: 'cuadratica',
      ops: [...ins(7, 20, 33, 46, 8), bus(59)],
      traza: true,
      explicacion:
        'El 7, el 20, el 33 y el 46 tienen hash 7 y van a 7, 8, 11 y 3 (7 + 9 = 16 % 13). El 8 tiene hash propio, pero el 20 le quitó su casilla: prueba 8 y 9. Con la cuadrática las secuencias se separan enseguida, así que solo choca una vez. `buscar(59)` sigue 7, 8, 11, 3 y 10 (7 + 16 = 23 % 13).',
    },
    {
      id: '6-11',
      tipo: 'dispersion',
      titulo: 'Doble hashing con borrados',
      estructura: DOB,
      enunciado: 'Tabla de 7 casillas con doble hashing y marca de borrada. Las cuatro claves tienen hash 3.',
      tam: 7,
      sondeo: 'doble',
      q: 5,
      ops: [...ins(10, 17, 24), eli(17), bus(24), ...ins(31)],
      traza: true,
      explicacion:
        'Con el mismo hash, cada clave salta distinto: el 17 de 3 en 3 (3, 6), el 24 de 1 en 1 (3, 4) y el 31 de 4 en 4 (3, 0). Por eso la B de la 6 no estorba al 24 ni al 31: sus secuencias no pasan por ella.',
    },
    {
      id: '6-17',
      tipo: 'dispersion',
      titulo: 'Doble hashing en 13 casillas',
      estructura: DOB,
      enunciado: 'Tabla de 13 casillas con doble hashing, h2(x) = 5 − (x % 5). El 14, el 27, el 40 y el 53 tienen hash 1. Inserta y luego busca el 66.',
      pistas: ['Calcula h2 de cada clave antes de empezar: es su salto.'],
      tam: 13,
      sondeo: 'doble',
      q: 5,
      ops: [...ins(14, 27, 40, 53, 5), bus(66)],
      traza: true,
      explicacion:
        'Los saltos son 1, 3, 5 y 2: el 14 va a la 1, el 27 a la 4, el 40 a la 6 y el 53 a la 3. Ninguno mira más de 2 casillas, aunque los cuatro chocan en la 1. `buscar(66)` empieza en la 1 con salto 4: 1, 5 (el 5) y 9, vacía. Con lineal el 53 habría mirado 4 casillas y habría formado un racimo de la 1 a la 4.',
    },
    {
      id: '6-24',
      tipo: 'dispersion',
      titulo: 'Cada una por su camino',
      estructura: DOB,
      enunciado: 'Tabla de 11 casillas, doble hashing con h2(x) = 7 − (x % 7) y marca de borrada. El 9, el 20, el 31, el 42 y el 53 tienen hash 9.',
      tam: 11,
      sondeo: 'doble',
      q: 7,
      ops: [...ins(9, 20, 31, 42), eli(20), bus(42), ...ins(53)],
      traza: true,
      explicacion:
        'Los saltos son 1 (20), 4 (31), 7 (42) y 3 (53). Al borrar el 20 queda una B en la 10, pero `buscar(42)` no pasa por ella: de la 9 salta a la 5. Y el 53 salta a la 1 sin tocar la B. Con doble hashing una borrada solo estorba a las claves cuyo camino pasa por ella.',
    },
    {
      id: '6-25',
      tipo: 'dispersion',
      titulo: 'Un salto que no recorre la tabla',
      estructura: DOB,
      enunciado: 'Tabla de **10** casillas, doble hashing con h2(x) = 7 − (x % 7). Inserta 2, 12, 7 y 72.',
      pistas: ['h2(72) = 7 − 2 = 5. Desde la 2, saltando de 5 en 5 en una tabla de 10, ¿qué casillas visitas?'],
      tam: 10,
      sondeo: 'doble',
      q: 7,
      ops: ins(2, 12, 7, 72),
      traza: true,
      preguntas: [{ texto: '¿Cuánto vale α cuando el 72 ya no cabe?', respuesta: 0.3 }],
      explicacion:
        'El 72 salta de 5 en 5: 2, 7, 2, 7... y nunca sale de esas dos casillas, las dos ocupadas. No cabe con 7 casillas libres. Si el salto comparte un divisor con el tamaño, el sondeo solo visita una parte de la tabla. Con TAM primo cualquier salto entre 1 y TAM − 1 las recorre todas.',
    },
    // ------------------------------------------------------------ programar a mano
    {
      id: '6-P1',
      tipo: 'programar',
      titulo: 'Insertar el 23 a mano',
      enunciado: `Inserta el **23** en la tabla \`t\` sin llamar a \`insertar\`. Sabes que no está. Empieza en \`hash(23)\` y avanza mientras la casilla esté OCUPADA. ${MARCAS}`,
      pistas: ['`int i = hash(23);` y luego `while (t->marca[i] == OCUPADA) i = (i + 1) % TAM;`', 'Al salir: la clave, la marca y el contador `n`.'],
      ctx: CT,
      casos: [
        { nombre: '13 y 33 en la 3 y la 4', inicial: T('. . . 13 33 . . . . .') },
        { nombre: 'Con una borrada', inicial: T('. . . 13 B33 43 . . . .') },
      ],
      observar: ['t'],
      prohibidos: ['insertar()'],
      solucion: c(`
        int i = hash(23);
        while (t->marca[i] == OCUPADA) i = (i + 1) % TAM;
        t->claves[i] = 23;
        t->marca[i] = OCUPADA;
        t->n++;`),
    },
    {
      id: '6-P2',
      tipo: 'programar',
      titulo: 'Borrar el 33 a mano',
      enunciado: `Borra el **33** de \`t\` sin llamar a \`eliminar\`. Sabes que está, pero no en qué casilla. ${MARCAS}`,
      pistas: ['Se busca desde `hash(33)` hasta dar con una casilla OCUPADA que tenga el 33.', 'La casilla no se vacía: se marca BORRADA.'],
      ctx: CT,
      casos: [
        { nombre: 'En la 4', inicial: T('. . . 13 33 43 . . . .') },
        { nombre: 'Tras una borrada', inicial: T('. . . 13 B23 33 . . . .') },
      ],
      observar: ['t'],
      prohibidos: ['eliminar()', 'posicion()'],
      solucion: c(`
        int i = hash(33);
        while (t->marca[i] != OCUPADA || t->claves[i] != 33) i = (i + 1) % TAM;
        t->marca[i] = BORRADA;
        t->n--;`),
    },
    {
      id: '6-P3',
      tipo: 'programar',
      titulo: 'Vaciar la tabla a mano',
      enunciado: `Deja \`t\` vacía sin llamar a \`crearTabla\` ni a \`limpiar\`: todas las casillas VACIA y el contador a 0. ${MARCAS}`,
      pistas: ['Un `for` de 0 a `TAM - 1` que ponga cada `marca[i]` a VACIA. Las claves pueden quedarse: sin la marca OCUPADA no cuentan.'],
      alResolver: 'Las BORRADA también pasan a VACIA: es lo único que las quita, aparte del rehash. Por eso en la tabla abierta `limpiar` es lo mismo que `crearTabla`.',
      ctx: CT,
      casos: [
        { nombre: 'Tres claves', inicial: T('. . . 13 33 43 . . . .') },
        { nombre: 'Con borradas', inicial: T('B10 . . 13 B33 43 . . . 9') },
      ],
      observar: ['t'],
      prohibidos: ['crearTabla()', 'limpiar()'],
      solucion: c(`
        for (int i = 0; i < TAM; i++) t->marca[i] = VACIA;
        t->n = 0;`),
    },
    {
      id: '6-P4',
      tipo: 'programar',
      titulo: 'Borrar a mano las de hash 3',
      enunciado: `Borra de \`t\` todas las claves con hash 3, sin llamar a \`eliminar\`. Pueden estar en cualquier casilla, no solo en la 3. ${MARCAS}`,
      pistas: ['Recorre las TAM casillas: las OCUPADA con `hash(t->claves[i]) == 3` se marcan BORRADA.', 'No te olvides de `n`.'],
      alResolver: 'Se marcan BORRADA, no VACIA: si el 4 está detrás de un 33 en la 4, vaciar esa casilla lo dejaría inalcanzable.',
      ctx: CT,
      casos: [
        { nombre: 'Un racimo', inicial: T('. . . 13 33 43 . . . .') },
        { nombre: 'Mezcladas', inicial: T('23 . . 13 4 33 . . . 9') },
        { nombre: 'Ninguna', inicial: T('. 1 2 . 4 . . . . .') },
      ],
      observar: ['t'],
      prohibidos: ['eliminar()'],
      solucion: c(`
        for (int i = 0; i < TAM; i++)
            if (t->marca[i] == OCUPADA && hash(t->claves[i]) == 3) {
                t->marca[i] = BORRADA;
                t->n--;
            }`),
    },
    {
      id: '6-P5',
      tipo: 'programar',
      titulo: 'Deshacer el borrado del 33',
      enunciado: `En \`t\` se borró el **33** y su casilla sigue guardando la clave con la marca BORRADA. Recupéralo sin llamar a \`insertar\`: busca desde \`hash(33)\` la casilla BORRADA que tenga el 33. ${MARCAS}`,
      pistas: ['Avanza mientras no sea la BORRADA con el 33.', 'Basta cambiar la marca y el contador: la clave ya está escrita.'],
      ctx: CT,
      casos: [
        { nombre: 'En la 4', inicial: T('. . . 13 B33 43 . . . .') },
        { nombre: 'Tras otra borrada', inicial: T('. . . B13 23 B33 . . . .') },
      ],
      observar: ['t'],
      prohibidos: ['insertar()'],
      solucion: c(`
        int i = hash(33);
        while (t->marca[i] != BORRADA || t->claves[i] != 33) i = (i + 1) % TAM;
        t->marca[i] = OCUPADA;
        t->n++;`),
    },
    {
      id: '6-P6',
      tipo: 'programar',
      titulo: 'Meter tres claves a mano',
      enunciado: `Mete el **7**, el **17** y el **27** en \`t\` sin llamar a \`insertar\`. Sabes que no están y que caben. ${MARCAS}`,
      pistas: ['Repite lo de 6-P1 para cada una: `for (int x = 7; x <= 27; x += 10)`.'],
      ctx: CT,
      casos: [
        { nombre: 'Vacía', inicial: T('. . . . . . . . . .') },
        { nombre: 'Con el 8 y una borrada', inicial: T('. . . . . . . B37 8 .') },
      ],
      observar: ['t'],
      prohibidos: ['insertar()'],
      solucion: c(`
        for (int x = 7; x <= 27; x += 10) {
            int i = hash(x);
            while (t->marca[i] == OCUPADA) i = (i + 1) % TAM;
            t->claves[i] = x;
            t->marca[i] = OCUPADA;
            t->n++;
        }`),
      alResolver: 'Con el 8 en medio, el 17 acaba en la 9 y el 27 da la vuelta hasta la 0. La B de la 7 la aprovecha el 7.',
    },
    {
      id: '6-P7',
      tipo: 'programar',
      titulo: 'Cambiar el 13 por el 14',
      enunciado: `En \`t\` está el **13** y no está el **14**. Cámbialo sin llamar a ninguna función de la tabla: no basta con escribir 14 encima, porque el 14 tiene otro hash. ${MARCAS}`,
      pistas: ['Primero borra el 13 (márcalo BORRADA) y después inserta el 14 desde `hash(14)`.', 'El contador `n` acaba igual que estaba.'],
      ctx: CT,
      casos: [
        { nombre: 'Casilla 4 libre', inicial: T('. . . 13 . . . . . .') },
        { nombre: 'Casilla 4 ocupada', inicial: T('. . . 13 33 . . . . .') },
        { nombre: '13 desplazado', inicial: T('. . . 23 13 . . . . .') },
      ],
      observar: ['t'],
      prohibidos: ['insertar()', 'eliminar()', 'posicion()', 'buscar()'],
      solucion: c(`
        int i = hash(13);
        while (t->marca[i] != OCUPADA || t->claves[i] != 13) i = (i + 1) % TAM;
        t->marca[i] = BORRADA;
        int j = hash(14);
        while (t->marca[j] == OCUPADA) j = (j + 1) % TAM;
        t->claves[j] = 14;
        t->marca[j] = OCUPADA;`),
      alResolver: 'Si escribes 14 en la casilla del 13, `buscar(14)` empieza en la 4 y no lo encuentra nunca: en una tabla hash el sitio de una clave depende de la clave.',
    },
    // ------------------------------------------------------------ escribe la función
    {
      id: '6-E1',
      tipo: 'programar',
      titulo: 'Escribe posicion',
      enunciado: `Completa \`posicion\`: devuelve la casilla donde está \`clave\`, o -1. Para en una VACIA, sigue en una BORRADA y no da más de TAM pasos. \`buscar\` y \`eliminar\` la usan. ${MARCAS}`,
      pistas: ['Una BORRADA no para la búsqueda: detrás puede estar la clave.', 'Cuenta los pasos: con la tabla llena no hay ninguna VACIA que te pare.'],
      ctx: CT,
      casos: [
        { nombre: 'En su casilla', inicial: T('. . . 13 33 43 . . . .'), llamada: 'posicion(t, 13)' },
        { nombre: 'Tras una borrada', inicial: T('. . . 13 B33 43 . . . .'), llamada: 'posicion(t, 43)' },
        { nombre: 'No está', inicial: T('. . . 13 B33 43 . . . .'), llamada: 'posicion(t, 53)' },
        { nombre: 'Da la vuelta', inicial: T('29 . . . . . . . 8 19'), llamada: 'posicion(t, 29)' },
        { nombre: 'Llena, sin la clave', inicial: T('0 1 2 3 4 5 6 7 8 9'), llamada: 'posicion(t, 10)' },
      ],
      observar: ['t'],
      codigoInicial: c(`
        int posicion(TablaHash *t, int clave) {

        }`),
      solucion: c(`
        int posicion(TablaHash *t, int clave) {
            int i = hash(clave), pasos = 0;
            while (pasos < TAM) {
                if (t->marca[i] == VACIA) return -1;
                if (t->marca[i] == OCUPADA && t->claves[i] == clave) return i;
                i = (i + 1) % TAM;
                pasos++;
            }
            return -1;
        }`),
    },
    {
      id: '6-E2',
      tipo: 'programar',
      titulo: 'Escribe insertar',
      enunciado: 'Completa `insertar`: devuelve 0 si la clave ya estaba o si la tabla está llena, y 1 si la ha metido. Una BORRADA sirve para dejarla, pero antes hay que asegurarse de que la clave no está más adelante. Tienes `buscar(t, clave)`.',
      pistas: ['Primero `if (buscar(t, clave)) return 0;`.', 'Después, desde `hash(clave)`, la primera casilla que no esté OCUPADA.'],
      ctx: CT,
      casos: [
        { nombre: 'Vacía', inicial: T('. . . . . . . . . .'), llamada: 'insertar(t, 7)' },
        { nombre: 'Colisión', inicial: T('. . . 13 . . . . . .'), llamada: 'insertar(t, 23)' },
        { nombre: 'Reutiliza la borrada', inicial: T('. . . 13 B33 43 . . . .'), llamada: 'insertar(t, 53)' },
        { nombre: 'Ya estaba, tras la borrada', inicial: T('. . . 13 B33 43 . . . .'), llamada: 'insertar(t, 43)' },
        { nombre: 'Llena', inicial: T('0 1 2 3 4 5 6 7 8 9'), llamada: 'insertar(t, 10)' },
      ],
      observar: ['t'],
      codigoInicial: c(`
        int insertar(TablaHash *t, int clave) {

        }`),
      solucion: c(`
        int insertar(TablaHash *t, int clave) {
            if (buscar(t, clave)) return 0;
            int i = hash(clave), pasos = 0;
            while (pasos < TAM) {
                if (t->marca[i] != OCUPADA) {
                    t->claves[i] = clave;
                    t->marca[i]  = OCUPADA;
                    t->n++;
                    return 1;
                }
                i = (i + 1) % TAM;
                pasos++;
            }
            return 0;
        }`),
    },
    {
      id: '6-E3',
      tipo: 'programar',
      titulo: 'Escribe eliminar',
      enunciado: 'Completa `eliminar`: devuelve 0 si la clave no estaba y 1 si la ha borrado. La casilla no se vacía, se marca BORRADA. Tienes `posicion(t, clave)`, que da la casilla o -1.',
      ctx: CT,
      casos: [
        { nombre: 'Está', inicial: T('. . . 13 33 43 . . . .'), llamada: 'eliminar(t, 33)' },
        { nombre: 'Tras una borrada', inicial: T('. . . 13 B33 43 . . . .'), llamada: 'eliminar(t, 43)' },
        { nombre: 'No está', inicial: T('. . . 13 33 43 . . . .'), llamada: 'eliminar(t, 53)' },
      ],
      observar: ['t'],
      codigoInicial: c(`
        int eliminar(TablaHash *t, int clave) {

        }`),
      solucion: c(`
        int eliminar(TablaHash *t, int clave) {
            int i = posicion(t, clave);
            if (i < 0) return 0;
            t->marca[i] = BORRADA;
            t->n--;
            return 1;
        }`),
    },
    {
      id: '6-E4',
      tipo: 'programar',
      titulo: 'Escribe contarBorradas',
      enunciado: 'Completa `contarBorradas`, que devuelve cuántas casillas están BORRADA. Es lo que se mira para decidir un rehash aunque `n` sea pequeño: las borradas alargan las búsquedas igual que las ocupadas.',
      ctx: CT,
      casos: [
        { nombre: 'Ninguna', inicial: T('. . . 13 33 43 . . . .'), llamada: 'contarBorradas(t)' },
        { nombre: 'Dos', inicial: T('B10 . . 13 B33 43 . . . .'), llamada: 'contarBorradas(t)' },
        { nombre: 'Todas', inicial: T('B0 B1 B2 B3 B4 B5 B6 B7 B8 B9'), llamada: 'contarBorradas(t)' },
      ],
      observar: ['t'],
      codigoInicial: c(`
        int contarBorradas(TablaHash *t) {

        }`),
      solucion: c(`
        int contarBorradas(TablaHash *t) {
            int k = 0;
            for (int i = 0; i < TAM; i++)
                if (t->marca[i] == BORRADA) k++;
            return k;
        }`),
      alResolver: 'Con todas BORRADA y `n = 0`, la tabla está vacía y aun así `buscar` mira las 10 casillas. El rehash la deja limpia.',
    },
    {
      id: '6-E5',
      tipo: 'programar',
      titulo: 'Escribe peorBusqueda',
      enunciado: `Completa \`peorBusqueda\`: devuelve cuántas casillas mira \`buscar\` para la clave que más le cuesta encontrar de las que están. Una clave en la casilla \`i\` con hash \`h\` cuesta \`(i - h + TAM) % TAM + 1\`. Con la tabla vacía, 0. ${MARCAS}`,
      pistas: ['Recorre las OCUPADA, calcula su coste y quédate con el máximo.', 'El `+ TAM` sirve para las que dieron la vuelta: el 29 en la 0 cuesta 2.'],
      ctx: CT,
      casos: [
        { nombre: 'Racimo de hash 3', inicial: T('. . . 13 33 43 . . . .'), llamada: 'peorBusqueda(t)' },
        { nombre: 'Da la vuelta', inicial: T('29 . . . . . . . 8 19'), llamada: 'peorBusqueda(t)' },
        { nombre: 'Todas en su sitio', inicial: T('. 1 . 3 . . . 7 . .'), llamada: 'peorBusqueda(t)' },
        { nombre: 'Vacía', inicial: T('. . . . . . . . . .'), llamada: 'peorBusqueda(t)' },
      ],
      observar: ['t'],
      codigoInicial: c(`
        int peorBusqueda(TablaHash *t) {

        }`),
      solucion: c(`
        int peorBusqueda(TablaHash *t) {
            int peor = 0;
            for (int i = 0; i < TAM; i++)
                if (t->marca[i] == OCUPADA) {
                    int coste = (i - hash(t->claves[i]) + TAM) % TAM + 1;
                    if (coste > peor) peor = coste;
                }
            return peor;
        }`),
    },
    {
      id: '6-E6',
      tipo: 'programar',
      titulo: 'Escribe dondeIria',
      enunciado: `Completa \`dondeIria\`: devuelve la casilla en la que \`insertar\` dejaría \`clave\`, sabiendo que no está: la primera que no esté OCUPADA desde \`hash(clave)\`. Si la tabla está llena, -1. No cambies la tabla. ${MARCAS}`,
      ctx: CT,
      casos: [
        { nombre: 'Su casilla libre', inicial: T('. . . . . . . . . .'), llamada: 'dondeIria(t, 7)' },
        { nombre: 'Tras un racimo', inicial: T('. . . 13 33 . . . . .'), llamada: 'dondeIria(t, 43)' },
        { nombre: 'Una borrada', inicial: T('. . . 13 B33 43 . . . .'), llamada: 'dondeIria(t, 53)' },
        { nombre: 'Da la vuelta', inicial: T('. . . . . . . . 8 19'), llamada: 'dondeIria(t, 29)' },
        { nombre: 'Llena', inicial: T('0 1 2 3 4 5 6 7 8 9'), llamada: 'dondeIria(t, 10)' },
      ],
      observar: ['t'],
      codigoInicial: c(`
        int dondeIria(TablaHash *t, int clave) {

        }`),
      solucion: c(`
        int dondeIria(TablaHash *t, int clave) {
            int i = hash(clave), pasos = 0;
            while (pasos < TAM) {
                if (t->marca[i] != OCUPADA) return i;
                i = (i + 1) % TAM;
                pasos++;
            }
            return -1;
        }`),
    },
    // ------------------------------------------------------------ fallos
    {
      id: '6-F1',
      tipo: 'fallo',
      titulo: 'posicion que para en la borrada',
      enunciado: `La caza del error de las diapositivas: esta \`posicion\` va bien hasta que se borra algo. \`buscar\` la usa. ${MARCAS}`,
      ctx: CT,
      casos: [
        { nombre: 'Sin borradas', inicial: T('. . . 13 33 43 . . . .'), llamada: 'buscar(t, 43)' },
        { nombre: 'Con una borrada', inicial: T('. . . 13 B33 43 . . . .'), llamada: 'buscar(t, 43)' },
      ],
      observar: ['t'],
      codigo: c(`
        int posicion(TablaHash *t, int clave) {
            int i = hash(clave), pasos = 0;
            while (pasos < TAM) {
                if (t->marca[i] != OCUPADA) return -1;
                if (t->claves[i] == clave) return i;
                i = (i + 1) % TAM;
                pasos++;
            }
            return -1;
        }`),
      lineasFallo: [4],
      tiposFallo: ['caso'],
      explicacion: 'Trata la BORRADA como si fuera VACIA: el 43 se colocó saltando el 33, y al borrar el 33 la búsqueda para justo antes de llegar. Solo una VACIA dice que no hay nada más: `if (t->marca[i] == VACIA) return -1;` y comparar la clave solo si está OCUPADA.',
      solucion: c(`
        int posicion(TablaHash *t, int clave) {
            int i = hash(clave), pasos = 0;
            while (pasos < TAM) {
                if (t->marca[i] == VACIA) return -1;
                if (t->marca[i] == OCUPADA && t->claves[i] == clave) return i;
                i = (i + 1) % TAM;
                pasos++;
            }
            return -1;
        }`),
    },
    {
      id: '6-F2',
      tipo: 'fallo',
      titulo: 'insertar que se queda en la primera borrada',
      enunciado: 'Este `insertar` comprueba los repetidos mientras avanza, sin llamar a `buscar`. Prueba a meter una clave que ya está.',
      ctx: CT,
      casos: [
        { nombre: 'Clave nueva', inicial: T('. . . 13 . . . . . .'), llamada: 'insertar(t, 23)' },
        { nombre: 'Ya estaba', inicial: T('. . . 13 23 . . . . .'), llamada: 'insertar(t, 23)' },
        { nombre: 'Ya estaba, tras una borrada', inicial: T('. . . 13 B33 23 . . . .'), llamada: 'insertar(t, 23)' },
      ],
      observar: ['t'],
      codigo: c(`
        int insertar(TablaHash *t, int clave) {
            int i = hash(clave), pasos = 0;
            while (pasos < TAM) {
                if (t->marca[i] != OCUPADA) {
                    t->claves[i] = clave;
                    t->marca[i] = OCUPADA;
                    t->n++;
                    return 1;
                }
                if (t->claves[i] == clave) return 0;
                i = (i + 1) % TAM;
                pasos++;
            }
            return 0;
        }`),
      lineasFallo: [4],
      tiposFallo: ['caso'],
      explicacion: 'Se queda en la primera casilla no ocupada, y si es una BORRADA la clave puede estar más adelante: el 23 queda dos veces. Antes de usar la borrada hay que llegar a la VACIA (o dar la vuelta) para saber que no está; lo más sencillo es `if (buscar(t, clave)) return 0;` al principio.',
      solucion: c(`
        int insertar(TablaHash *t, int clave) {
            if (buscar(t, clave)) return 0;
            int i = hash(clave), pasos = 0;
            while (pasos < TAM) {
                if (t->marca[i] != OCUPADA) {
                    t->claves[i] = clave;
                    t->marca[i] = OCUPADA;
                    t->n++;
                    return 1;
                }
                i = (i + 1) % TAM;
                pasos++;
            }
            return 0;
        }`),
    },
    {
      id: '6-F3',
      tipo: 'fallo',
      titulo: 'eliminar que vacía la casilla',
      enunciado: 'Este `eliminar` deja la casilla como nueva. Borra el 13 y después busca el 23, que está detrás.',
      ctx: CT,
      casos: [
        { nombre: 'Borrar uno que no está', inicial: T('. . . 13 23 . . . . .'), llamada: 'eliminar(t, 53)' },
        { nombre: 'Borrar el 13', inicial: T('. . . 13 23 . . . . .'), llamada: 'eliminar(t, 13)' },
      ],
      observar: ['t'],
      codigo: c(`
        int eliminar(TablaHash *t, int clave) {
            int i = posicion(t, clave);
            if (i < 0) return 0;
            t->marca[i] = VACIA;
            t->n--;
            return 1;
        }`),
      lineasFallo: [4],
      tiposFallo: ['pierde', 'caso'],
      explicacion: 'Con la 3 VACIA, `buscar(23)` empieza en la 3 y para en seco: el 23 sigue en la 4 pero ya no se encuentra nunca. Por eso existe la tercera marca: `t->marca[i] = BORRADA;`.',
      solucion: c(`
        int eliminar(TablaHash *t, int clave) {
            int i = posicion(t, clave);
            if (i < 0) return 0;
            t->marca[i] = BORRADA;
            t->n--;
            return 1;
        }`),
    },
    {
      id: '6-F4',
      tipo: 'fallo',
      titulo: 'posicion sin contar los pasos',
      enunciado: 'Esta `posicion` para en la VACIA y salta las BORRADA. Parece correcta... hasta que no queda ninguna VACIA.',
      ctx: CT,
      casos: [
        { nombre: 'Está', inicial: T('. . . 13 B33 43 . . . .'), llamada: 'buscar(t, 43)' },
        { nombre: 'Sin vacías, no está', inicial: T('0 1 2 3 4 B5 6 7 8 9'), llamada: 'buscar(t, 15)' },
      ],
      observar: ['t'],
      codigo: c(`
        int posicion(TablaHash *t, int clave) {
            int i = hash(clave);
            while (t->marca[i] != VACIA) {
                if (t->marca[i] == OCUPADA && t->claves[i] == clave) return i;
                i = (i + 1) % TAM;
            }
            return -1;
        }`),
      lineasFallo: [3],
      tiposFallo: ['bucle'],
      explicacion: 'Si no queda ninguna VACIA (llena, o con borradas en lugar de vacías) y la clave no está, da vueltas para siempre. Hay que contar los pasos: `while (pasos < TAM)`, con un `pasos++` en cada vuelta.',
      solucion: c(`
        int posicion(TablaHash *t, int clave) {
            int i = hash(clave), pasos = 0;
            while (pasos < TAM) {
                if (t->marca[i] == VACIA) return -1;
                if (t->marca[i] == OCUPADA && t->claves[i] == clave) return i;
                i = (i + 1) % TAM;
                pasos++;
            }
            return -1;
        }`),
    },
    {
      id: '6-F5',
      tipo: 'fallo',
      titulo: 'insertar que no da la vuelta',
      enunciado: 'Este `insertar` funciona casi siempre. Prueba con una clave cuyo hash caiga en la última casilla ocupada.',
      ctx: CT,
      casos: [
        { nombre: 'Colisión en medio', inicial: T('. . . 13 . . . . . .'), llamada: 'insertar(t, 23)' },
        { nombre: 'Colisión al final', inicial: T('. . . . . . . . . 9'), llamada: 'insertar(t, 19)' },
      ],
      observar: ['t'],
      codigo: c(`
        int insertar(TablaHash *t, int clave) {
            if (buscar(t, clave)) return 0;
            int i = hash(clave), pasos = 0;
            while (pasos < TAM) {
                if (t->marca[i] != OCUPADA) {
                    t->claves[i] = clave;
                    t->marca[i] = OCUPADA;
                    t->n++;
                    return 1;
                }
                i = i + 1;
                pasos++;
            }
            return 0;
        }`),
      lineasFallo: [11],
      tiposFallo: ['array'],
      explicacion: 'Sin `% TAM`, después de la 9 viene la 10, fuera del array. La exploración es circular: `i = (i + 1) % TAM;`, igual que en la cola con array.',
      solucion: c(`
        int insertar(TablaHash *t, int clave) {
            if (buscar(t, clave)) return 0;
            int i = hash(clave), pasos = 0;
            while (pasos < TAM) {
                if (t->marca[i] != OCUPADA) {
                    t->claves[i] = clave;
                    t->marca[i] = OCUPADA;
                    t->n++;
                    return 1;
                }
                i = (i + 1) % TAM;
                pasos++;
            }
            return 0;
        }`),
    },
    {
      id: '6-F6',
      tipo: 'fallo',
      titulo: 'posicion que encuentra lo borrado',
      enunciado: `Esta \`posicion\` para bien en la VACIA y sigue en la BORRADA, pero \`buscar\` dice que está una clave que ya se borró. ${MARCAS}`,
      ctx: CT,
      casos: [
        { nombre: 'Busca una que está', inicial: T('. . . 13 33 43 . . . .'), llamada: 'buscar(t, 43)' },
        { nombre: 'Busca la borrada', inicial: T('. . . 13 B33 43 . . . .'), llamada: 'buscar(t, 33)' },
      ],
      observar: ['t'],
      codigo: c(`
        int posicion(TablaHash *t, int clave) {
            int i = hash(clave), pasos = 0;
            while (pasos < TAM) {
                if (t->marca[i] == VACIA) return -1;
                if (t->claves[i] == clave) return i;
                i = (i + 1) % TAM;
                pasos++;
            }
            return -1;
        }`),
      lineasFallo: [5],
      tiposFallo: ['caso'],
      explicacion: 'Una casilla BORRADA sigue guardando su clave antigua: borrar solo cambia la marca. Si se compara la clave sin mirar la marca, el 33 borrado aparece como presente, y `eliminar(33)` lo «borraría» otra vez restando a `n`. Hay que comparar solo en las OCUPADA: `if (t->marca[i] == OCUPADA && t->claves[i] == clave)`.',
      solucion: c(`
        int posicion(TablaHash *t, int clave) {
            int i = hash(clave), pasos = 0;
            while (pasos < TAM) {
                if (t->marca[i] == VACIA) return -1;
                if (t->marca[i] == OCUPADA && t->claves[i] == clave) return i;
                i = (i + 1) % TAM;
                pasos++;
            }
            return -1;
        }`),
    },
    {
      id: '6-F7',
      tipo: 'fallo',
      titulo: 'eliminar que no borra la casilla 0',
      enunciado: `Este \`eliminar\` funciona en casi todas las pruebas. Busca la clave con \`posicion\`, que devuelve la casilla o -1. ${MARCAS}`,
      ctx: CT,
      casos: [
        { nombre: 'En la 3', inicial: T('20 . . 13 . . . . . .'), llamada: 'eliminar(t, 13)' },
        { nombre: 'En la 0', inicial: T('20 . . 13 . . . . . .'), llamada: 'eliminar(t, 20)' },
      ],
      observar: ['t'],
      codigo: c(`
        int eliminar(TablaHash *t, int clave) {
            int i = posicion(t, clave);
            if (i <= 0) return 0;
            t->marca[i] = BORRADA;
            t->n--;
            return 1;
        }`),
      lineasFallo: [3],
      tiposFallo: ['caso'],
      explicacion: 'El 0 es una casilla válida: solo -1 significa «no está». Con `i <= 0`, cualquier clave que esté en la casilla 0 (el 20, el 10, o el 29 que dio la vuelta) no se puede borrar. Va `if (i < 0) return 0;`.',
      solucion: c(`
        int eliminar(TablaHash *t, int clave) {
            int i = posicion(t, clave);
            if (i < 0) return 0;
            t->marca[i] = BORRADA;
            t->n--;
            return 1;
        }`),
    },
    // ------------------------------------------------------------ misteriosas
    {
      id: '6-M1',
      tipo: 'misterio',
      titulo: 'Las que están en su sitio',
      enunciado: `Predice qué devuelve en cada caso. Después di qué hace. ${MARCAS}`,
      ctx: CT,
      casos: [
        { nombre: '13 33 43 y 7', inicial: T('. . . 13 33 43 . 7 . .'), llamada: 'misterio(t)' },
        { nombre: '20 2 y 9, con una borrada', inicial: T('20 . 2 B12 . . . . . 9'), llamada: 'misterio(t)' },
      ],
      observar: ['t'],
      responder: ['devuelve'],
      solucion: c(`
        int misterio(TablaHash *t) {
            int k = 0;
            for (int i = 0; i < TAM; i++)
                if (t->marca[i] == OCUPADA && hash(t->claves[i]) == i) k++;
            return k;
        }`),
      opciones: [
        'Cuántas claves están en la casilla que les da su hash, sin haber tenido que buscar otra.',
        'Cuántas casillas ocupadas hay.',
        'Cuántas claves han colisionado al insertarlas.',
        'Cuántas casillas no están vacías.',
      ],
      correcta: 0,
      explicacion: 'Una clave está en su sitio si `hash(clave) == i`. Las demás se colocaron explorando: el 33 y el 43 tienen hash 3 y están en la 4 y la 5. Buscar las que están en su sitio cuesta una casilla; las otras, más.',
    },
    {
      id: '6-M2',
      tipo: 'misterio',
      titulo: 'El bloque más largo',
      enunciado: 'Predice qué devuelve en cada caso. Después di qué hace.',
      ctx: CT,
      casos: [
        { nombre: '13 33 43, y 7 8', inicial: T('. . . 13 33 43 . 7 8 .'), llamada: 'misterio(t)' },
        { nombre: '1, 3 y de la 5 a la 8', inicial: T('1 . 3 B4 5 6 7 8 . .'), llamada: 'misterio(t)' },
      ],
      observar: ['t'],
      responder: ['devuelve'],
      solucion: c(`
        int misterio(TablaHash *t) {
            int mejor = 0, seguidas = 0;
            for (int i = 0; i < TAM; i++) {
                if (t->marca[i] == OCUPADA) seguidas++;
                else seguidas = 0;
                if (seguidas > mejor) mejor = seguidas;
            }
            return mejor;
        }`),
      opciones: [
        'La longitud del bloque más largo de casillas ocupadas seguidas (sin dar la vuelta).',
        'Cuántas casillas ocupadas hay.',
        'La casilla donde empieza el bloque más largo.',
        'Cuántos bloques de casillas ocupadas hay.',
      ],
      correcta: 0,
      explicacion: 'Cuenta ocupadas seguidas y se queda con el máximo: es el racimo del agrupamiento primario. Una búsqueda sin éxito que cae al principio de un bloque de 4 mira las 4 y la vacía de después. Ojo: la BORRADA corta el bloque aquí, pero no corta la búsqueda.',
    },
    {
      id: '6-M3',
      tipo: 'misterio',
      titulo: 'Cuánto cuesta buscar',
      enunciado: 'Predice qué devuelve en cada caso. Después di qué hace.',
      ctx: CT,
      casos: [
        { nombre: 'misterio(t, 43)', inicial: T('. . . 13 B33 43 . . . .'), llamada: 'misterio(t, 43)' },
        { nombre: 'misterio(t, 53)', inicial: T('. . . 13 B33 43 . . . .'), llamada: 'misterio(t, 53)' },
        { nombre: 'misterio(t, 7)', inicial: T('. . . 13 B33 43 . . . .'), llamada: 'misterio(t, 7)' },
      ],
      observar: ['t'],
      responder: ['devuelve'],
      solucion: c(`
        int misterio(TablaHash *t, int clave) {
            int i = hash(clave);
            int k = 1;
            while (t->marca[i] != VACIA) {
                if (t->marca[i] == OCUPADA && t->claves[i] == clave) return k;
                i = (i + 1) % TAM;
                k++;
            }
            return k;
        }`),
      opciones: [
        'Cuántas casillas mira buscar(clave), contando la vacía en la que para si no está.',
        'La casilla donde está la clave.',
        'Cuántas claves hay en la tabla con el mismo hash.',
        'Cuántas casillas borradas se salta la búsqueda.',
      ],
      correcta: 0,
      explicacion: 'Es `posicion` contando casillas en lugar de devolver dónde: 3 para el 43 (la 3, la B y la 5), 4 para el 53, que no está (hasta la vacía 6), y 1 para el 7. Es el número con el que se comparan de verdad las estrategias.',
    },
    {
      id: '6-M4',
      tipo: 'misterio',
      titulo: 'Las que se cruza',
      enunciado: `Predice qué devuelve en cada caso. Después di qué hace. ${MARCAS}`,
      ctx: CT,
      casos: [
        { nombre: 'misterio(t, 53)', inicial: T('. . . 13 B33 43 B23 . . .'), llamada: 'misterio(t, 53)' },
        { nombre: 'misterio(t, 8)', inicial: T('. . . 13 B33 43 B23 . . .'), llamada: 'misterio(t, 8)' },
        { nombre: 'misterio(t, 9)', inicial: T('B0 . . . . . . . . B9'), llamada: 'misterio(t, 9)' },
      ],
      observar: ['t'],
      responder: ['devuelve'],
      solucion: c(`
        int misterio(TablaHash *t, int clave) {
            int i = hash(clave), k = 0;
            while (t->marca[i] != VACIA) {
                if (t->marca[i] == BORRADA) k++;
                i = (i + 1) % TAM;
            }
            return k;
        }`),
      opciones: [
        'Cuántas casillas BORRADA cruza una búsqueda de la clave hasta llegar a una VACIA.',
        'Cuántas casillas BORRADA hay en la tabla.',
        'Cuántas claves con el mismo hash se han borrado.',
        'Cuántas casillas mira buscar(clave).',
      ],
      correcta: 0,
      explicacion: 'Recorre como una búsqueda sin éxito, hasta la primera VACIA, y cuenta las B del camino: 2 para el 53 (la 4 y la 6), 0 para el 8, que empieza en una vacía, y 2 para el 9, que pasa por la 9 y da la vuelta a la 0. Es lo que pagan las búsquedas por las borradas: casillas que no guardan nada pero no dejan parar.',
    },
  ]),
  ordenEstructuras: [CAD, LIN, CUA, DOB],
};
