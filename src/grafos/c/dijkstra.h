/* EDA - Tema 11: Dijkstra sobre MATRIZ DE ADYACENCIA con pesos, el del deck
 * (D15).
 *
 * g[u][v] es el peso de la arista entre u y v, y 0 significa que no hay
 * arista (por eso este codigo no admite aristas de peso 0). Al terminar,
 * dist[v] es el coste minimo desde org y pred[v] el vertice anterior en ese
 * camino (-1 para el origen y para los que no se alcanzan).
 *
 * Tiene su propio N y no se enlaza con floyd.c: son dos ejecutables.
 */
#ifndef DIJKSTRA_H
#define DIJKSTRA_H

#define N 6
#define INF 9999        /* mayor que cualquier camino real */

void dijkstra(int g[N][N], int org, int dist[N], int pred[N]);

#endif
