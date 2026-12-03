import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';

export default function useSeccionPanel() {
  const [parametros, navegar] = useSearchParams();
  const seccion = parametros.get('seccion') || 'resumen';
  const detalle = parametros.get('proyecto');
  const contenido = useRef(null);
  const anterior = useRef({ seccion, detalle });

  useEffect(() => {
    if (anterior.current.seccion === seccion && anterior.current.detalle === detalle) return;
    anterior.current = { seccion, detalle };
    contenido.current?.focus();
    contenido.current?.scrollIntoView({ block: 'start' });
  }, [seccion, detalle]);

  function abrir(siguiente, proyecto) {
    if (siguiente === seccion && (proyecto == null ? detalle === null : String(proyecto) === detalle))
      return;
    navegar((actuales) => {
      const nuevos = new URLSearchParams(actuales);
      if (siguiente === 'resumen') nuevos.delete('seccion');
      else nuevos.set('seccion', siguiente);
      if (proyecto == null) nuevos.delete('proyecto');
      else nuevos.set('proyecto', String(proyecto));
      return nuevos;
    });
  }

  return [seccion, abrir, contenido, detalle];
}
