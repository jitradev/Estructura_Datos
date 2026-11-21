// Visualizar for the graphs (topics 10 and 11): the adjacency matrix and the adjacency lists of
// topic 10 (with both traversals) and Dijkstra and Floyd of topic 11, step by step, running the
// project files untouched. The graph can be one of the examples or any typed one.

import { useEffect, useMemo, useState } from 'react';
import { verValor } from '../interprete/ejecutar';
import { ctxGrafo, ejecutarOpGrafo, Grafo, GRAFOS_VER, buscarGrafoVer, leerGrafo, letra, memoriaInicialGrafo, ParamsGrafo, structsListaTexto, textoGrafo, TipoGrafo } from '../grafos/catalogo';
import { DibujoGrafo } from '../grafos/DibujoGrafo';
import { Rico } from './comun';
import { SelectorTipo } from './SelectorTipo';
import { Bloque, ElegirOperacion } from './BloqueVer';
import { EditorCodigo } from './EditorCodigo';
import { estadosLineas, Leyenda } from './piezas';
import { Reproductor, useReproductor } from './Reproductor';

const MAX_V = 8;

export const COMPARA_GRAFOS: { pregunta: string; r: Record<string, string> }[] = [
  { pregunta: 'Qué guarda', r: { 'grafo-matriz': 'una celda por pareja de vértices', 'grafo-lista': 'un nodo por arco', dijkstra: 'dist y pred desde un origen', floyd: 'dist y pred de todos los pares' } },
  { pregunta: 'Memoria', r: { 'grafo-matriz': 'N²', 'grafo-lista': 'N + A', dijkstra: 'la matriz y dos arrays de N', floyd: 'dos matrices N × N' } },
  { pregunta: '¿Hay arista u-v?', r: { 'grafo-matriz': 'O(1): una celda', 'grafo-lista': 'O(grado de u): recorrer su lista', dijkstra: '—', floyd: '—' } },
  { pregunta: 'Vecinos de u', r: { 'grafo-matriz': 'O(N): toda la fila', 'grafo-lista': 'O(grado de u)', dijkstra: '—', floyd: '—' } },
  { pregunta: 'Coste', r: { 'grafo-matriz': 'recorrer el grafo: O(N²)', 'grafo-lista': 'recorrer el grafo: O(V + A)', dijkstra: 'O(V²) con la matriz', floyd: 'O(V³)' } },
];

/** Typed vertices beyond the limit are left out. */
function grafoEscrito(texto: string, base: Grafo, dirigidoBase: boolean): Grafo {
  const g = leerGrafo(texto);
  const n = Math.min(MAX_V, Math.max(g.n, 2));
  const aristas = g.aristas.filter(([u, v]) => u < n && v < n);
  const dirigido = g.dirigido || (dirigidoBase && !aristas.length);
  return { n, aristas, dirigido, pos: base.n === n ? base.pos : undefined };
}

export function GrafoPageRoute({ id }: { id: string }) {
  const t = buscarGrafoVer(id);
  if (!t) return <p className="contenido">No existe esa página.</p>;
  return <GrafoPage key={t.id} tipo={t} />;
}

function ElegirVertice({ etiqueta, valor, n, onChange }: { etiqueta: string; valor: number; n: number; onChange: (v: number) => void }) {
  return (
    <label>
      {etiqueta}
      <select value={Math.min(valor, n - 1)} onChange={(e) => onChange(Number(e.target.value))}>
        {Array.from({ length: n }, (_, i) => (
          <option key={i} value={i}>
            {letra(i)}
          </option>
        ))}
      </select>
    </label>
  );
}

