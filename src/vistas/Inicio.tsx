import { useState } from 'react';
import { TEMAS } from '../ejercicios/registro';
import { Ejercicio } from '../ejercicios/tipos';
import { borrarProgreso, useResueltos } from '../progreso';
import { EtiquetaEstructura, nombreTipo } from './EjercicioPagina';
import { DIBUJOS_TEMAS } from './DibujosTemas';
import { Miga } from './Miga';

/** How many exercises of each kind a topic has, for the chips of its card. */
function cuentas(es: Ejercicio[]): [string, number][] {
  const n = (f: (e: Ejercicio) => boolean) => es.filter(f).length;
  return (
    [
      ['de traza', n((e) => e.tipo === 'traza' || e.tipo === 'trazaGrafo' || e.tipo === 'trazaArbol')],
      ['de programar', n((e) => e.tipo === 'programar')],
      ['de fallos', n((e) => e.tipo === 'fallo')],
      ['misteriosas', n((e) => e.tipo === 'misterio')],
      ['de coste', n((e) => e.tipo === 'coste')],
      ['de especificar', n((e) => e.tipo === 'especificacion')],
      ['de rellenar la tabla', n((e) => e.tipo === 'dispersion')],
    ] as [string, number][]
  ).filter(([, k]) => k > 0);
}

export function Inicio() {
  const resueltos = useResueltos();
  return (
    <main className="contenido">
      <Miga pasos={[['Inicio', '#/']]} />
      <h1>Ejercicios</h1>
      <p className="entradilla">
        Elige un tema. Escribe las sentencias, pulsa «Ejecutar» y mira cómo cambia la memoria línea a línea; si algo falla (un NULL, un nodo ya liberado, una fuga), la
        animación se para justo ahí. Tu progreso se guarda en este navegador.
      </p>
      <section className="temas">
        {TEMAS.map((t) => {
          const h = t.ejercicios.filter((e) => resueltos.has(e.id)).length;
          const n = t.ejercicios.length;
          return (
            <a key={t.id} className={`tarjeta-tema ${h === n ? 'completo' : ''}`} href={`#/tema/${t.id}`}>
              <span className="lamina">{DIBUJOS_TEMAS[t.id]}</span>
              <span className="cab-tema">
                <span className={`num-grande ${t.id.length > 3 ? 'largo' : ''}`} aria-hidden>
                  {t.id}
                </span>
                <span>
                  <span className="num-tema">Tema {t.id}</span>
                  <strong>{t.titulo}</strong>
                </span>
              </span>
              <span className="resumen">{t.resumen}</span>
              <span className="chips-tema">
                {cuentas(t.ejercicios).map(([nombre, k]) => (
                  <span key={nombre} className="chip-tema">
                    <b>{k}</b> {nombre}
                  </span>
                ))}
              </span>
              <span className="pie-tema">
                <span className="progreso">
                  <span className="barra-prog">
                    <span style={{ width: `${(100 * h) / n}%` }} />
                  </span>
                  {h} / {n}
                </span>
                <span className="cta-tema">{h === n ? '✓ Completado' : h ? 'Continuar →' : 'Empezar →'}</span>
              </span>
            </a>
          );
        })}
      </section>
      <p className="nota pie">
        <button
          className="btn-texto"
          onClick={() => {
            let ok = false;
            try {
              ok = window.confirm('¿Borrar todo el progreso y los borradores guardados en este navegador?');
            } catch {
              ok = false;
            }
            if (ok) borrarProgreso();
          }}
        >
          Borrar mi progreso
        </button>
      </p>
    </main>
  );
}

const GRUPOS = ['Haz la traza', 'Programar a mano', 'Escribe la función', 'Encuentra el fallo', 'Función misteriosa'];

/** Section of the topic page: its block if it has one, or the exercise type. */
const grupo = (e: Ejercicio) => e.bloque ?? nombreTipo(e);

