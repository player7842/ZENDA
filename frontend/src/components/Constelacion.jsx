import { useEffect, useRef } from 'react';

const TAU = Math.PI * 2;
const colores = {
  dark: ['#65c627', '#a2df77', '#e2f6d5'],
  light: ['#34841b', '#589938', '#235b15'],
};

function crearRed(cantidad) {
  // Espiral de ángulo áureo. Mantiene una distribución uniforme y reproducible.
  const nodos = Array.from({ length: cantidad }, (_, i) => {
    const angulo = i * Math.PI * (3 - Math.sqrt(5));
    const radio = Math.sqrt((i + 0.5) / cantidad);
    return {
      x: Math.cos(angulo) * radio,
      y: Math.sin(angulo) * radio,
      angulo,
      grupo: i % colores.dark.length,
    };
  });

  const conexiones = [];
  for (let i = 0; i < nodos.length; i++) {
    for (let j = i + 1; j < nodos.length; j++) {
      const dx = nodos[i].x - nodos[j].x;
      const dy = nodos[i].y - nodos[j].y;
      if (dx * dx + dy * dy < 0.19) conexiones.push([i, j]);
    }
  }
  return { nodos, conexiones };
}

const redAmplia = crearRed(44);
const redCompacta = crearRed(26);

export default function Constelacion({ tema }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const contexto = canvas.getContext('2d');
    if (!contexto) return undefined;

    const movimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
    const paleta = colores[tema] ?? colores.dark;
    let frame = 0;
    let visible = false;
    let ancho = 0;
    let alto = 0;
    let red = redAmplia;
    let intervalo = 1000 / 60;
    let ultimoDibujo = null;
    let segundos = 0;
    const coordenadas = new Float32Array(redAmplia.nodos.length * 2);

    function dibujar() {
      if (!ancho || !alto) return;
      contexto.clearRect(0, 0, ancho, alto);
      const radio = Math.min(ancho, alto) * 0.43;

      for (let i = 0; i < red.nodos.length; i++) {
        const nodo = red.nodos[i];
        coordenadas[2 * i] =
          ancho / 2 + nodo.x * radio + Math.sin(segundos * 0.8 + nodo.angulo) * 6;
        coordenadas[2 * i + 1] =
          alto / 2 + nodo.y * radio + Math.cos(segundos * 0.73 + nodo.angulo) * 6;
      }

      contexto.lineWidth = 0.8;
      contexto.strokeStyle = paleta[0];
      contexto.globalAlpha = tema === 'light' ? 0.19 : 0.23;
      contexto.beginPath();
      for (const [a, b] of red.conexiones) {
        contexto.moveTo(coordenadas[2 * a], coordenadas[2 * a + 1]);
        contexto.lineTo(coordenadas[2 * b], coordenadas[2 * b + 1]);
      }
      contexto.stroke();

      contexto.lineWidth = 1.25;
      for (let grupo = 0; grupo < paleta.length; grupo++) {
        contexto.strokeStyle = paleta[grupo];
        contexto.globalAlpha = 0.67 + 0.22 * Math.sin(segundos * 1.5 + grupo);
        contexto.beginPath();
        for (let i = grupo; i < red.nodos.length; i += paleta.length) {
          const x = coordenadas[2 * i];
          const y = coordenadas[2 * i + 1];
          const tamaño = 2.2 + (i % 3) * 0.8;
          const giro = red.nodos[i].angulo + segundos * 0.27;
          contexto.moveTo(x + Math.cos(giro) * tamaño, y + Math.sin(giro) * tamaño);
          for (let vertice = 1; vertice < 3; vertice++) {
            const angulo = giro + (vertice * TAU) / 3;
            contexto.lineTo(x + Math.cos(angulo) * tamaño, y + Math.sin(angulo) * tamaño);
          }
          contexto.closePath();
        }
        contexto.stroke();
      }
    }

    function animar(tiempo) {
      const transcurrido = ultimoDibujo === null ? intervalo : tiempo - ultimoDibujo;
      if (transcurrido >= intervalo - 0.5) {
        segundos += Math.min(transcurrido, 70) / 1000;
        ultimoDibujo = tiempo;
        dibujar();
      }
      frame = requestAnimationFrame(animar);
    }

    function actualizar() {
      cancelAnimationFrame(frame);
      ultimoDibujo = null;
      dibujar();
      if (visible && !document.hidden && !movimiento.matches) frame = requestAnimationFrame(animar);
    }

    const tamano = new ResizeObserver(([entrada]) => {
      const escala = Math.min(window.devicePixelRatio || 1, 1.5);
      ({ width: ancho, height: alto } = entrada.contentRect);
      red = ancho <= 420 ? redCompacta : redAmplia;
      intervalo = 1000 / (red === redCompacta ? 30 : 60);
      canvas.width = Math.round(ancho * escala);
      canvas.height = Math.round(alto * escala);
      contexto.setTransform(escala, 0, 0, escala, 0, 0);
      dibujar();
    });
    const visibilidad = new IntersectionObserver(([entrada]) => {
      visible = entrada.isIntersecting;
      actualizar();
    });
    tamano.observe(canvas);
    visibilidad.observe(canvas);
    movimiento.addEventListener('change', actualizar);
    document.addEventListener('visibilitychange', actualizar);
    return () => {
      cancelAnimationFrame(frame);
      tamano.disconnect();
      visibilidad.disconnect();
      movimiento.removeEventListener('change', actualizar);
      document.removeEventListener('visibilitychange', actualizar);
    };
  }, [tema]);

  return <canvas ref={ref} className="constellation-canvas" aria-hidden="true" />;
}
