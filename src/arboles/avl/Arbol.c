//
// Created by Jose Ignacio Trasobares Ibor on 20/11/2026.
//

#include "Arbol.h"

#include <stdio.h>
#include <stdlib.h>


struct Arbol {
    Nodo* raiz;
};

// Las funciones static trabajan sobre nodos y son recursivas.
// Las publicas reciben el Arbol y llaman a estas con la raiz.

Arbol* crearArbol() {
    Arbol *arbol = malloc(sizeof(Arbol));
    if (arbol == NULL) {
        return NULL;
    }
    arbol->raiz = NULL;         // arbol vacio
    return arbol;
}

int esVacio(Arbol* arbol) {
    return arbol == NULL || arbol->raiz == NULL;
}

// ------------------------------------------------- NUEVO en el AVL: equilibrio

static void actualizarAltura(Nodo* n) {
    int hi = obtenerAltura(obtenerIzquierda(n));
    int hd = obtenerAltura(obtenerDerecha(n));
    establecerAltura(n, 1 + (hi > hd ? hi : hd));
}

static int factorEquilibrio(Nodo* n) {
    return obtenerAltura(obtenerIzquierda(n)) - obtenerAltura(obtenerDerecha(n));
}

static Nodo* rotarDerecha(Nodo* a) {
    Nodo* b = obtenerIzquierda(a);
    establecerIzquierda(a, obtenerDerecha(b));  // 1: el subarbol de en medio, a su hueco
    establecerDerecha(b, a);                    // 2: a cuelga de b
    actualizarAltura(a);                        // primero a, que ahora es el hijo
    actualizarAltura(b);                        // despues b
    return b;                                   // nueva raiz del subarbol
}

static Nodo* rotarIzquierda(Nodo* a) {
    Nodo* b = obtenerDerecha(a);
    establecerDerecha(a, obtenerIzquierda(b));
    establecerIzquierda(b, a);
    actualizarAltura(a);
    actualizarAltura(b);
    return b;
}

// se llama al volver de la recursion, en cada nodo del camino
static Nodo* reequilibrar(Nodo* n) {
    if (n == NULL) return NULL;
    actualizarAltura(n);
    int fe = factorEquilibrio(n);
    if (fe > 1) {                                           // pesa la izquierda
        if (factorEquilibrio(obtenerIzquierda(n)) < 0) {    // izq-der: doble
            establecerIzquierda(n, rotarIzquierda(obtenerIzquierda(n)));
        }
        return rotarDerecha(n);                             // izq-izq: simple
    }
    if (fe < -1) {                                          // pesa la derecha
        if (factorEquilibrio(obtenerDerecha(n)) > 0) {      // der-izq: doble
            establecerDerecha(n, rotarDerecha(obtenerDerecha(n)));
        }
        return rotarIzquierda(n);                           // der-der: simple
    }
    return n;                                               // ya estaba bien
}

// ---------------------------------------------------------------- insertar

static Nodo* insertarNodo(Nodo* raiz, int valor, int* insertado) {
    if (raiz == NULL) {                         // el hueco: aqui va
        Nodo* nuevo = crearNodo(valor);
        *insertado = (nuevo != NULL);
        return nuevo;
    }
    if (valor < obtenerValor(raiz)) {           // lo menor, a la izquierda
        establecerIzquierda(raiz, insertarNodo(obtenerIzquierda(raiz), valor, insertado));
    }
    else if (valor > obtenerValor(raiz)) {      // lo mayor, a la derecha
        establecerDerecha(raiz, insertarNodo(obtenerDerecha(raiz), valor, insertado));
    }
    return reequilibrar(raiz);                  // lo unico distinto del ABB
}

int insertar(Arbol* arbol, int valor) {
    if (arbol == NULL) return 0;
    int insertado = 0;
    arbol->raiz = insertarNodo(arbol->raiz, valor, &insertado);   // la raiz puede cambiar
    return insertado;
}

// ------------------------------------------------------------------ buscar

static Nodo* buscarNodo(Nodo* raiz, int valor) {
    if (raiz == NULL) return NULL;              // se acabo el camino
    if (valor == obtenerValor(raiz)) return raiz;
    if (valor < obtenerValor(raiz)) {
        return buscarNodo(obtenerIzquierda(raiz), valor);
    }
    return buscarNodo(obtenerDerecha(raiz), valor);
}

int buscar(Arbol* arbol, int valor) {
    if (arbol == NULL) return 0;
    return buscarNodo(arbol->raiz, valor) != NULL;
}

// --------------------------------------------------------- minimo / maximo

static Nodo* minimoNodo(Nodo* raiz) {
    if (raiz == NULL) return NULL;
    Nodo* n = raiz;
    while (obtenerIzquierda(n) != NULL) {       // siempre a la izquierda
        n = obtenerIzquierda(n);
    }
    return n;
}

static Nodo* maximoNodo(Nodo* raiz) {
    if (raiz == NULL) return NULL;
    Nodo* n = raiz;
    while (obtenerDerecha(n) != NULL) {         // siempre a la derecha
        n = obtenerDerecha(n);
    }
    return n;
}

int minimo(Arbol* arbol, int* valor) {
    if (esVacio(arbol)) return 0;
    *valor = obtenerValor(minimoNodo(arbol->raiz));
    return 1;
}

int maximo(Arbol* arbol, int* valor) {
    if (esVacio(arbol)) return 0;
    *valor = obtenerValor(maximoNodo(arbol->raiz));
    return 1;
}

// ---------------------------------------------------------------- eliminar

