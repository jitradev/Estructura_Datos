//
// Created by Jose Ignacio Trasobares Ibor on 20/11/2026.
//

#ifndef AVL_NODO_H
#define AVL_NODO_H

// Nodo opaco: desde fuera solo se toca con estas funciones
typedef struct Nodo Nodo;

Nodo *crearNodo(int);
int establecerValor(Nodo*, int);
int obtenerValor(Nodo*);
int establecerIzquierda(Nodo*, Nodo*);
int establecerDerecha(Nodo*, Nodo*);
Nodo* obtenerIzquierda(Nodo*);
Nodo* obtenerDerecha(Nodo*);
int establecerAltura(Nodo*, int);   // NUEVO en el AVL
int obtenerAltura(Nodo*);           // NULL mide -1
int liberarNodo(Nodo*);


#endif //AVL_NODO_H
