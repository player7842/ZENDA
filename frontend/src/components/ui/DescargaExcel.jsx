import { useState } from 'react';
import { FileSpreadsheet } from 'lucide-react';
import { descargarReporteExcel } from '../../api';

export default function DescargaExcel({ ruta, nombre, etiqueta = 'Descargar Excel' }) {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  async function descargar() {
    setCargando(true);
    setError('');
    try {
      await descargarReporteExcel(ruta, nombre);
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="no-print">
      <button type="button" className="btn-accion" onClick={descargar} disabled={!ruta || cargando}>
        <FileSpreadsheet size={15} /> {cargando ? 'Generando Excel…' : etiqueta}
      </button>
      {error && (
        <p className="server-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
