import { useState } from 'react';
import ListaChequeoManual from './ListaChequeoManual';
import {
  copiarListaChequeo,
  descargarOriginalLista,
  exportarListaChequeo,
  importarListaChequeo,
  previaListaChequeo,
} from '../../api';

const campos = [
  ['fase', 'Fase'],
  ['nombre', 'Nombre de evidencia'],
  ['descripcion', 'Descripción'],
];

function codificar(archivo) {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = () => resolve(lector.result.split(',')[1]);
    lector.onerror = () => reject(new Error('No se pudo leer el archivo'));
    lector.readAsDataURL(archivo);
  });
}

export default function ListaChequeoModal({ ficha, fichas, listaInicial, onCerrar }) {
  const [lista, setLista] = useState(listaInicial);
  const [archivo, setArchivo] = useState(null);
  const [hoja, setHoja] = useState(null);
  const [tieneEncabezado, setTieneEncabezado] = useState(true);
  const [columnas, setColumnas] = useState({});
  const [items, setItems] = useState(null);
  const [destino, setDestino] = useState('');
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [cargando, setCargando] = useState(false);

  async function ejecutar(operacion) {
    setCargando(true);
    setError('');
    setAviso('');
    try {
      await operacion();
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setCargando(false);
    }
  }

  function datos(original = archivo, encabezado = tieneEncabezado) {
    return { ...original, ficha_id: ficha.ficha_id, tieneEncabezado: encabezado };
  }

  function seleccionar(evento) {
    const seleccionado = evento.target.files[0];
    evento.target.value = '';
    if (!seleccionado) return;
    setArchivo(null);
    setHoja(null);
    setItems(null);
    setColumnas({});
    ejecutar(async () => {
      if (!/\.xlsx$/i.test(seleccionado.name) || seleccionado.size > 524288) {
        throw new Error('Selecciona un archivo .xlsx de hasta 512 KiB');
      }
      const original = { nombre: seleccionado.name, contenido: await codificar(seleccionado) };
      setHoja(await previaListaChequeo(datos(original)));
      setArchivo(original);
    });
  }

  function cambiarEncabezado(evento) {
    const valor = evento.target.checked;
    setTieneEncabezado(valor);
    setHoja(null);
    setColumnas({});
    setItems(null);
    if (archivo) ejecutar(async () => setHoja(await previaListaChequeo(datos(archivo, valor))));
  }

  const mapeoCompleto =
    new Set(campos.map(([campo]) => columnas[campo]).filter(Boolean)).size === 3;

  return (
    <div className="modal-overlay">
      <div
        className="modal-card"
        style={{ maxWidth: 840 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lista-ficha-titulo"
      >
        <h3 id="lista-ficha-titulo">Lista de chequeo · Ficha {ficha.numero_ficha}</h3>
        {error && (
          <p className="server-error" role="alert">
            {error}
          </p>
        )}
        {aviso && <p role="status">{aviso}</p>}
        <ListaChequeoManual
          key={lista.revision ?? ficha.ficha_id}
          lista={lista}
          onGuardar={setLista}
          ejecutar={ejecutar}
          cargando={cargando}
        />
        <fieldset disabled={cargando}>
          <legend>Importar Excel</legend>
          <label>
            Archivo .xlsx
            <input type="file" accept=".xlsx" onChange={seleccionar} />
          </label>
          <label>
            <input type="checkbox" checked={tieneEncabezado} onChange={cambiarEncabezado} />
            La primera fila contiene encabezados
          </label>
          {archivo && hoja && (
            <>
              <p>{archivo.nombre}</p>
              <div className="import-preview-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Fila</th>
                      {hoja.columnas.map((col) => (
                        <th key={col.columna}>{col.nombre}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {hoja.muestra.map(({ fila, valores }) => (
                      <tr key={fila}>
                        <td>{fila}</td>
                        {valores.map((valor, i) => (
                          <td key={hoja.columnas[i].columna}>{valor}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="modal-grid">
                {campos.map(([campo, etiqueta]) => (
                  <label key={campo}>
                    {etiqueta}
                    <select
                      className="modal-select"
                      value={columnas[campo] ?? ''}
                      onChange={(evento) => {
                        setColumnas({ ...columnas, [campo]: Number(evento.target.value) });
                        setItems(null);
                      }}
                    >
                      <option value="">Seleccionar columna</option>
                      {hoja.columnas.map((col) => (
                        <option key={col.columna} value={col.columna}>
                          {col.columna} · {col.nombre}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
              <button
                type="button"
                className="btn-accion"
                disabled={!mapeoCompleto}
                onClick={() =>
                  ejecutar(async () =>
                    setItems((await previaListaChequeo({ ...datos(), columnas })).items),
                  )
                }
              >
                Validar filas
              </button>
            </>
          )}
          {items && (
            <>
              <div className="import-preview-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Fila</th>
                      <th>Fase</th>
                      <th>Nombre</th>
                      <th>Descripción</th>
                      <th>Validación</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.fila}>
                        <td>{item.fila}</td>
                        <td>{item.fase ?? '—'}</td>
                        <td>{item.nombre_evidencia}</td>
                        <td>{item.descripcion}</td>
                        <td>{item.errores.join('. ') || 'Válida'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button
                type="button"
                className="btn-rol"
                disabled={!items.length || items.some((item) => item.errores.length)}
                onClick={() =>
                  ejecutar(async () => {
                    setLista(await importarListaChequeo({ ...datos(), columnas }));
                    setAviso(`Se agregaron ${items.length} ítems y se guardó el archivo original.`);
                    setItems(null);
                    setHoja(null);
                    setArchivo(null);
                    setColumnas({});
                  })
                }
              >
                Agregar ítems a la lista
              </button>
            </>
          )}
        </fieldset>

        {lista.lista_id && (
          <fieldset disabled={cargando}>
            <legend>Lista guardada · {lista.items.length} ítems</legend>
            <button
              type="button"
              className="btn-accion"
              onClick={() => ejecutar(() => exportarListaChequeo(lista.lista_id))}
            >
              Exportar Excel
            </button>
            <label>
              Ficha destino
              <select
                className="modal-select"
                value={destino}
                onChange={(evento) => setDestino(evento.target.value)}
              >
                <option value="">Seleccionar ficha</option>
                {fichas
                  .filter((otra) => otra.ficha_id !== ficha.ficha_id)
                  .map((otra) => (
                    <option key={otra.ficha_id} value={otra.ficha_id}>
                      Ficha {otra.numero_ficha}
                    </option>
                  ))}
              </select>
            </label>
            <button
              type="button"
              className="btn-accion"
              disabled={!destino || !lista.items.length}
              onClick={() =>
                ejecutar(async () => {
                  const copia = await copiarListaChequeo(lista.lista_id, Number(destino));
                  setAviso(`Se copiaron ${copia.items.length} ítems a la ficha seleccionada.`);
                })
              }
            >
              Copiar lista
            </button>
            {lista.importaciones.length > 0 && (
              <ul aria-label="Archivos originales">
                {lista.importaciones.map((original) => (
                  <li key={original.importacion_id}>
                    <button
                      type="button"
                      className="btn-accion"
                      onClick={() =>
                        ejecutar(() => descargarOriginalLista(lista.lista_id, original))
                      }
                    >
                      Descargar original · {original.nombre_archivo}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </fieldset>
        )}
        <button type="button" className="btn-cancelar" disabled={cargando} onClick={onCerrar}>
          Cerrar
        </button>
      </div>
    </div>
  );
}
