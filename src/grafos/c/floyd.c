/* EDA - Tema 11: Floyd-Warshall. Ver floyd.h. */
#include <stdio.h>
#include "floyd.h"

/* --- D23 ----------------------------------------------------------------- */
void floyd(int dist[N][N], int pred[N][N]) {
    for (int k = 0; k < N; k++)            /* intermedio permitido */
        for (int i = 0; i < N; i++)
            for (int j = 0; j < N; j++)
                if (dist[i][k] < INF && dist[k][j] < INF &&
                    dist[i][k] + dist[k][j] < dist[i][j]) {
                    dist[i][j] = dist[i][k] + dist[k][j];
                    pred[i][j] = pred[k][j];
                }
}

/* ------------------------------------------------------------------------- */
void mostrar(int dist[N][N]) {
    printf("     ");
    for (int j = 0; j < N; j++) printf("  %c", 'A' + j);
    printf("\n");
    for (int i = 0; i < N; i++) {
        printf("  %c  ", 'A' + i);
        for (int j = 0; j < N; j++) {
            if (dist[i][j] >= INF) printf("  -");
            else                   printf(" %2d", dist[i][j]);
        }
        printf("\n");
    }
}
