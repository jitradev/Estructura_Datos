import { ReactNode, useMemo, useState } from 'react';
import { INF, srcDijkstra, srcFloyd } from '../../grafos/catalogo';
import { GrafoFijo } from '../../grafos/DibujoGrafo';
import { leerCamino, leerCelda, leerDist, leerVertice, simularTrazaGrafo, verCelda, verDist } from '../../ejercicios/trazaGrafo';
import { EjTrazaGrafo } from '../../ejercicios/tipos';
import { leerNumeros } from '../../ejercicios/traza';
import { useBorrador } from '../../progreso';
import { Rico } from '../comun';

type Paso = 'tabla' | 'pred' | 'empates' | 'camino';
type Avance = Partial<Record<Paso, boolean>>;

/** Declared outside so that the inputs inside do not remount (and lose focus) on every key. */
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

/** The code of class without its comments of slides and the printing function. */
const codigoDe = (src: string) =>
  src
    .split(/\/\* -{5,}/)[0]
    .replace(/^\/\*.*\*\/\n/gm, '')
    .replace(/#include.*\n/g, '')
    .trim() || src;

/** A read-only matrix of Floyd: the cells that changed with this k in red, row and column k shaded. */
function MatrizFloyd({ titulo, m, antes, k, nombres, verValor = verDist }: { titulo: string; m: number[][]; antes?: number[][]; k?: number; nombres: string; verValor?: (x: number, i: number, j: number) => string }) {
  return (
    <figure className="matriz-floyd">
      <figcaption>{titulo}</figcaption>
      <table>
        <thead>
          <tr>
            <th />
            {[...nombres].map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {m.map((fila, i) => (
            <tr key={i}>
              <th>{nombres[i]}</th>
              {fila.map((x, j) => (
                <td key={j} className={`${antes && antes[i][j] !== x ? 'cambia' : ''} ${k !== undefined && (i === k || j === k) ? 'fija' : ''}`}>
                  {verValor(x, i, j)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

export function TrazaGrafo({ ej, onResuelto }: { ej: EjTrazaGrafo; onResuelto: () => void }) {
  const [av, setAv] = useBorrador<Avance>(ej.id, 'avance', () => ({}));
  const sim = useMemo(() => simularTrazaGrafo(ej), [ej]);
  const { g } = sim;
  const nombres = ej.nombres;
  const n = g.n;
  const dij = ej.alg === 'dijkstra';
  const orden: Paso[] = ['tabla', ...(ej.pred ? ['pred' as const] : []), ...(ej.empates ? ['empates' as const] : []), ...(ej.camino ? ['camino' as const] : [])];
  const actual = orden.find((k) => !av[k]);
  const paso = actual ? orden.indexOf(actual) + 1 : orden.length + 1;
  const num = (k: Paso) => orden.indexOf(k) + 1;

  const [txt, setTxt] = useState<Record<string, string>>({});
  const [bien, setBien] = useState<Record<string, boolean>>({});
  const [fallos, setFallos] = useState(0);
  const [aviso, setAviso] = useState<string | null>(null);
  const val = (k: string) => txt[k] ?? '';
  const poner = (k: string, v: string) => setTxt((t) => ({ ...t, [k]: v }));

  /** Copies the row (Dijkstra) or matrix (Floyd) above into number f, to change only what moves. */
  const copiarAnterior = (f: number) =>
    setTxt((t) => {
      const nuevo = { ...t };
      for (let i = 0; i < n; i++)
        if (dij) nuevo[`c${f}_${i}`] = f === 0 ? verDist(sim.dijkstra!.inicio[i]) : (t[`c${f - 1}_${i}`] ?? '');
        else
          for (let j = 0; j < n; j++)
            if (i !== j) nuevo[`m${f}_${i}_${j}`] = f === 0 ? verDist(sim.floyd!.partida[i][j]) : (t[`m${f - 1}_${i}_${j}`] ?? '');
      return nuevo;
    });

  const avanzar = () => {
    if (!actual) return;
    setFallos(0);
    setAviso(null);
    setBien({});
    const nuevo = { ...av, [actual]: true };
    setAv(nuevo);
    if (orden.every((k) => nuevo[k])) onResuelto();
  };

  const comprobar = () => {
    const r: Record<string, boolean> = {};
    if (actual === 'tabla' && sim.dijkstra)
      sim.dijkstra.filas.forEach((f, i) => {
        r[`v${i}`] = leerVertice(val(`v${i}`), nombres) === f.visita;
        f.dist.forEach((d, j) => {
          const c = leerCelda(val(`c${i}_${j}`), nombres);
          r[`c${i}_${j}`] = !!c && c.d === d && (d >= INF || c.p === f.pred[j]);
        });
      });
    if (actual === 'tabla' && sim.floyd)
      sim.floyd.pasos.forEach((m, k) => m.forEach((fila, i) => fila.forEach((x, j) => i !== j && (r[`m${k}_${i}_${j}`] = leerDist(val(`m${k}_${i}_${j}`)) === x))));
    if (actual === 'pred' && sim.floyd)
      sim.floyd.pred.forEach((fila, i) => fila.forEach((p, j) => i !== j && (r[`p${i}_${j}`] = leerVertice(val(`p${i}_${j}`), nombres) === p)));
    if (actual === 'empates') {
      const xs = leerNumeros(val('empates'));
      r.empates = xs.length === 1 && xs[0] === sim.dijkstra!.empates;
    }
    if (actual === 'camino' && sim.camino) {
      r.camino = leerCamino(val('camino'), nombres).join() === sim.camino.vertices.join();
      const xs = leerNumeros(val('coste'));
      r.coste = xs.length === 1 && xs[0] === sim.camino.coste;
    }
    setBien(r);
    if (Object.values(r).every(Boolean)) return avanzar();
    setFallos(fallos + 1);
    const malas = Object.values(r).filter((x) => !x).length;
    const cuantas = malas === 1 ? 'Hay una casilla mal' : `Hay ${malas} casillas mal`;
    if (actual === 'tabla' && sim.dijkstra) {
      const fila = sim.dijkstra.filas.findIndex((_, i) => !r[`v${i}`] || Array.from({ length: n }, (_, j) => r[`c${i}_${j}`]).some((x) => !x));
      return setAviso(`${cuantas} (en rojo). La primera fila mal es la ${fila + 1}: arregla esa antes que las de debajo, que salen de ella. Cada celda es la distancia y su predecesor, como «8←D»; ∞ si aún no se llega.`);
    }
    if (actual === 'tabla' && sim.floyd) {
      const k = sim.floyd.pasos.findIndex((_, k) => Object.entries(r).some(([c, ok]) => !ok && c.startsWith(`m${k}_`)));
      return setAviso(`${cuantas} (en rojo). La primera matriz mal es la de k = ${nombres[k]}: arregla esa antes que las siguientes, que salen de ella. Escribe ∞ donde aún no se llega.`);
    }
    if (actual === 'pred') return setAviso(`${cuantas} (en rojo). pred[i][j] es el vértice anterior a j en el camino de i a j: empieza siendo i si hay arco, y cuando cambia dist[i][j] pasa a ser pred[k][j].`);
    if (actual === 'empates') return setAviso('No es ese número. Cuenta las veces que dist[u] + peso sale igual (no menor) que la distancia que ya tenía un vecino sin visitar.');
    setAviso(`${cuantas} (en rojo). Lee pred hacia atrás desde el destino hasta el origen y escribe el camino al derecho.`);
  };

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    comprobar();
  };
  const entrada = (k: string, etiqueta: string, clase = '') => (
    <input
      type="text"
      className={`${marca(bien[k])} ${clase}`}
      value={val(k)}
      onChange={(e) => poner(k, e.target.value)}
      aria-label={etiqueta}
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

  const etiquetaFila = (u: number, d: number) => `${nombres[u]} (${verDist(d)})`;
  const tablaDijkstra = sim.dijkstra && (
    <table className="tabla-traza tabla-dijkstra">
      <thead>
        <tr>
          <th>Se visita</th>
          {[...nombres].map((c) => (
            <th key={c}>{c}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr>
          <td className="mono">inicio</td>
          {sim.dijkstra.inicio.map((d, j) => (
            <td key={j} className="mono">
              {verDist(d)}
            </td>
          ))}
        </tr>
        {sim.dijkstra.filas.map((f, i) => {
          const antes = i === 0 ? { dist: sim.dijkstra!.inicio, pred: f.pred.map(() => -1) } : sim.dijkstra!.filas[i - 1];
          return (
            <tr key={i}>
              <td className="mono">{etiquetaFila(f.visita, f.dist[f.visita])}</td>
              {f.dist.map((d, j) => (
                <td key={j} className={`mono ${antes.dist[j] !== d || antes.pred[j] !== f.pred[j] ? 'cambia' : ''}`}>
                  {verCelda(d, f.pred[j], nombres)}
                </td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );

  const matricesFloyd = sim.floyd && (
    <div className="matrices-floyd">
      <MatrizFloyd titulo="partida" m={sim.floyd.partida} nombres={nombres} />
      {sim.floyd.pasos.map((m, k) => (
        <MatrizFloyd key={k} titulo={`k = ${nombres[k]}`} m={m} antes={k === 0 ? sim.floyd!.partida : sim.floyd!.pasos[k - 1]} k={k} nombres={nombres} />
      ))}
    </div>
  );

  const camino = sim.camino;
  return (
    <div className="espec traza">
      <section className="panel">
        <div className="grafo-traza">
          <GrafoFijo g={g} nombres={nombres} />
          {!dij && <MatrizFloyd titulo="partida" m={sim.floyd!.partida} nombres={nombres} />}
        </div>
        <details className="chuleta">
          <summary>El código de {dij ? 'Dijkstra' : 'Floyd'}</summary>
          <pre className="codigo-traza">{codigoDe(dij ? srcDijkstra : srcFloyd)}</pre>
        </details>
        <ol className="pasos-fallo">
          <Estado n={1} paso={paso}>
            <strong>{dij ? `Rellena la tabla de Dijkstra desde ${ej.origen ?? nombres[0]}` : 'Escribe la matriz después de cada k'}</strong>
            {actual === 'tabla' && (
              <form onSubmit={enviar}>
                <p className="nota">
                  {dij
                    ? 'Una fila por iteración: qué vértice se visita y, en cada celda, la distancia y su predecesor («8←D», también vale «8 D»). Si un valor no cambia, se repite. Si dos no visitados empatan, se elige el primero por orden alfabético.'
                    : 'Una matriz por cada k. La fila y la columna k no cambian; escribe ∞ (o «-») donde aún no se llega.'}
                </p>
                {dij ? (
                  <div className="tabla-ancha">
                    <table className="tabla-traza editable tabla-dijkstra">
                      <thead>
                        <tr>
                          <th>Se visita</th>
                          {[...nombres].map((c) => (
                            <th key={c}>{c}</th>
                          ))}
                          <th />
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td className="mono">inicio</td>
                          {sim.dijkstra!.inicio.map((d, j) => (
                            <td key={j} className="mono">
                              {verDist(d)}
                            </td>
                          ))}
                          <td />
                        </tr>
                        {sim.dijkstra!.filas.map((_, i) => (
                          <tr key={i}>
                            <td>{entrada(`v${i}`, `Vértice que se visita en la iteración ${i + 1}`, 'corta')}</td>
                            {[...nombres].map((c, j) => (
                              <td key={j}>{entrada(`c${i}_${j}`, `Iteración ${i + 1}, ${c}`, 'celda-dij')}</td>
                            ))}
                            <td>
                              <button type="button" className="btn-texto" onClick={() => copiarAnterior(i)}>
                                Copiar la de arriba
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="matrices-floyd">
                    {sim.floyd!.pasos.map((_, k) => (
                      <figure key={k} className="matriz-floyd editable">
                        <figcaption>
                          k = {nombres[k]}{' '}
                          <button type="button" className="btn-texto" onClick={() => copiarAnterior(k)}>
                            Copiar la anterior
                          </button>
                        </figcaption>
                        <table>
                          <thead>
                            <tr>
                              <th />
                              {[...nombres].map((c) => (
                                <th key={c}>{c}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {[...nombres].map((fi, i) => (
                              <tr key={i}>
                                <th>{fi}</th>
                                {[...nombres].map((co, j) => (
                                  <td key={j} className={i === k || j === k ? 'fija' : ''}>
                                    {i === j ? '0' : entrada(`m${k}_${i}_${j}`, `k = ${nombres[k]}, de ${fi} a ${co}`, 'celda-floyd')}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </figure>
                    ))}
                  </div>
                )}
                {botones}
              </form>
            )}
            {paso > 1 && (dij ? <div className="tabla-ancha">{tablaDijkstra}</div> : matricesFloyd)}
          </Estado>

          {ej.pred && sim.floyd && (
            <Estado n={num('pred')} paso={paso}>
              <strong>Rellena la matriz pred final</strong>
              {actual === 'pred' && (
                <form onSubmit={enviar}>
                  <p className="nota">pred[i][j] es el vértice anterior a j en el camino de i a j. En la diagonal no hay nada.</p>
                  <figure className="matriz-floyd editable">
                    <table>
                      <thead>
                        <tr>
                          <th />
                          {[...nombres].map((c) => (
                            <th key={c}>{c}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {[...nombres].map((fi, i) => (
                          <tr key={i}>
                            <th>{fi}</th>
                            {[...nombres].map((co, j) => (
                              <td key={j}>{i === j ? '—' : entrada(`p${i}_${j}`, `pred de ${fi} a ${co}`, 'celda-floyd')}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </figure>
                  {botones}
                </form>
              )}
              {paso > num('pred') && <MatrizFloyd titulo="pred final" m={sim.floyd.pred} nombres={nombres} verValor={(p, i, j) => (i === j || p < 0 ? '—' : nombres[p])} />}
            </Estado>
          )}

          {ej.empates && sim.dijkstra && (
            <Estado n={num('empates')} paso={paso}>
              <strong>¿Cuántas relajaciones empatan?</strong>
              {actual === 'empates' && (
                <form onSubmit={enviar}>
                  <p className="fila-espec">
                    <span>Veces que dist[u] + peso sale igual a lo que ya tenía el vecino</span>
                    {entrada('empates', 'Empates', 'corta')}
                  </p>
                  {botones}
                </form>
              )}
              {paso > num('empates') && (
                <p>
                  <b>{sim.dijkstra.empates}</b> empates: en ninguno cambia el predecesor, porque solo se cambia si sale estrictamente menor.
                </p>
              )}
            </Estado>
          )}

          {camino && (
            <Estado n={num('camino')} paso={paso}>
              <strong>
                El camino de {nombres[camino.de]} a {nombres[camino.a]} y su coste
              </strong>
              {actual === 'camino' && (
                <form onSubmit={enviar}>
                  <div className="tabla-espec">
                    <p className="fila-espec">
                      <span>Camino (como «A-C-B»)</span>
                      {entrada('camino', 'Camino')}
                    </p>
                    <p className="fila-espec">
                      <span>Coste</span>
                      {entrada('coste', 'Coste', 'corta')}
                    </p>
                  </div>
                  {botones}
                </form>
              )}
              {paso > num('camino') && (
                <p>
                  <code>{camino.vertices.map((v) => nombres[v]).join('-')}</code>, coste <b>{camino.coste}</b>.
                </p>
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
          <a className="btn secundario" href={`#/ver/${ej.alg}`}>
            Verlo animado en Visualizar →
          </a>
        </section>
      )}
    </div>
  );
}
