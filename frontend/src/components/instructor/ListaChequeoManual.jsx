import { useState } from 'react';
import {
  crearListaManual,
  editarListaManual,
  evaluarItemLista,
  getAvanceLista,
  getListaChequeo,
} from '../../api';

export default function ListaChequeoManual({ lista, onGuardar, ejecutar, cargando }) {
  const [filas, setFilas] = useState(() =>
    lista.items.map((item) => ({ ...item, clave: item.item_id })),
  );
  const [avance, setAvance] = useState(null);
  const [grupoId, setGrupoId] = useState('');
  const [itemId, setItemId] = useState('');
  const [resultado, setResultado] = useState('APROBADO');
  const [comentario, setComentario] = useState('');
  const grupo = avance?.grupos.find((g) => g.grupo_id === Number(grupoId));

  function cambiar(clave, campo, valor) {
    setFilas((actuales) =>
      actuales.map((fila) => (fila.clave === clave ? { ...fila, [campo]: valor } : fila)),
    );
  }

  function mover(indice, paso) {
    setFilas((actuales) => {
      const ordenadas = [...actuales];
      [ordenadas[indice], ordenadas[indice + paso]] = [ordenadas[indice + paso], ordenadas[indice]];
      return ordenadas;
    });
  }

  async function guardar(evento) {
    evento.preventDefault();
    const items = filas.map(({ item_id, fase, nombre_evidencia, descripcion, obligatorio }, i) => ({
      item_id,
      fase,
      nombre_evidencia,
      descripcion,
      obligatorio,
      orden: i + 1,
    }));
    await ejecutar(async () => {
      const guardada = lista.lista_id
        ? await editarListaManual(lista.lista_id, lista.revision, items)
        : await crearListaManual(lista.ficha_id, items);
      onGuardar(guardada);
    });
  }

  return (
    <>
      <details open>
        <summary>{lista.lista_id ? 'Editar criterios' : 'Crear lista manualmente'}</summary>
        <form onSubmit={guardar}>
          <fieldset disabled={cargando}>
            {!filas.length && (
              <p>
                Agrega el primer criterio para indicar qué debe entregar el grupo y en qué fase.
              </p>
            )}
            {filas.map((fila, indice) => (
              <fieldset key={fila.clave}>
                <legend>Ítem {indice + 1}</legend>
                <label>
                  Fase
                  <select
                    className="modal-select"
                    value={fila.fase}
                    onChange={(e) => cambiar(fila.clave, 'fase', Number(e.target.value))}
                  >
                    {[1, 2, 3, 4, 5].map((fase) => (
                      <option key={fase} value={fase}>
                        {fase}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Nombre
                  <input
                    required
                    maxLength={200}
                    value={fila.nombre_evidencia}
                    onChange={(e) => cambiar(fila.clave, 'nombre_evidencia', e.target.value)}
                  />
                </label>
                <label>
                  Descripción
                  <textarea
                    maxLength={500}
                    value={fila.descripcion ?? ''}
                    onChange={(e) => cambiar(fila.clave, 'descripcion', e.target.value)}
                  />
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={fila.obligatorio}
                    onChange={(e) => cambiar(fila.clave, 'obligatorio', e.target.checked)}
                  />{' '}
                  Obligatorio
                </label>
                <button
                  type="button"
                  className="btn-accion"
                  disabled={indice === 0}
                  onClick={() => mover(indice, -1)}
                >
                  Subir
                </button>
                <button
                  type="button"
                  className="btn-accion"
                  disabled={indice === filas.length - 1}
                  onClick={() => mover(indice, 1)}
                >
                  Bajar
                </button>
                <button
                  type="button"
                  className="btn-cancelar"
                  onClick={() =>
                    setFilas((actuales) => actuales.filter((item) => item.clave !== fila.clave))
                  }
                >
                  Quitar ítem
                </button>
              </fieldset>
            ))}
            <button
              type="button"
              className="btn-accion"
              onClick={() =>
                setFilas((actuales) => [
                  ...actuales,
                  {
                    clave: crypto.randomUUID(),
                    fase: 1,
                    nombre_evidencia: '',
                    descripcion: '',
                    obligatorio: true,
                  },
                ])
              }
            >
              Agregar ítem
            </button>
            <button type="submit" className="btn-rol" disabled={!lista.lista_id && !filas.length}>
              Guardar lista
            </button>
            <button
              type="button"
              className="btn-accion"
              onClick={() =>
                ejecutar(async () => {
                  const actual = await getListaChequeo(lista.ficha_id);
                  setFilas(actual.items.map((item) => ({ ...item, clave: item.item_id })));
                  onGuardar(actual);
                })
              }
            >
              Recargar lista guardada
            </button>
          </fieldset>
        </form>
      </details>
      {lista.items.length > 0 && (
        <details>
          <summary>Evaluar ítems y consultar avance</summary>
          <form
            onSubmit={(evento) => {
              evento.preventDefault();
              ejecutar(async () => {
                await evaluarItemLista(itemId, {
                  grupo_id: Number(grupoId),
                  resultado,
                  comentario,
                });
                setAvance(await getAvanceLista(lista.ficha_id));
                setComentario('');
              });
            }}
          >
            <fieldset disabled={cargando}>
              <button
                type="button"
                className="btn-accion"
                onClick={() =>
                  ejecutar(async () => setAvance(await getAvanceLista(lista.ficha_id)))
                }
              >
                Actualizar avance
              </button>
              {avance && (
                <>
                  <p>Avance de la ficha: {avance.porcentaje}%</p>
                  <label>
                    Grupo
                    <select
                      required
                      className="modal-select"
                      value={grupoId}
                      onChange={(e) => setGrupoId(e.target.value)}
                    >
                      <option value="">Seleccionar grupo</option>
                      {avance.grupos.map((g) => (
                        <option key={g.grupo_id} value={g.grupo_id}>
                          {g.nombre_grupo}
                        </option>
                      ))}
                    </select>
                  </label>
                  {grupo && (
                    <>
                      <p>Avance del grupo: {grupo.porcentaje}%</p>
                      <ul>
                        {lista.items.map((item) => {
                          const evaluado = grupo.items.find(
                            (actual) => actual.item_id === item.item_id,
                          );
                          return (
                            <li key={item.item_id}>
                              {item.nombre_evidencia} · {evaluado?.resultado ?? 'Pendiente'} (
                              {evaluado?.intentos ?? 0} evaluaciones)
                            </li>
                          );
                        })}
                      </ul>
                      <label>
                        Ítem
                        <select
                          required
                          className="modal-select"
                          value={itemId}
                          onChange={(e) => setItemId(e.target.value)}
                        >
                          <option value="">Seleccionar ítem</option>
                          {lista.items.map((item) => (
                            <option key={item.item_id} value={item.item_id}>
                              {item.nombre_evidencia}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Resultado
                        <select
                          className="modal-select"
                          value={resultado}
                          onChange={(e) => setResultado(e.target.value)}
                        >
                          <option value="APROBADO">Aprobado</option>
                          <option value="REPROBADO">Reprobado</option>
                        </select>
                      </label>
                      <label>
                        Comentario{' '}
                        <textarea
                          maxLength={500}
                          value={comentario}
                          onChange={(e) => setComentario(e.target.value)}
                        />
                      </label>
                      <button type="submit" className="btn-rol">
                        Guardar evaluación
                      </button>
                    </>
                  )}
                </>
              )}
            </fieldset>
          </form>
        </details>
      )}
    </>
  );
}
