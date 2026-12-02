# EDA · ejercicios interactivos de listas, pilas, colas, coste de algoritmos, tablas hash, ordenación, árboles y grafos

Aplicación web, **solo frontend** (React + Vite + TypeScript), hermana de la de Lenguajes Formales. El alumnado escribe C (un C reducido: punteros, nodos, `malloc`, `free`, `if`, `while`, `for`), lo ejecuta y ve la memoria animada línea a línea con el convenio de los decks: en rojo lo que cambia, en gris lo que deja de valer, el nodo liberado con caja discontinua y aspa, y en ámbar los nodos a los que ya no llega nadie (fugas).

## Qué hay

La portada (`#/`) es un menú con tres partes: **Ejercicios** (los temas, en `#/temas`), **Visualizar** (`#/ver`) y **Laboratorio** (`#/lab`). Todas las páginas llevan arriba un botón «Volver».

| Tema | Programar a mano | Escribe la función | Encuentra el fallo | Función misteriosa |
|---|---|---|---|---|
| 2 · Listas | 32 | 32 | 33 | 16 |
| 3 · Pilas | 12 | 14 | 20 | 12 |
| 4 · Colas | 24 | 26 | 36 | 20 |
| 6 · Tablas hash | 2 | 4 | 5 | 3 |
| 8-9 · Árboles binarios, ABB y AVL | 22 | 22 | 13 | 11 |

El tema 8-9 tiene además 27 de **Haz la traza** a papel. Los de programar a mano nuevos (mover y liberar nodos, bucles por un camino del ABB, rotaciones del AVL con sus alturas) están en `src/ejercicios/tema8Mano.ts`.
| 10-11 · Grafos | 5 | 28 | 11 | 8 |

El tema 1 (Tipos Abstractos de Datos) tiene 10 de **Especifica el TAD**: Fracción, Conjunto y Complejo de clase, y Contador, Fecha, Vector2D, Bolsa, Agenda, BarraVida y Temporizador de la tanda de práctica y el cuadernillo.

Varios vienen del cuadernillo a papel de cada tema (la traza de operaciones, los recorridos que fallan, el `suprimirTodos` con dos errores, el penúltimo, «qué sale» de la pila y de la cola, contar la cola sin mirar el contador). Y el tema 5 (Análisis de algoritmos), con 29 de **Calcula el coste**.