function GrafoPage({ tipo }: { tipo: TipoGrafo }) {
  const [opIdx, setOpIdx] = useState(0);
  const [ejIdx, setEjIdx] = useState(0);
  const ejemplo = tipo.ejemplos[ejIdx].grafo;
  const [texto, setTexto] = useState(() => textoGrafo(ejemplo, tipo.pesos));
  const [params, setParams] = useState<ParamsGrafo>(tipo.params);
  const op = tipo.operaciones[opIdx];
  const g = useMemo(() => grafoEscrito(texto, ejemplo, ejemplo.dirigido), [texto, ejemplo]);
  const p = useMemo(() => ({ ...params, u: Math.min(params.u, g.n - 1), v: Math.min(params.v, g.n - 1), inicio: Math.min(params.inicio, g.n - 1) }), [params, g.n]);
  const res = useMemo(() => ejecutarOpGrafo(tipo, op, g, p), [tipo, op, g, p]);
  const rep = useReproductor(res.pasos);
  useEffect(() => {
    rep.setIdx(0);
    rep.setEnMarcha(false);
  }, [res]); // eslint-disable-line react-hooks/exhaustive-deps

  const final = rep.idx >= res.pasos.length - 1;
  const primero = tipo.ejemplos[0].grafo;
  const memEjemplo = useMemo(() => memoriaInicialGrafo(tipo, primero), [tipo, primero]);
  const cambiar = (k: keyof ParamsGrafo, v: number) => setParams((x) => ({ ...x, [k]: v }));
  const desdeMain = op.codigoMain ? null : res.llamada;

  return (
    <main className="contenido ancho">
      <SelectorTipo grupo="grafos" actual={tipo.id} opciones={GRAFOS_VER} />
      <h1>{tipo.nombre}</h1>

      <Bloque id="como" num={1} titulo="Cómo es">
        <section className="ver-intro bloque-estructura">
          <div>
            <ul className="puntos">
              {tipo.resumen.map((r) => (
                <li key={r}>
                  <Rico texto={r} />
                </li>
              ))}
            </ul>
            {tipo.fam === 'lista' && (
              <details className="chuleta" open>
                <summary>Los structs</summary>
                <EditorCodigo valor={structsListaTexto()} soloLectura minLineas={1} etiquetaAria="Structs de las listas de adyacencia" />
              </details>
            )}
            <p className="nota">
              <Rico
                texto={`El código es el de \`${tipo.archivo}\`, tal cual. Los vértices son números (0 = A, 1 = B...) y en el dibujo se escriben con su letra; \`N\`, \`INF\` (9999) y las letras \`A\`, \`B\`, \`C\`... son constantes, como el \`enum\` de los main.`}
              />
            </p>
          </div>
          <div className="lienzo-memoria">
            <DibujoGrafo mem={memEjemplo} ctx={ctxGrafo(tipo.fam, primero)} compacto titulo={`Ejemplo: ${tipo.ejemplos[0].nombre}`} />
          </div>
        </section>
      </Bloque>

      <Bloque
        id="operaciones"
        num={2}
        titulo="Operaciones paso a paso"
        operaciones
        subtitulo={
          <>
            Elige una operación y el grafo: se ejecuta su código línea a línea. En el dibujo, los vértices visitados van sombreados, el que se está tratando (<code>u</code>) en rojo, los que esperan en la cola con borde discontinuo y la arista que se mira en naranja. Con las flechas ← → del teclado también se avanza.
          </>
        }
      >
        <section className="panel form-op">
          <ElegirOperacion operaciones={tipo.operaciones} actual={opIdx} onChange={setOpIdx} />
          <label>
            Grafo de partida
            <select
              value={ejIdx}
              onChange={(e) => {
                const i = Number(e.target.value);
                setEjIdx(i);
                setTexto(textoGrafo(tipo.ejemplos[i].grafo, tipo.pesos));
              }}
            >
              {tipo.ejemplos.map((e, i) => (
                <option key={e.nombre} value={i}>
                  {e.nombre}
                </option>
              ))}
            </select>
          </label>
          <label className="ancho-total">
            Aristas
            <input value={texto} onChange={(e) => setTexto(e.target.value)} aria-describedby="ayuda-grafo" />
            <span id="ayuda-grafo" className="ayuda">
              Separadas por comas: <code>A-B</code> es una arista, <code>A-&gt;B</code> un arco (dirigido){tipo.pesos ? ' y el número de detrás, su peso: C-A 2' : ''}. Hasta {MAX_V} vértices (A a {letra(MAX_V - 1)}).
            </span>
          </label>
          {op.args.includes('inicio') && <ElegirVertice etiqueta={tipo.id === 'dijkstra' ? 'Origen' : 'Desde'} valor={p.inicio} n={g.n} onChange={(v) => cambiar('inicio', v)} />}
          {op.args.includes('u') && <ElegirVertice etiqueta={op.conDijkstra ? 'Destino' : 'u'} valor={p.u} n={g.n} onChange={(v) => cambiar('u', v)} />}
          {op.args.includes('v') && <ElegirVertice etiqueta="v" valor={p.v} n={g.n} onChange={(v) => cambiar('v', v)} />}
          {op.args.includes('peso') && (
            <label>
              Peso
              <input type="number" value={params.peso} onChange={(e) => cambiar('peso', Number(e.target.value) || 0)} />
            </label>
          )}
          <p className="llamada-op">
            {desdeMain ? (
              <>
                Desde main: <code>{desdeMain};</code>
              </>
            ) : (
              <>Un trozo del main del proyecto. </>
            )}
            <span className="nota"> {op.descripcion}</span>
            {tipo.fam === 'lista' && <span className="nota"> En el proyecto main tiene <code>ListaAdy g;</code> y pasa <code>&amp;g</code>; aquí <code>g</code> ya es ese puntero.</span>}
          </p>
        </section>

        <div className="ej-rejilla ver-rejilla">
          <section className="panel panel-codigo">
            <div className="panel-cab">
              <h2>Código</h2>
              <span className="nota">{op.codigoMain ? 'del main' : `de ${tipo.archivo}`}</span>
            </div>
            <EditorCodigo valor={res.codigo} soloLectura estados={estadosLineas(res.pasos, rep.idx)} etiquetaAria="Código de la operación" />
            <p className="nota">Las demás funciones del archivo se ejecutan de un solo paso.</p>
          </section>
          <section className="panel panel-memoria">
            <div className="panel-cab">
              <h2>Memoria</h2>
            </div>
            <Reproductor teclas controlesArriba pasos={res.pasos} rep={rep} ctx={res.ctx} memInicial={res.inicial} />
            {res.error && (
              <div className="caja-error" role="alert">
                <strong>{res.error.linea > 0 ? `Línea ${res.error.linea}: ` : ''}</strong>
                {res.error.mensaje}
              </div>
            )}
            {!res.error && final && (
              <div className="caja-bien">
                {res.devuelve && res.devuelve.k !== 'nulo' && (
                  <>
                    Devuelve <strong>{verValor(res.devuelve)}</strong>.{' '}
                  </>
                )}
                {res.memFinal.salida && (
                  <>
                    Escribe <strong className="mono">{res.memFinal.salida.trim()}</strong>.
                  </>
                )}
                {!res.devuelve && !res.memFinal.salida && <>Hecho.</>}
                {res.fugas.length > 0 && <> Quedan {res.fugas.length} nodos sin liberar.</>}
              </div>
            )}
          </section>
        </div>
        <Leyenda />
      </Bloque>
    </main>
  );
}

