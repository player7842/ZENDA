import { useState } from 'react';
import { descargarArchivoProyecto } from '../../api';

export default function DescargarArchivo({ evidencia }) {
  const [error, setError] = useState('');
  const [descargando, setDescargando] = useState(false);
  async function descargar() {
    setError('');
    setDescargando(true);
    try {
      await descargarArchivoProyecto(evidencia);
    } catch (err) {
      setError(err.message);
    } finally {
      setDescargando(false);
    }
  }
  return (
    <>
      <button type="button" className="btn-accion" onClick={descargar} disabled={descargando}>
        {descargando
          ? 'Descargando…'
          : evidencia.numero
            ? 'Descargar v' + evidencia.numero
            : 'Descargar ' + evidencia.nombre_evidencia}
      </button>
      {error && <span role="alert">{error}</span>}
    </>
  );
}
