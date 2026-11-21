/* EDA - Tema 10: grafo con listas de adyacencia. Ver grafo_lista.h. */
#include <stdio.h>
#include <stdlib.h>
#include "grafo_lista.h"

void inicializar(ListaAdy *g) {
    for (int i = 0; i < N; i++)
        g->cabeza[i] = NULL;
}

/* --- D18 ----------------------------------------------------------------- */
void anadirArista(ListaAdy *g, int u, int v, int peso) {
    Nodo *nuevo = malloc(sizeof(Nodo));
    if (nuevo == NULL) return;          /* en la diapositiva se omite */
    nuevo->vertice = v;
    nuevo->peso    = peso;
    nuevo->sig     = g->cabeza[u];      /* 1: engancha la lista vieja */
    g->cabeza[u]   = nuevo;             /* 2: la cabeza es el nuevo */
}

void liberar(ListaAdy *g) {
    for (int i = 0; i < N; i++) {
        Nodo *p = g->cabeza[i];
        while (p != NULL) {             /* la lista del tema 2: guardar el sig antes del free */
            Nodo *sig = p->sig;
            free(p);
            p = sig;
        }
        g->cabeza[i] = NULL;
    }
}

void procesar(int u) {
    printf("%c ", 'A' + u);
}

/* --- D23 ----------------------------------------------------------------- */
void bfs(ListaAdy *g, int inicio) {
    int visitado[N] = {0};
    int cola[N], ini = 0, fin = 0;

    visitado[inicio] = 1;
    cola[fin++] = inicio;
    while (ini < fin) {
        int u = cola[ini++];
        procesar(u);
        for (Nodo *p = g->cabeza[u]; p; p = p->sig) {
            if (!visitado[p->vertice]) {
                visitado[p->vertice] = 1;   /* al ENCOLAR */
                cola[fin++] = p->vertice;
            }
        }
    }
}

/* --- D25 ----------------------------------------------------------------- */
void dfs(ListaAdy *g, int u, int visitado[N]) {
    visitado[u] = 1;      /* al ENTRAR, antes de los vecinos */
    procesar(u);

    for (Nodo *p = g->cabeza[u]; p; p = p->sig) {
        if (!visitado[p->vertice])
            dfs(g, p->vertice, visitado);
    }
}

void dfsDesde(ListaAdy *g, int inicio) {
    int visitado[N] = {0};
    dfs(g, inicio, visitado);
}

/* ------------------------------------------------------------------------- */
void mostrar(ListaAdy *g) {
    for (int i = 0; i < N; i++) {
        printf("  cabeza[%c] ->", 'A' + i);
        for (Nodo *p = g->cabeza[i]; p; p = p->sig) printf(" %c ->", 'A' + p->vertice);
        printf(" NULL\n");
    }
}
