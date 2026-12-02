// Topics 8 and 9 on paper: traversals, rebuilding a tree, properties, and building an ABB or an
// AVL by hand. Trees are typed as their preorder (an ABB is fully given by it) and each answer is
// checked against the simulation of src/ejercicios/trazaArbol.ts. Once solved, every tree is drawn.

import { ReactNode, useMemo, useState } from 'react';
import { DibujoArbol } from '../../arboles/DibujoArbol';
import { nodosForma, STRUCTS_ARBOL, STRUCTS_AVL } from '../../arboles/catalogo';
import { memoriaVacia, Memoria } from '../../memoria/modelo';
import {
  esSiNo,
  forma,
  inorden,
  leerNumeros,
  mismos,
  Nodo,
  NOMBRE_RECORRIDO,
  NOMBRE_ROTACION,
  preorden,
  RECORRIDO,
  responder,
  Rotacion,
  simularArbol,
  textoPregunta,
} from '../../ejercicios/trazaArbol';
import { EjTrazaArbol } from '../../ejercicios/tipos';
import { useBorrador } from '../../progreso';
import { Rico } from '../comun';

interface Avance {
  traza?: boolean;
  preguntas?: boolean;
}

function Estado({ n, paso, children }: { n: number; paso: number; children: ReactNode }) {
  return (
    <li className={`paso-fallo ${paso > n ? 'hecho' : paso === n ? 'actual' : 'pendiente'}`}>
      <span className="circulo" aria-hidden>
        {paso > n ? '✓' : n}
      </span>
      <div>{children}</div>
    </li>
  );
}

const marca = (ok: boolean | undefined) => (ok === undefined ? '' : ok ? 'bien' : 'mal');

/** A tree of the simulation as memory, to draw it like everywhere else. */
function memoriaDe(n: Nodo | null, avl: boolean): Memoria {
  const m = memoriaVacia();
  const valor = n ? nodosForma(m, forma(n), avl ? STRUCTS_AVL : STRUCTS_ARBOL) : { k: 'nulo' as const };
  m.marcos[0].vars.push({ nombre: 'raiz', tipo: { base: 'Nodo', ptr: 1 }, valor });
  return m;
}

function Arbol({ n, avl, titulo }: { n: Nodo | null; avl: boolean; titulo: string }) {
  const mem = useMemo(() => memoriaDe(n, avl), [n, avl]);
  return (
    <div className="arbol-papel">
      <DibujoArbol mem={mem} compacto titulo={titulo} />
    </div>
  );
}

const ROTACIONES: (Rotacion | 'ninguna')[] = ['ninguna', 'II', 'DD', 'ID', 'DI'];

