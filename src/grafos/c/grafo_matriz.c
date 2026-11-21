/* EDA - Tema 10: grafo con matriz de adyacencia. Ver grafo_matriz.h. */
#include <stdio.h>
#include "grafo_matriz.h"

/* --- D14 ----------------------------------------------------------------- */
void inicializar(int adj[N][N]) {
    for (int i = 0; i < N; i++)
        for (int j = 0; j < N; j++)
            adj[i][j] = 0;   /* todas las celdas, existan o no */
}

void anadirArista(int adj[N][N], int u, int v) {
    adj[u][v] = 1;
    adj[v][u] = 1;      /* omite esta linea si es dirigido */
}

int existeArista(int adj[N][N], int u, int v) {
    return adj[u][v] != 0;   /* una celda: O(1) siempre */
}

/* ------------------------------------------------------------------------- */
void mostrar(int adj[N][N]) {
    printf("    ");
    for (int j = 0; j < N; j++) printf(" %c", 'A' + j);
    printf("\n");
    for (int i = 0; i < N; i++) {
        printf("  %c ", 'A' + i);
        for (int j = 0; j < N; j++) printf(" %d", adj[i][j]);
        printf("\n");
    }
}