- **Especifica el TAD** (tema 1): tres pasos. La especificación informal (escribir los parámetros de cada operación, `crear(entero, entero)`, y elegir qué hace), la sintaxis de la formal (escribir el tipo del resultado y marcar las constructoras con *) y la semántica (completar el lado derecho de las ecuaciones). Se corrige solo, sin mirar espacios ni el orden de los operandos de + y * (`src/ejercicios/especificacion.ts`); tras dos fallos se pueden ver las respuestas, y al final sale la especificación completa con el formato de las diapositivas.
- **Rellena la tabla** (tema 6): una tabla hash de TAM casillas con `h(x) = x % TAM` y una lista de operaciones (insertar, buscar, eliminar). Por pasos: el hash de cada clave (y `h2` en el doble hashing), la traza (qué casillas mira cada operación, o cuántos nodos con encadenamiento, y su resultado), cómo queda la tabla (`.` vacía, `B` borrada) y, si las hay, unas cuentas (α, cuántas mira una búsqueda). Hay encadenamiento insertando por delante, exploración lineal, cuadrática y doble hashing, con la marca de borrada como en `tabla_abierta.c`. La solución no se escribe: la simula `src/ejercicios/dispersion.ts`. Son las trazas del cuadernillo a papel del tema 6 (encadenamiento, lineal con borrados, cuadrática y doble) y ocho nuevas (más claves que cubos, el racimo, la clave que ya estaba detrás de la B, la tabla llena, la cuadrática que no encuentra sitio...).
- **Programar a mano**: sentencias sueltas sobre una estructura dada (insertar al principio, quitar el primero, push a mano...).
- **Escribe la función**: completar una función de las cabeceras del tema (`insertarFinal`, `suprimir`, `pop`, `encolar`...). Se prueba con varios casos (lista vacía, un nodo, varios; pila llena o vacía...).
- **Encuentra el fallo**: una función con un fallo típico. Cuatro pasos: encontrar el caso que falla, marcar la línea, decir qué tipo de fallo es y arreglarlo.
- **Función misteriosa**: una función (o unas sentencias) sin decir qué hace. Primero se predice qué devuelve o cómo queda la estructura en cada caso (una lista se escribe desde la cabeza, una pila del fondo a la cima y una cola del frente al final) y después se elige qué hace entre cuatro descripciones. Al acabar se ve ejecutarse paso a paso.
- **Calcula el coste** (tema 5): un fragmento de código con bucles y solo hay que escribir su coste en notación O (vale `O(n^2)`, `n²`, `log(n)`, `sqrt(n)`...; si sobra una constante, como `O(2n)`, lo avisa). Al acabar salen los tres pasos del método y una tabla con la cuenta para n = 8, 16, 32 y 64 (y la que se quiera), para ver cuánto sube al doblar n. Son los 24 fragmentos del cuadernillo a papel del tema 5 más cinco nuevos (dos bucles seguidos, dos completos, búsqueda binaria, insertar n veces al final y vaciar una pila).
- **Laboratorio**: primero se elige con qué estructura trabajar, filtrando por listas, pilas o colas (`#/lab/listas`...): las cuatro listas, las dos pilas y las siete colas de los proyectos (`src/vistas/mesas.tsx`, sobre los catálogos de Visualizar). Empieza creada y vacía, con todas las funciones de su proyecto disponibles (se ejecutan en un solo paso), y se escribe código libre sobre ella (`#/lab/e/<id>`, donde un selector cambia a otra del mismo tipo y no hay paso a la calculadora), sin corrección; «Cargar un ejemplo» pone un código de muestra. Tiene una segunda pestaña, la **calculadora de O(n)** (`#/lab/coste`): da la O de cada bucle (vueltas × coste de una vuelta), de cada llamada y la del total. Por dentro plantea la ecuación del coste (un bucle es una suma sobre su variable) y la resuelve de dentro hacia fuera (`analizarCoste`, en `src/ejercicios/ecuacion.ts`). Los bucles que dependen de los datos no se pueden resolver: entonces dice por qué y, si el código cuenta con `x++`, estima la O ejecutándolo con n = 8 a 1024 (`estimarCoste`, en `src/ejercicios/coste.ts`).
- **Visualizar** (`#/ver`): las dos pilas del proyecto Pilas (`PilaArray` y `PilaEnlazada`, en `src/stacks/`), las del proyecto Colas (cola con array y enlazada; bicola con array, enlazada y de salida restringida; cola con prioridad con lista ordenada y con array de colas, en `src/queues/`) y las cuatro listas del TAD (simple, doble, circular y circular doble) dibujadas con sus structs, una tabla que las compara y, para cada una, sus operaciones paso a paso (insertar, eliminar, consultar) con la lista de partida y los parámetros que se quieran. Se ejecuta el código de `src/listas/c/*.c` tal cual: las funciones del TAD Nodo y las de consulta van de un solo paso y el resto se ve línea a línea.

Las listas usan los structs de `soluciones-codigo` con los nombres de campo del TAD Lista (`Nodo` con `valor` y `siguiente`, y `anterior` en el nodo doble). Las pilas y las colas usan los de los proyectos `Pilas` y `Colas`, los mismos que se ejecutan en Visualizar: `PilaArray` (`TAM` vale 8 en los ejercicios) y `PilaEnlazada`; `ColaArray` (`TAM_COLA_ARRAY` 10) y `ColaEnlazada` sobre el TAD `NodoSimple`. En cada ejercicio están disponibles todas las funciones del proyecto; en los de «a mano», `prohibidos` veta la que se pide escribir (una entrada que acaba en `()` es una función).