export function TrazaArbol({ ej, onResuelto }: { ej: EjTrazaArbol; onResuelto: () => void }) {
  const [av, setAv] = useBorrador<Avance>(ej.id, 'avance', () => ({}));
  const sim = useMemo(() => simularArbol(ej), [ej]);
  const avl = ej.modo === 'avl';
  const construye = ej.modo === 'abb' || avl;
  const orden: (keyof Avance)[] = [...(ej.modo !== 'propiedades' ? ['traza' as const] : []), ...(ej.preguntas?.length ? ['preguntas' as const] : [])];
  const actual = orden.find((k) => !av[k]);
  const paso = actual ? orden.indexOf(actual) + 1 : orden.length + 1;
  const recorridos = ej.modo === 'reconstruir' ? (['post', 'niveles'] as const) : (ej.recorridos ?? ['pre', 'in', 'post']);

  const [txt, setTxt] = useState<Record<string, string>>({});
  const [bien, setBien] = useState<Record<string, boolean>>({});
  const [fallos, setFallos] = useState(0);
  const [aviso, setAviso] = useState<string | null>(null);
  const val = (k: string) => txt[k] ?? '';
  const poner = (k: string, v: string) => setTxt((t) => ({ ...t, [k]: v }));

  const avanzar = () => {
    if (!actual) return;
    setFallos(0);
    setAviso(null);
    setBien({});
    const nuevo = { ...av, [actual]: true };
    setAv(nuevo);
    if (orden.every((k) => nuevo[k])) onResuelto();
  };

  const comprobar = (e: React.FormEvent) => {
    e.preventDefault();
    const r: Record<string, boolean> = {};
    if (actual === 'traza') {
      if (construye)
        sim.pasos.forEach((p, i) => {
          r[`p${i}`] = mismos(leerNumeros(val(`p${i}`)), preorden(p.arbol));
          if (avl) {
            const rot = val(`r${i}`) || 'ninguna';
            r[`r${i}`] = rot === (p.rotacion?.tipo ?? 'ninguna');
            if (p.rotacion) r[`n${i}`] = mismos(leerNumeros(val(`n${i}`)), [p.rotacion.nodo]);
          }
        });
      else for (const k of recorridos) r[k] = mismos(leerNumeros(val(k)), RECORRIDO[k](sim.inicial));
    }
    if (actual === 'preguntas')
      ej.preguntas!.forEach((p, i) => {
        const esperado = responder(sim.final, p);
        r[`q${i}`] = esSiNo(p) ? val(`q${i}`) === String(esperado) : mismos(leerNumeros(val(`q${i}`)), [esperado]);
      });
    setBien(r);
    if (Object.values(r).every(Boolean)) return avanzar();
    setFallos(fallos + 1);
    const malas = Object.values(r).filter((x) => !x).length;
    const cuantas = malas === 1 ? 'Hay una respuesta mal' : `Hay ${malas} respuestas mal`;
    if (construye && actual === 'traza') {
      const fila = sim.pasos.findIndex((_, i) => !r[`p${i}`] || r[`r${i}`] === false || r[`n${i}`] === false);
      return setAviso(`${cuantas} (en rojo). La primera mal es la de «${sim.pasos[fila].etiqueta}»: cada árbol sale del anterior, así que arregla esa antes.`);
    }
    setAviso(`${cuantas} (en rojo).`);
  };

  const entrada = (k: string, etiqueta: string, clase = '', ph = '') => (
    <input
      type="text"
      className={`${marca(bien[k])} ${clase}`}
      value={val(k)}
      onChange={(e) => poner(k, e.target.value)}
      aria-label={etiqueta}
      placeholder={ph}
      autoComplete="off"
      spellCheck={false}
    />
  );
  const botones = (
    <div className="fila-respuesta">
      <button className="btn" type="submit">
        Comprobar
      </button>
      {fallos >= 2 && (
        <button type="button" className="btn-texto" onClick={avanzar}>
          Ver las respuestas
        </button>
      )}
    </div>
  );

  const preguntas = (
    <div className="tabla-espec">
      {ej.preguntas?.map((p, i) => (
        <label key={i} className="fila-espec">
          <span>{textoPregunta(p)}</span>
          {esSiNo(p) ? (
            <select className={marca(bien[`q${i}`])} value={val(`q${i}`)} onChange={(e) => poner(`q${i}`, e.target.value)} aria-label={textoPregunta(p)}>
              <option value="">—</option>
              <option value="1">Sí</option>
              <option value="0">No</option>
            </select>
          ) : (
            entrada(`q${i}`, textoPregunta(p), 'corta')
          )}
        </label>
      ))}
    </div>
  );

  return (
    <div className="espec traza">
      <section className="panel">
        {ej.modo === 'reconstruir' ? (
          <div className="ficha-traza">
            <p className="mono">Preorden: {preorden(sim.inicial).join(' ')}</p>
            <p className="mono">Inorden: {inorden(sim.inicial).join(' ')}</p>
          </div>
        ) : construye ? (
          <div className="ficha-traza">
            <span className="nota">
              {sim.inicial ? `Árbol de partida${ej.inicial?.length ? `: se insertaron ${ej.inicial.join(', ')}` : ''}` : 'Se empieza con el árbol vacío.'}
            </span>
            {sim.inicial && <Arbol n={sim.inicial} avl={avl} titulo="Árbol de partida" />}
          </div>
        ) : (
          <Arbol n={sim.inicial} avl={false} titulo="El árbol del ejercicio" />
        )}

        <ol className="pasos-fallo">
          {ej.modo !== 'propiedades' && (
            <Estado n={1} paso={paso}>
              <strong>
                {construye ? 'Escribe el árbol en preorden tras cada operación' : ej.modo === 'reconstruir' ? 'Reconstruye el árbol y escribe sus otros recorridos' : 'Escribe los recorridos'}
              </strong>
              {actual === 'traza' && (
                <form onSubmit={comprobar}>
                  {construye ? (
                    <>
                      <p className="nota">
                        {avl
                          ? 'Inserta o elimina como en un ABB, recalcula los factores de equilibrio de abajo arriba y, si alguno llega a ±2, rota en el nodo más bajo desequilibrado. El preorden basta para saber la forma del árbol.'
                          : 'Inserta como hoja en su sitio; al eliminar un nodo con dos hijos, su valor lo ocupa el sucesor (el menor de su derecha). El preorden basta para saber la forma del árbol.'}
                      </p>
                      <table className="tabla-traza editable tabla-arbol">
                        <thead>
                          <tr>
                            <th>Operación</th>
                            <th>Preorden después</th>
                            {avl && <th>Rotación</th>}
                            {avl && <th>En el nodo</th>}
                          </tr>
                        </thead>
                        <tbody>
                          {sim.pasos.map((p, i) => (
                            <tr key={i}>
                              <td className="mono">{p.etiqueta}</td>
                              <td>{entrada(`p${i}`, `Preorden tras ${p.etiqueta}`, 'larga', 'p. ej. 8 3 1 6 10')}</td>
                              {avl && (
                                <td>
                                  <select className={marca(bien[`r${i}`])} value={val(`r${i}`) || 'ninguna'} onChange={(e) => poner(`r${i}`, e.target.value)} aria-label={`Rotación tras ${p.etiqueta}`}>
                                    {ROTACIONES.map((r) => (
                                      <option key={r} value={r}>
                                        {NOMBRE_ROTACION[r]}
                                      </option>
                                    ))}
                                  </select>
                                </td>
                              )}
                              {avl && <td>{(val(`r${i}`) || 'ninguna') !== 'ninguna' ? entrada(`n${i}`, `Nodo desequilibrado tras ${p.etiqueta}`, 'corta') : <span className="nota">—</span>}</td>}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </>
                  ) : (
                    <div className="tabla-espec">
                      {recorridos.map((k) => (
                        <label key={k} className="fila-espec">
                          <span>{NOMBRE_RECORRIDO[k]}</span>
                          {entrada(k, NOMBRE_RECORRIDO[k], 'larga', 'los valores en orden')}
                        </label>
                      ))}
                    </div>
                  )}
                  {botones}
                </form>
              )}
              {paso > 1 &&
                (construye ? (
                  <div className="pasos-arbol">
                    {sim.pasos.map((p, i) => (
                      <figure key={i}>
                        <figcaption>
                          <code>{p.etiqueta}</code>
                          {p.rotacion && (
                            <span className="nota">
                              {' '}
                              · {NOMBRE_ROTACION[p.rotacion.tipo].toLowerCase()} en el {p.rotacion.nodo}
                            </span>
                          )}
                          <span className="mono"> {preorden(p.arbol).join(' ') || '(vacío)'}</span>
                        </figcaption>
                        <Arbol n={p.arbol} avl={avl} titulo={`Tras ${p.etiqueta}`} />
                      </figure>
                    ))}
                  </div>
                ) : (
                  <>
                    <ul className="resumen-preguntas">
                      {recorridos.map((k) => (
                        <li key={k}>
                          {NOMBRE_RECORRIDO[k]}: <b className="mono">{RECORRIDO[k](sim.inicial).join(' ')}</b>
                        </li>
                      ))}
                    </ul>
                    {ej.modo === 'reconstruir' && <Arbol n={sim.inicial} avl={false} titulo="El árbol reconstruido" />}
                  </>
                ))}
            </Estado>
          )}

          {!!ej.preguntas?.length && (
            <Estado n={orden.indexOf('preguntas') + 1} paso={paso}>
              <strong>{construye ? 'Responde sobre el árbol final' : 'Responde sobre el árbol'}</strong>
              {actual === 'preguntas' && (
                <form onSubmit={comprobar}>
                  {preguntas}
                  {botones}
                </form>
              )}
              {!actual && (
                <ul className="resumen-preguntas">
                  {ej.preguntas.map((p, i) => {
                    const r = responder(sim.final, p);
                    return (
                      <li key={i}>
                        {textoPregunta(p)} <b>{esSiNo(p) ? (r ? 'Sí' : 'No') : r}</b>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Estado>
          )}
        </ol>
        {aviso && actual && <p className="aviso-corto">{aviso}</p>}
      </section>

      {!actual && (
        <section className="panel">
          <p className="explicacion">
            <Rico texto={ej.explicacion} />
          </p>
          {construye && (
            <a className="btn secundario" href={`#/ver/${avl ? 'avl' : 'abb'}`}>
              Verlo paso a paso en Visualizar →
            </a>
          )}
        </section>
      )}
    </div>
  );
}
