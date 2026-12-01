import { useEffect, useRef } from 'react';

const puntos = [
  [0.1, 0.23],
  [0.22, 0.56],
  [0.32, 0.31],
  [0.46, 0.68],
  [0.53, 0.18],
  [0.64, 0.41],
  [0.74, 0.73],
  [0.83, 0.26],
  [0.94, 0.52],
];
const enlaces = [
  [0, 1],
  [0, 2],
  [1, 2],
  [1, 3],
  [2, 4],
  [2, 5],
  [3, 5],
  [3, 6],
  [4, 5],
  [4, 7],
  [5, 6],
  [5, 7],
  [6, 8],
  [7, 8],
];

export default function Constelacion() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const contexto = canvas.getContext('2d');
    if (!contexto) return undefined;
    const movimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let visible = false;
    let ancho = 0;
    let alto = 0;
    let ultimoDibujo = -Infinity;
    const ubicaciones = puntos.map(() => [0, 0]);

    function dibujar(tiempo) {
      contexto.clearRect(0, 0, ancho, alto);
      puntos.forEach(([x, y], i) => {
        ubicaciones[i][0] = x * ancho;
        ubicaciones[i][1] = y * alto + Math.sin(tiempo / 2300 + i) * 6;
      });
      contexto.strokeStyle = '#49a929';
      contexto.globalAlpha = 0.34;
      contexto.beginPath();
      for (const [a, b] of enlaces) {
        contexto.moveTo(...ubicaciones[a]);
        contexto.lineTo(...ubicaciones[b]);
      }
      contexto.stroke();
      contexto.fillStyle = '#49a929';
      contexto.globalAlpha = 0.66;
      contexto.beginPath();
      for (const [x, y] of ubicaciones) {
        contexto.moveTo(x + 2.5, y);
        contexto.arc(x, y, 2.5, 0, Math.PI * 2);
      }
      contexto.fill();
    }

    function animar(tiempo) {
      if (tiempo - ultimoDibujo >= 32) {
        dibujar(tiempo);
        ultimoDibujo = tiempo;
      }
      frame = requestAnimationFrame(animar);
    }

    function actualizar() {
      cancelAnimationFrame(frame);
      dibujar(0);
      if (visible && !document.hidden && !movimiento.matches) frame = requestAnimationFrame(animar);
    }

    const tamano = new ResizeObserver(([entrada]) => {
      const escala = Math.min(window.devicePixelRatio || 1, 1.5);
      ({ width: ancho, height: alto } = entrada.contentRect);
      canvas.width = Math.round(ancho * escala);
      canvas.height = Math.round(alto * escala);
      contexto.setTransform(escala, 0, 0, escala, 0, 0);
      dibujar(0);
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
  }, []);
  return <canvas ref={ref} className="constellation-canvas" aria-hidden="true" />;
}
