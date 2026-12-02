//
// Created by Jose Ignacio Trasobares Ibor on 20/11/2026.
//

#include "Nodo.h"

#include <stdlib.h>


struct Nodo {
    int valor;
    int altura;                 // NUEVO en el AVL: se guarda en el nodo
    Nodo* derecha;
    Nodo* izquierda;
};

Nodo *crearNodo(int valor) {
    Nodo* nuevo = malloc(sizeof(Nodo));
    if (nuevo == NULL) {
        return NULL;
    }
    nuevo->valor = valor;
    nuevo->altura = 0;          // una hoja mide 0
    nuevo->derecha = NULL;      // nace como hoja
    nuevo->izquierda = NULL;
    return nuevo;
}

int establecerValor(Nodo* nodo, int valor) {
    if (nodo == NULL) {
        return 0;
    }
    nodo->valor = valor;
    return 1;
}

int establecerIzquierda(Nodo* padre, Nodo* hijo) {
    if (padre == NULL) {
        return 0;
    }
    padre->izquierda = hijo;    // hijo puede ser NULL (se queda sin hijo)
    return 1;
}

int establecerDerecha(Nodo* padre, Nodo* hijo) {
    if (padre == NULL) {
        return 0;
    }
    padre->derecha = hijo;
    return 1;
}

int obtenerValor(Nodo* nodo) {
    if (nodo == NULL) {
        return -1;
    }
    return nodo->valor;
}

Nodo* obtenerIzquierda(Nodo* nodo) {
    if (nodo == NULL) {
        return NULL;
    }
    return nodo->izquierda;
}

Nodo* obtenerDerecha(Nodo* nodo) {
    if (nodo == NULL) {
        return NULL;
    }
    return nodo->derecha;
}

int establecerAltura(Nodo* nodo, int altura) {
    if (nodo == NULL) {
        return 0;
    }
    nodo->altura = altura;
    return 1;
}

int obtenerAltura(Nodo* nodo) {
    if (nodo == NULL) {
        return -1;              // el vacio mide -1
    }
    return nodo->altura;
}

int liberarNodo(Nodo* nodo) {
    if (nodo == NULL) {
        return 0;
    }
    free(nodo);                 // solo el nodo, no sus hijos
    return 1;
}
