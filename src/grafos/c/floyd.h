/* EDA - Tema 11: Floyd-Warshall, el del deck (D23, con el ejemplo de las D20
 * a D22).
 *
 * dist[i][j] empieza con el peso de i->j, 0 en la diagonal e INF si no hay
 * arco; pred[i][j] empieza en i si hay arco directo y -1 si no. Al terminar,
 * dist[i][j] es el coste minimo de i a j y pred[i][j] el vertice anterior a j
 * en ese camino.
 *
 * Tiene su propio N (el ejemplo del deck es de 3 vertices) y no se enlaza con
 * dijkstra.c: son dos ejecutables.
 */
#ifndef FLOYD_H
#define FLOYD_H

#define N 3
#define INF 9999

void floyd(int dist[N][N], int pred[N][N]);
void mostrar(int dist[N][N]);                   /* la matriz, con letras */

#endif