## Cómo se corrige

No hay soluciones escritas a mano: cada ejercicio trae su código de referencia (`solucion`) y la app lo ejecuta sobre cada caso. El del alumno se compara «por forma» con el de referencia (desde las variables observadas se tiene que llegar a los mismos valores con la misma forma), más lo que devuelve y las fugas. Los errores de memoria paran la ejecución en su línea: acceso a NULL, uso tras `free`, doble `free`, variable sin inicializar, fuera del array y bucle infinito.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # intérprete + catálogo: cada solución pasa sus casos sin fugas y cada fallo falla en algún caso
npm run build    # genera dist/
```

## Publicar en Vercel

Igual que la de Lenguajes Formales: subir la carpeta a un repositorio de GitHub e importarlo en Vercel. `vercel.json` ya fija `npm run build` y `dist`, y las rutas van con `#` (`/#/ej/2-F2`).

## Cómo añadir ejercicios

Están en `src/ejercicios/tema2.ts`, `tema2Listas.ts` (listas doble, circular y circular doble, sobre los structs del TAD Lista, con `lista` en main y el dibujo de Visualizar; cada uno lleva su `estructura`, que da la etiqueta y el filtro de la página del tema), `tema3.ts`, `tema3Mas.ts`, `tema4.ts`, `tema4Mas.ts`, `tema4Bicolas.ts` (bicolas y colas con prioridad, dibujadas como en Visualizar), `tema5.ts` y `tema6.ts`. Cada uno lleva `ctx` (los structs del tema, de `src/memoria/construir.ts`), `casos` (estado inicial y, si es una función, la llamada), `observar` (las variables de main que se comparan) y `solucion`. Los de fallo llevan además `codigo`, `lineasFallo`, `tiposFallo` y `explicacion`. Los misteriosos enseñan `solucion` y llevan `responder` (`'devuelve'` o variables de main), `opciones`, `correcta` y `explicacion`; lo que hay que predecir lo calcula el intérprete. Al añadir uno, `npm test` comprueba solo que la solución funciona y que el fallo falla.

Los de coste (`tema5.ts`) no tienen casos: llevan `codigo`, la `pregunta` de qué se cuenta, `contar` (el mismo fragmento dejando la cuenta en `x`, si el que se enseña no lo hace; `n`, `x`, `i`, `j` y `k` ya están declaradas), el `coste` y los tres `pasos` de la explicación. La cuenta no se escribe a mano: la hace el intérprete (`src/ejercicios/coste.ts`). `npm test` comprueba que se cuenta sin errores y que la cuenta crece como dice `coste` entre dos valores de n (`nCrecimiento`, por defecto 32 y 256; en el peor caso si depende de n).

Los de rellenar la tabla (`tema6.ts`) llevan `tam`, `sondeo` (`encadenamiento`, `lineal`, `cuadratica` o `doble`, con `q` para `h2(x) = q - x % q`), las `ops`, `traza` si se pide qué mira cada una, `preguntas` numéricas opcionales y la `explicacion`. `npm test` comprueba que el simulador da las soluciones del cuadernillo y que cada α de las preguntas cuadra con la tabla final.

Los de código del tema 6 usan `tabla_abierta.c` tal cual (`src/hash/c/`, copia de `proyecto-TAD` del tema): `TAM` 10, `hash(x) = x % TAM` y exploración lineal. El `enum` de las marcas son constantes (`VACIA` 0, `OCUPADA` 1, `BORRADA` 2), y la tabla de partida se escribe como en el cuadernillo con `tablaAbierta('t', '. . . 13 B33 43 . . . .')`, donde `B33` es una borrada que conserva su clave.

## Visualizar: el código de las listas

`src/listas/c/` y `src/listas/h/` son copias de la carpeta `Listas` (el proyecto CMake del TAD). Si se cambia allí, basta con copiar los `.c` y `.h` de nuevo: la app los trocea por funciones (`src/listas/trocear.ts`) y `npm test` repite el `main.c` y comprueba que cada operación funciona en una lista vacía, con un nodo y con varios, sin fugas. Las operaciones que se ofrecen están en `src/listas/catalogo.ts`.