export function TemaPagina({ id }: { id: string }) {
  const resueltos = useResueltos();
  const [filtro, setFiltro] = useState<string | null>(null);
  const [filtroEstructura, setFiltroEstructura] = useState<string | null>(null);
  const [pendientes, setPendientes] = useState(false);
  const tema = TEMAS.find((t) => t.id === id);
  if (!tema) return <p className="contenido">No existe ese tema.</p>;
  const grupos = [...GRUPOS, ...new Set(tema.ejercicios.map(grupo))].filter((g, i, gs) => gs.indexOf(g) === i && tema.ejercicios.some((e) => grupo(e) === g));
  const hechos = tema.ejercicios.filter((e) => resueltos.has(e.id)).length;
  const total = tema.ejercicios.length;
  const siguiente = tema.ejercicios.find((e) => !resueltos.has(e.id));
  const estructuras = [...new Set([...(tema.ordenEstructuras ?? []), ...tema.ejercicios.flatMap((e) => e.estructura ?? [])])].filter((l) => tema.ejercicios.some((e) => e.estructura === l));
  const deLaEstructura = tema.ejercicios.filter((e) => filtroEstructura === null || e.estructura === filtroEstructura);
  const delGrupo = tema.ejercicios.filter((e) => filtro === null || grupo(e) === filtro);
  return (
    <main className="contenido">
      <Miga pasos={[['Ejercicios', '#/temas']]} />
      <header className="cab-pagina-tema">
        <span className={`num-grande ${tema.id.length > 3 ? 'largo' : ''}`} aria-hidden>
          {tema.id}
        </span>
        <div>
          <span className="num-tema">Tema {tema.id}</span>
          <h1>{tema.titulo}</h1>
          <p className="entradilla">{tema.resumen}</p>
        </div>
      </header>

      <section className="panel resumen-tema">
        <div className="progreso grande">
          <span className="barra-prog">
            <span style={{ width: `${(100 * hechos) / total}%` }} />
          </span>
          <span>
            <b>{hechos}</b> de {total} hechos
          </span>
        </div>
        {siguiente ? (
          <a className="btn" href={`#/ej/${siguiente.id}`}>
            {hechos ? 'Seguir' : 'Empezar'} con {siguiente.id} →
          </a>
        ) : (
          <span className="tema-completo">✓ Tema completado</span>
        )}
      </section>

      <div className="filtros-tema">
        <nav className="filtro-tipos" aria-label="Tipo de ejercicio">
          <button className={filtro === null ? 'on' : ''} aria-pressed={filtro === null} onClick={() => setFiltro(null)}>
            Todos
            <span className="cuenta-filtro">{deLaEstructura.length}</span>
          </button>
          {grupos.map((g) => (
            <button key={g} className={filtro === g ? 'on' : ''} aria-pressed={filtro === g} onClick={() => setFiltro(g)}>
              {g}
              <span className="cuenta-filtro">{deLaEstructura.filter((e) => grupo(e) === g).length}</span>
            </button>
          ))}
        </nav>
        {estructuras.length > 0 && (
          <nav className="filtro-tipos" aria-label="Estructura">
            <button className={filtroEstructura === null ? 'on' : ''} aria-pressed={filtroEstructura === null} onClick={() => setFiltroEstructura(null)}>
              Todas
              <span className="cuenta-filtro">{delGrupo.length}</span>
            </button>
            {estructuras.map((l) => (
              <button key={l} className={filtroEstructura === l ? 'on' : ''} aria-pressed={filtroEstructura === l} onClick={() => setFiltroEstructura(l)}>
                {l}
                <span className="cuenta-filtro">{delGrupo.filter((e) => e.estructura === l).length}</span>
              </button>
            ))}
          </nav>
        )}
        <label className="solo-pendientes">
          <input type="checkbox" checked={pendientes} onChange={(e) => setPendientes(e.target.checked)} /> Solo los pendientes
        </label>
      </div>

      {grupos
        .filter((g) => filtro === null || filtro === g)
        .map((g) => {
          const todos = deLaEstructura.filter((e) => grupo(e) === g);
          const es = todos.filter((e) => !pendientes || !resueltos.has(e.id));
          const h = todos.filter((e) => resueltos.has(e.id)).length;
          return (
            <section key={g} className="grupo-ej">
              <h2>
                <span>{g}</span>
                <span className="cuenta-grupo">
                  {h} / {todos.length}
                </span>
              </h2>
              {es.length ? (
                <ol className="lista-ej">
                  {es.map((e) => (
                    <li key={e.id}>
                      <a href={`#/ej/${e.id}`} className={resueltos.has(e.id) ? 'resuelto' : ''}>
                        <span className="check" aria-label={resueltos.has(e.id) ? 'resuelto' : 'pendiente'}>
                          {resueltos.has(e.id) ? '✓' : ''}
                        </span>
                        <span className="num-ej">{e.id}</span>
                        <span className="tit">
                          {e.titulo} <EtiquetaEstructura estructura={e.estructura} />
                        </span>
                      </a>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="nota">Todos hechos.</p>
              )}
            </section>
          );
        })}
    </main>
  );
}