static Nodo* eliminarNodo(Nodo* raiz, int valor, int* eliminado) {
    if (raiz == NULL) return NULL;              // no estaba
    if (valor < obtenerValor(raiz)) {
        establecerIzquierda(raiz, eliminarNodo(obtenerIzquierda(raiz), valor, eliminado));
    }
    else if (valor > obtenerValor(raiz)) {
        establecerDerecha(raiz, eliminarNodo(obtenerDerecha(raiz), valor, eliminado));
    }
    else {
        // casos 1 y 2: hoja o un solo hijo, el hijo ocupa su sitio
        if (obtenerIzquierda(raiz) == NULL) {
            Nodo *hijo = obtenerDerecha(raiz);
            liberarNodo(raiz);
            *eliminado = 1;
            return hijo;                        // NULL si era hoja
        }
        if (obtenerDerecha(raiz) == NULL) {
            Nodo *hijo = obtenerIzquierda(raiz);
            liberarNodo(raiz);
            *eliminado = 1;
            return hijo;
        }
        // caso 3: dos hijos, se copia el sucesor y se borra el sucesor
        Nodo* sucesor = minimoNodo(obtenerDerecha(raiz));
        establecerValor(raiz, obtenerValor(sucesor));
        establecerDerecha(raiz, eliminarNodo(obtenerDerecha(raiz), obtenerValor(sucesor), eliminado));
    }
    return reequilibrar(raiz);                  // en CADA nivel, como al insertar
}

int eliminar(Arbol* arbol, int valor) {
    if (arbol == NULL) return 0;
    int eliminado = 0;
    arbol->raiz = eliminarNodo(arbol->raiz, valor, &eliminado);   // la raiz puede cambiar
    return eliminado;
}

// ------------------------------------------------------------------ altura

// La altura ya no se recorre: se lee del nodo

int altura(Arbol* arbol) {
    if (arbol == NULL) return -1;
    return obtenerAltura(arbol->raiz);          // en el AVL ya esta guardada
}

// comprueba todo el arbol: devuelve su altura real o -2 si algo falla
static int comprobar(Nodo* raiz, int min, int max, int hayMin, int hayMax) {
    if (raiz == NULL) return -1;
    int v = obtenerValor(raiz);
    if ((hayMin && v <= min) || (hayMax && v >= max)) return -2;    // fuera de orden
    int hi = comprobar(obtenerIzquierda(raiz), min, v, hayMin, 1);
    int hd = comprobar(obtenerDerecha(raiz), v, max, 1, hayMax);
    if (hi == -2 || hd == -2) return -2;
    int h = 1 + (hi > hd ? hi : hd);
    if (h != obtenerAltura(raiz)) return -2;                        // altura mal guardada
    if (hi - hd > 1 || hi - hd < -1) return -2;                     // desequilibrado
    return h;
}

int esAVL(Arbol* arbol) {
    if (arbol == NULL) return 0;
    return comprobar(arbol->raiz, 0, 0, 0, 0) != -2;
}

// --------------------------------------------------------------- recorridos

static void preOrdenNodo(Nodo* raiz) {
    if (raiz == NULL) return;
    printf("%d ", obtenerValor(raiz));          // N
    preOrdenNodo(obtenerIzquierda(raiz));       // I
    preOrdenNodo(obtenerDerecha(raiz));         // D
}

static void inOrdenNodo(Nodo* raiz) {
    if (raiz == NULL) return;
    inOrdenNodo(obtenerIzquierda(raiz));        // I
    printf("%d ", obtenerValor(raiz));          // N: sale ordenado
    inOrdenNodo(obtenerDerecha(raiz));          // D
}

static void postOrdenNodo(Nodo* raiz) {
    if (raiz == NULL) return;
    postOrdenNodo(obtenerIzquierda(raiz));      // I
    postOrdenNodo(obtenerDerecha(raiz));        // D
    printf("%d ", obtenerValor(raiz));          // N
}

void preOrden(Arbol* arbol) {
    if (arbol == NULL) return;
    preOrdenNodo(arbol->raiz);
    printf("\n");
}

void inOrden(Arbol* arbol) {
    if (arbol == NULL) return;
    inOrdenNodo(arbol->raiz);
    printf("\n");
}

void postOrden(Arbol* arbol) {
    if (arbol == NULL) return;
    postOrdenNodo(arbol->raiz);
    printf("\n");
}

// ------------------------------------------------------------------ dibujo

static void dibujar(Nodo* raiz, int nivel) {
    if (raiz == NULL) return;
    dibujar(obtenerDerecha(raiz), nivel + 1);   // lo de la derecha, arriba
    int fe = factorEquilibrio(raiz);
    if (fe == 0) printf("%*s%d  (h=%d, fe=0)\n", 6 * nivel, "", obtenerValor(raiz), obtenerAltura(raiz));
    else         printf("%*s%d  (h=%d, fe=%+d)\n", 6 * nivel, "", obtenerValor(raiz), obtenerAltura(raiz), fe);
    dibujar(obtenerIzquierda(raiz), nivel + 1);
}

void mostrarArbol(Arbol* arbol) {
    if (esVacio(arbol)) {
        printf("(arbol vacio)\n");
        return;
    }
    dibujar(arbol->raiz, 0);
}

// ---------------------------------------------------------------- liberar

static void liberarNodos(Nodo* raiz) {
    if (raiz == NULL) return;
    liberarNodos(obtenerIzquierda(raiz));       // primero los hijos
    liberarNodos(obtenerDerecha(raiz));
    liberarNodo(raiz);                          // y despues el nodo
}

int liberarArbol(Arbol* arbol) {
    if (arbol == NULL) return 0;
    liberarNodos(arbol->raiz);
    free(arbol);
    return 1;
}
