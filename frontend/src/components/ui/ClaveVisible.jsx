import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function ClaveVisible(props) {
  const [visible, cambiar] = useState(false);
  const Icono = visible ? EyeOff : Eye;
  return (
    <span className="clave-visible">
      <input {...props} type={visible ? 'text' : 'password'} />
      <button
        type="button"
        aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        aria-pressed={visible}
        onClick={() => cambiar(!visible)}
      >
        <Icono size={18} />
      </button>
    </span>
  );
}
