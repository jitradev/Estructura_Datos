/* EDA - Tema 10: el grafo con LISTAS DE ADYACENCIA y los dos recorridos, los
 * del deck.
 *
 * Un array de cabeceras, una por vertice, y en cada una la lista de sus
 * vecinos: el nodo de la lista simple del tema 2 con un campo mas, el vecino
 * (y el peso, si el grafo tiene pesos). anadirArista inserta por la cabeza
 * (D18), en O(1) y con un malloc por arista. Es dirigida: para un grafo no
 * dirigido se llama dos veces, una en cada sentido.
 *
 * Insertar por la cabeza da la vuelta al orden (D17): para que los vecinos
 * queden en orden alfabetico, como en las trazas de las D22 y D24, el main
 * anade las aristas de la ultima a la primera.
 *
 * bfs (D23) y dfs/dfsDesde (D25) llaman a procesar(u) en cada vertice; aqui
 * procesar escribe su letra.
 */
#ifndef GRAFO_LISTA_H
#define GRAFO_LISTA_H

#define N 6

typedef struct Nodo {
    int vertice;            /* el vecino */
    int peso;               /* si el grafo tiene pesos */
    struct Nodo *sig;
} Nodo;

typedef struct { Nodo *cabeza[N]; } ListaAdy;   /* una lista por vertice */

void inicializar(ListaAdy *g);                          /* todas las listas vacias */
void anadirArista(ListaAdy *g, int u, int v, int peso); /* u -> v, por la cabeza */
void liberar(ListaAdy *g);                              /* un free por arista */

void procesar(int u);                                   /* escribe la letra de u */
void bfs(ListaAdy *g, int inicio);                      /* en anchura, con una cola */
void dfs(ListaAdy *g, int u, int visitado[N]);          /* en profundidad, recursivo */
void dfsDesde(ListaAdy *g, int inicio);                 /* crea visitado[] y arranca */

void mostrar(ListaAdy *g);                              /* las listas, una por linea */

#endif
