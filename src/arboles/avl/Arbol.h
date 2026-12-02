//
// Created by Jose Ignacio Trasobares Ibor on 20/11/2026.
//

#ifndef AVL_ARBOL_H
#define AVL_ARBOL_H

#include "Nodo.h"

// Arbol AVL: un ABB que se reequilibra solo al insertar y al eliminar
typedef struct Arbol Arbol;

Arbol *crearArbol();
int esVacio(Arbol* arbol);

int insertar(Arbol* arbol, int valor);      // 1 si entra, 0 si ya estaba
int buscar(Arbol* arbol, int valor);        // 1 si esta, 0 si no
int eliminar(Arbol* arbol, int valor);      // 1 si se borra, 0 si no estaba

int minimo(Arbol* arbol, int* valor);       // 0 si el arbol esta vacio
int maximo(Arbol* arbol, int* valor);
int altura(Arbol* arbol);                   // vacio -1, una hoja 0
int esAVL(Arbol* arbol);                    // comprueba orden, alturas y |fe| <= 1

void preOrden(Arbol* arbol);
void inOrden(Arbol* arbol);
void postOrden(Arbol* arbol);
void mostrarArbol(Arbol* arbol);            // dibujo tumbado con h y fe

int liberarArbol(Arbol* arbol);


#endif //AVL_ARBOL_H