## Visualizar: el código de las pilas

`src/stacks/c/` y `src/stacks/h/` son copias del proyecto `Pilas`. Se ejecuta solo la función elegida paso a paso; el resto (`esVacia`, `limpiar` dentro de `destruir`...) va de un solo paso. Las funciones `imprimir` no se cargan. `TAM` vale 1024 en el código y 8 en el dibujo (`TAM_DIBUJO` en `src/stacks/catalog.ts`). `npm test` repite el `main.c` de las pilas.

## Visualizar: el código de las colas

`src/queues/c/` y `src/queues/h/` son copias del proyecto `Colas`, con una función de consulta añadida en cada cola (`frenteColaArray`, `principioBicolaArray`, `finalBicolaArray`...), que está en el TAD de las diapositivas. Como en las pilas, main tiene el puntero `cola` que devuelve `crear...` y `x`; se ejecuta solo la función elegida paso a paso y el resto (las del mismo archivo, las del TAD del nodo y, en la de prioridad con array, las de `ColaEnlazada`) va de un solo paso. Las funciones `mostrar` no se cargan. `TAM_COLA_ARRAY` vale 10, como en el código; `TAM_BICOLA_ARRAY` vale 100 en el código y 10 en el dibujo (`TAM_BICOLA_DIBUJO` en `src/queues/catalog.ts`). `npm test` repite el `main.c` de las colas.

## Visualizar: ordenación y búsqueda (tema 7)

En `#/ver/ordenacion` están los cinco algoritmos del tema (selection, insertion, bubble, merge sort y quicksort) y la búsqueda binaria, animados paso a paso: el array con sus índices y las marcas (`i`, `j`, `min`, `pivote`, `ini`, `med`...), el código del deck al lado con la línea que se ejecuta, una nota por paso, las cuentas de comparaciones y movimientos y, en merge sort y quicksort, la pila de llamadas. Cada uno tiene su página (`#/ver/seleccion`, `#/ver/mezcla`...), con el array de clase (`5 2 8 1 4`), uno aleatorio, casi ordenado, al revés o uno propio. `#/ver/carrera` pone dos algoritmos con los mismos datos (hasta n = 100, en barras) y los hace avanzar por operaciones, no por segundos, con la tabla de los cinco debajo.

Los colores tienen un solo significado en todos: rojo, lo que cambia en ese paso; sombreado, en su sitio definitivo; discontinuo, lo que sigue escrito pero ya no cuenta; llave gris, ordenado entre sí (insertion sort); raya roja, los que ya son ≤ pivote (quicksort).

Todo está en `src/ordenacion/`: `pasos.ts` ejecuta cada algoritmo y guarda una foto por paso (el código es el del deck y de `ordenacion.c`), `Lienzo.tsx` dibuja un paso en casillas o en barras y `OrdenacionVer.tsx` tiene la galería, las páginas y la carrera. `src/pruebas/ordenacion.test.ts` comprueba que todos ordenan, que cada paso señala una línea que existe y que con `[5, 2, 8, 1, 4]` salen las cifras de los dibujos del deck (selection 10 y 4, insertion 8 y 6, bubble 10 y 6). Los ejercicios del tema 7 están pendientes.

## Árboles: temas 8 y 9 juntos

El tema 8 (árboles binarios) y el 9 (árboles binarios de búsqueda) van en una sola sección, `8-9` (`src/ejercicios/tema8.ts`, 37 ejercicios con la etiqueta `Árbol binario` o `ABB`). Usan el proyecto `Arboles`: `src/arboles/c/Nodo.c` es el suyo con un cambio: en el struct va primero `izquierda` y después `derecha` (en el proyecto están al revés); las funciones de acceso son las mismas y `src/arboles/c/Arbol.c` completa lo que faltaba (`buscar`, `insertar`, `eliminar`, `liberarArbol`) y añade `contarNodos`, `contarHojas`, `altura`, `minimo` y `maximo`. Dos cambios respecto al `.h` del proyecto: los recorridos escriben `"%d "` con espacio, e `insertar` y `eliminar` reciben el `Arbol *` y se apoyan en `insertarNodo` y `eliminarNodo`, que devuelven la raíz del subárbol (con `Nodo *raiz` por valor no se puede cambiar la raíz de un árbol vacío; el ejercicio 8-F9 va de eso).

