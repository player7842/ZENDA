import { useId, useState } from 'react';
import { FileCheck, X } from 'lucide-react';

export default function ArchivosEvidencia({ titulo, archivos, cambiar, limite, disabled }) {
  const id = useId();
  const [error, setError] = useState('');
  function seleccionar(evento) {
    const nuevos = [...evento.target.files];
    evento.target.value = '';
    setError('');
    const lista =
      limite === 1
        ? nuevos
        : [
            ...archivos,
            ...nuevos.filter(
              (nuevo) =>
                !archivos.some(
                  (actual) =>
                    actual.name === nuevo.name &&
                    actual.size === nuevo.size &&
                    actual.lastModified === nuevo.lastModified,
                ),
            ),
          ];
    if (lista.length > limite) return setError('Puedes seleccionar hasta ' + limite + ' archivos.');
    if (
      lista.some(
        (a) => !a.size || a.size > 10 * 1024 * 1024 || !/\.(pdf|jpe?g|png|mp4)$/i.test(a.name),
      )
    )
      return setError('Usa archivos PDF, JPG, PNG o MP4 de hasta 10 MiB cada uno.');
    cambiar(lista);
  }
  return (
    <div className="archivo-evidencia">
      <label htmlFor={id}>{titulo}</label>
      <input
        id={id}
        type="file"
        multiple={limite > 1}
        disabled={disabled}
        accept=".pdf,.jpg,.jpeg,.png,.mp4"
        onChange={seleccionar}
      />
      <small>
        Hasta {limite} {limite === 1 ? 'archivo' : 'archivos'} · 10 MiB por archivo
      </small>
      {error && (
        <p role="alert" className="server-error">
          {error}
        </p>
      )}
      {archivos.length > 0 && (
        <>
          <p role="status">
            Listos para guardar ({archivos.length}/{limite})
          </p>
          <ul>
            {archivos.map((archivo, i) => (
              <li key={archivo.name + ':' + i}>
                <FileCheck size={17} />
                <span>{archivo.name}</span>
                <button
                  type="button"
                  className="btn-accion"
                  disabled={disabled}
                  aria-label={'Quitar ' + archivo.name}
                  onClick={() => cambiar(archivos.filter((_, indice) => i !== indice))}
                >
                  <X size={16} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
