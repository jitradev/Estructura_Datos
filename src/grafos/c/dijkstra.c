/* EDA - Tema 11: Dijkstra. Ver dijkstra.h. */
#include <stdio.h>
#include "dijkstra.h"

/* --- D15 (dibujada en la D14) -------------------------------------------- */
void dijkstra(int g[N][N], int org, int dist[N], int pred[N]) {
    int vis[N] = {0};
    for (int i = 0; i < N; i++) { dist[i] = INF; pred[i] = -1; }
    dist[org] = 0;
    for (int c = 0; c < N; c++) {
        int u = -1;                       /* el minimo no visitado */
        for (int i = 0; i < N; i++)
            if (!vis[i] && (u < 0 || dist[i] < dist[u])) u = i;
        vis[u] = 1;
        for (int v = 0; v < N; v++)       /* relajar sus vecinos */
            if (g[u][v] && !vis[v] && dist[u] + g[u][v] < dist[v]) {
                dist[v] = dist[u] + g[u][v];
                pred[v] = u;
            }
    }
}