- El intérprete entiende ahora cadenas y `printf`/`puts` con `%d`, `%c` y `%%`: lo escrito queda en `memoria.salida`, se ve debajo del dibujo y se corrige comparando solo los números. Las misteriosas pueden preguntar `responder: ['salida']` («¿Qué escribe?»).
- `src/arboles/DibujoArbol.tsx` dibuja el árbol con las columnas en inorden (un ABB se lee ordenado de izquierda a derecha), las variables que apuntan a nodos como etiquetas encima y las llamadas recursivas en curso arriba, con sus nodos sombreados. Lo usan Visualizar (`#/ver/arbol-binario`, `#/ver/abb`), el Laboratorio (`#/lab/arboles`) y los ejercicios con `ctx.tipoArbol`.
- En los ejercicios los árboles se escriben `8(3(1,6),10(,14))`: `raizForma('raiz', ...)` construye uno con cualquier forma, `raizABB` y `arbolABB` insertan los valores en orden. En las misteriosas se dibuja el árbol de cada caso.
- Hay un tipo de fallo más, «Recursión mal planteada», que se ofrece en los árboles (y en los grafos), junto con «Pasos en mal orden».
- **AVL** (`src/ejercicios/tema9AVL.ts`, 18 ejercicios con la etiqueta `AVL`, y `#/ver/avl`): usa `src/arboles/avl/`, copia del proyecto `AVL` con el mismo cambio en el orden del struct (`valor`, `altura`, `izquierda`, `derecha`) (el nodo guarda su `altura`, el vacío mide -1 y una hoja 0; `rotarDerecha`, `rotarIzquierda` y `reequilibrar` son `static` y están disponibles igual). `dibujar` y `mostrarArbol` no se cargan porque usan `%*s` y `%+d`. Debajo de cada nodo se dibujan su altura guardada y su factor de equilibrio, y el nodo se pone en rojo si llega a ±2. Los árboles AVL de partida se construyen ejecutando el `insertar` del proyecto (`construirAVL`, `arbolAVL`); `raizFormaAVL('raiz', '30(20(10,),)')` da cualquier forma, desequilibrada incluida, con sus alturas bien calculadas. Al corregir, las alturas cuentan: los mensajes escriben los nodos como `50[h=1]`.
- **A papel** (`src/ejercicios/tema8Papel.ts`, tipo `trazaArbol`, vista `src/vistas/tipos/TrazaArbol.tsx`): recorridos de un árbol dibujado (preorden, inorden, postorden y por niveles), reconstruir un árbol con su preorden y su inorden, propiedades (nodos, hojas, niveles, nivel de un nodo, factor de equilibrio, ¿es ABB?, ¿es AVL?) y construir un ABB o un AVL insertando y eliminando: tras cada operación se escribe el árbol en preorden (un ABB queda determinado por él) y, en el AVL, la rotación y el nodo donde se hace. Todo lo simula `src/ejercicios/trazaArbol.ts`, y `src/pruebas/trazaArbol.test.ts` comprueba paso a paso que coincide con `Arbol.c` ejecutado en el intérprete. Al resolverlo se dibuja el árbol de cada paso.

## Grafos: temas 10 y 11 juntos