/** Cards and comparison table for the Visualizar landing page. */
export function GrafoGallery() {
  return (
    <>
      <section className="galeria-listas">
        {GRAFOS_VER.map((t) => (
          <a key={t.id} className="tarjeta-lista" href={`#/ver/${t.id}`}>
            <span className="fila-tema">
              <strong>{t.nombre}</strong>
              <span className="cuenta">{t.familia} · Ver operaciones →</span>
            </span>
            <span className="resumen">
              <Rico texto={t.resumen[0]} />
            </span>
            <span className="lienzo-memoria mini-lienzo">
              <DibujoGrafo mem={memoriaInicialGrafo(t, t.ejemplos[0].grafo)} ctx={ctxGrafo(t.fam, t.ejemplos[0].grafo)} compacto />
            </span>
          </a>
        ))}
      </section>
      <section className="panel compara">
        <h3>Los cuatro, cara a cara</h3>
        <div className="tabla-scroll">
          <table>
            <thead>
              <tr>
                <th />
                {GRAFOS_VER.map((t) => (
                  <th key={t.id}>
                    <a href={`#/ver/${t.id}`}>{t.corto}</a>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARA_GRAFOS.map((f) => (
                <tr key={f.pregunta}>
                  <th scope="row">{f.pregunta}</th>
                  {GRAFOS_VER.map((t) => (
                    <td key={t.id}>{f.r[t.id]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
