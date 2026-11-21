/* EDA - Tema 10: el grafo con MATRIZ DE ADYACENCIA, el del deck (D14).
 *
 * Tamano fijo, decidido al compilar: N vertices, numerados de 0 a N-1
 * (0 = A, 1 = B, ...). adj[u][v] vale 1 si hay arista entre u y v, y 0 si no.
 * En un grafo no dirigido la matriz es simetrica: anadirArista pone las dos
 * celdas. Si el grafo fuera dirigido, se quita la segunda.
 *
 * Esta implementacion y la de listas (grafo_lista.h) declaran funciones con el
 * mismo nombre: son dos ejecutables distintos, no se enlazan juntas.
 */
#ifndef GRAFO_MATRIZ_H
#define GRAFO_MATRIZ_H

#define N 6

void inicializar(int adj[N][N]);                  /* todas las celdas a 0 */
void anadirArista(int adj[N][N], int u, int v);   /* O(1) */
int  existeArista(int adj[N][N], int u, int v);   /* O(1): una celda */
void mostrar(int adj[N][N]);                      /* la matriz, con letras */

#endif