El tema 10 (grafos) y el 11 (algoritmos con grafos) van en una sola sección, `10-11` (`src/ejercicios/tema10.ts`, 62 ejercicios con la etiqueta `Matriz`, `Listas`, `Recorridos`, `Dijkstra` o `Floyd`). El código es el de los proyectos, tal cual: `grafo_matriz.c` y `grafo_lista.c` del tema 10 (con `bfs`, `dfs` y `dfsDesde`) y `dijkstra.c` y `floyd.c` del tema 11, copiados en `src/grafos/c/`. Muchos ejercicios vienen de las tandas (`grado`, `esSimetrica`, `vecinosComunes`, `gradoEntrada`, `alReves`, `alcanzables`, `aCuantosPasillos`, `salaMasLejana`, `idaYVuelta`, `puntoDeEncuentro`, `matrizDeAlcance`, `cicloNegativo`...) y de los cuadernillos a papel (marcar al sacar, `quitarArista`, `costeCamino`, `dijkstraHasta`, Floyd con k por dentro, los misteriosos de grado impar y de parejas mutuas).

Además, las diez trazas del cuadernillo a papel del tema 11 son ejercicios de **Haz la traza** (tipo `trazaGrafo`, vista `src/vistas/tipos/TrazaGrafo.tsx`): cinco de Dijkstra, donde se rellena una fila por iteración con el vértice visitado y cada celda como `8←D`, y cinco de Floyd, con una matriz por cada k. Algunas piden además cuántas relajaciones empatan, la matriz `pred` final o un camino y su coste. Cada ejercicio lleva sus `nombres` de vértices, las `aristas` y las posiciones del dibujo. La solución la simula `src/ejercicios/trazaGrafo.ts` con los mismos bucles que `dijkstra.c` y `floyd.c`, y `src/pruebas/trazaGrafo.test.ts` comprueba que coincide con las soluciones del cuadernillo.

- Los vértices son números (0 = A) y se dibujan con su letra. `N`, `INF` (9999) y las letras `A`, `B`, `C`... son constantes, como el `enum` de los main. En las listas, `g` es un `ListaAdy *` (en el proyecto main tiene `ListaAdy g;` y pasa `&g`).
- El intérprete entiende ahora arrays de dos dimensiones (`int adj[N][N]`, como parámetro o local, con `{{0}}` o `{{0, 3, 1}, ...}`), con errores de fila y de columna fuera de rango, y el ancho en `printf` (`%2d`). Al corregir lo que escribe printf cuentan los números y, en grafos, las letras de los vértices.
- `src/grafos/catalogo.ts` lee los grafos escritos como texto (`A-B, A-C`, `C-A 2`, `A->B 3`), los construye en memoria como los dejan los main (`matriz`, `matrizDist`, `matrizPred`, `listaAdy`) y tiene los grafos de los decks y los cuadernillos. `src/grafos/DibujoGrafo.tsx` dibuja el grafo con lo que hace el algoritmo (visitados, el vértice `u`, la cola, la pila de llamadas de `dfs`, la arista que se mira y, en Dijkstra, cada `dist` y el árbol de `pred`), junto a la matriz o las listas, los arrays (`visitado`, `dist`, `pred`, `cola`) y las variables de cada llamada.
- Visualizar (`#/ver/grafos`) tiene cuatro páginas: matriz de adyacencia, listas de adyacencia (con los dos recorridos), Dijkstra y Floyd, con los grafos de ejemplo o cualquiera escrito a mano. El Laboratorio (`#/lab/grafos`) tiene el mapa del deck en matriz, en listas y con pesos.
- Hay dos tipos de fallo más, «Valor inicial equivocado» y «Pasos en mal orden», que solo se ofrecen en este tema. `npm test` repite los main de los cuatro archivos y comprueba que dan las salidas de `salidas.txt`.

## Temas ocultos

Los temas que no se ven en la web están en `OCULTOS`, en `src/ejercicios/registro.ts` (ahora ninguno). Los tests los siguen comprobando.

## Pendiente

- Ejercicios de C «de verdad» compilados en el navegador (Clang en WebAssembly), según el plan.
- Limitaciones: todo es frontend, así que las soluciones viajan en el JavaScript; y el progreso se guarda por navegador.
