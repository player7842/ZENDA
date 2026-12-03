import { useEffect, useRef, useState } from 'react';
import { ClipboardList, Download, FileSpreadsheet, X } from 'lucide-react';
import ListaChequeoManual from './ListaChequeoManual';
import {
  copiarListaChequeo,
  descargarOriginalLista,
  descargarPlantillaLista,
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
  const dialogo = useRef(null);
  const [modo, setModo] = useState('manual');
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

  useEffect(() => {
    const elemento = dialogo.current;
    const origen = document.activeElement;
    elemento.showModal();
    return () => {
      elemento.close();
      if (origen instanceof HTMLElement && origen.isConnected) origen.focus();
    };
  }, []);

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
    <dialog
      ref={dialogo}
      className="lista-chequeo"
      aria-labelledby="lista-ficha-titulo"
      onCancel={(event) => {
        event.preventDefault();
        if (!cargando) onCerrar();
      }}
    >
      <header className="lista-chequeo-cabecera">
        <div>
          <p>Ficha {ficha.numero_ficha}</p>
          <h2 id="lista-ficha-titulo">Lista de chequeo</h2>
        </div>
        <button
          type="button"
          className="btn-accion"
          disabled={cargando}
          onClick={onCerrar}
          aria-label="Cerrar lista de chequeo"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </header>
      <div className="lista-chequeo-cuerpo">
        <nav className="lista-chequeo-modos" aria-label="Acciones de la lista">
          <button
            type="button"
            className="btn-accion"
            aria-pressed={modo === 'manual'}
            onClick={() => setModo('manual')}
          >
            <ClipboardList size={16} aria-hidden="true" /> Crear y evaluar
          </button>
          <button
            type="button"
            className="btn-accion"
            aria-pressed={modo === 'excel'}
            onClick={() => setModo('excel')}
          >
            <FileSpreadsheet size={16} aria-hidden="true" /> Importar Excel
          </button>
          {lista.lista_id && (
            <button
              type="button"
              className="btn-accion"
              aria-pressed={modo === 'gestionar'}
              onClick={() => setModo('gestionar')}
            >
              <Download size={16} aria-hidden="true" /> Exportar y copiar
            </button>
          )}
        </nav>
        {error && (
          <p className="server-error" role="alert">
            {error}
          </p>
        )}
        {aviso && <p role="status">{aviso}</p>}
        <div hidden={modo !== 'manual'}>
          <ListaChequeoManual
            key={lista.revision ?? ficha.ficha_id}
            lista={lista}
            onGuardar={setLista}
            ejecutar={ejecutar}
            cargando={cargando}
          />
        </div>
        <div hidden={modo !== 'excel'}>
          <fieldset disabled={cargando}>
            <legend>Archivo de importación</legend>
            <p>
              Usa la primera hoja y escribe un criterio por fila. ZENDA te pedirá asociar estas tres
              columnas:
            </p>
            <dl className="lista-formato">
              <div>
                <dt>Fase</dt>
                <dd>Número entero del 1 al 5.</dd>
              </div>
              <div>
                <dt>Nombre de evidencia</dt>
                <dd>Ejemplo: Documento de alcance.</dd>
              </div>
              <div>
                <dt>Descripción</dt>
                <dd>Qué debe cumplir la entrega.</dd>
              </div>
            </dl>
            <button
              type="button"
              className="btn-accion"
              onClick={() => ejecutar(descargarPlantillaLista)}
            >
              <Download size={16} aria-hidden="true" /> Descargar plantilla .xlsx
            </button>
            <p className="admin-count">
              Reemplaza la fila de ejemplo. El archivo admite hasta 512 KiB y 500 filas de datos.
              Usa valores sin fórmulas en las columnas asignadas.
            </p>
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
                <p>
                  <strong>{archivo.nombre}</strong> · Asocia las columnas y valida las filas antes
                  de importar.
                </p>
                <details>
                  <summary>Vista previa de las primeras filas</summary>
                  {hoja.muestra.map(({ fila, valores }) => (
                    <details key={fila}>
                      <summary>Fila {fila}</summary>
                      <dl className="lista-formato">
                        {valores.map((valor, indice) => (
                          <div key={hoja.columnas[indice].columna}>
                            <dt>{hoja.columnas[indice].nombre}</dt>
                            <dd>{valor || '—'}</dd>
                          </div>
                        ))}
                      </dl>
                    </details>
                  ))}
                </details>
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
                  <table className="admin-table tabla-adaptable">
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
                          <td data-etiqueta="Fila">{item.fila}</td>
                          <td data-etiqueta="Fase">{item.fase ?? '—'}</td>
                          <td data-etiqueta="Nombre">{item.nombre_evidencia}</td>
                          <td data-etiqueta="Descripción">{item.descripcion}</td>
                          <td data-etiqueta="Validación">{item.errores.join('. ') || 'Válida'}</td>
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
                      setAviso(
                        `Se agregaron ${items.length} ítems y se guardó el archivo original.`,
                      );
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
        </div>

        {lista.lista_id && modo === 'gestionar' && (
          <fieldset disabled={cargando}>
            <legend>Lista guardada · {lista.items.length} ítems</legend>
            <p>
              El Excel exportado incluye Fase, Nombre de evidencia, Descripción, Obligatorio y
              Orden. La importación usa las tres columnas asignadas; puedes ajustar la
              obligatoriedad y el orden desde el editor.
            </p>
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
      </div>
    </dialog>
  );
}
