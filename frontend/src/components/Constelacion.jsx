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
    const puntero = { x: 0, y: 0, fuerza: 0, objetivo: 0, presionado: false };
    const pulso = { x: 0, y: 0, inicio: -Infinity };
    const coordenadas = new Float32Array(redAmplia.nodos.length * 2);

    function dibujar() {
      if (!ancho || !alto) return;
      contexto.clearRect(0, 0, ancho, alto);
      const radio = Math.min(ancho, alto) * 0.43;
      const alcance = radio * 0.52;
      const giroRed = Math.sin(segundos * 0.22) * 0.24;
      const coseno = Math.cos(giroRed);
      const seno = Math.sin(giroRed);
      puntero.fuerza += (puntero.objetivo - puntero.fuerza) * 0.09;

      for (let i = 0; i < red.nodos.length; i++) {
        const nodo = red.nodos[i];
        const x =
          ancho / 2 +
          (nodo.x * coseno - nodo.y * seno) * radio +
          Math.sin(segundos * 0.8 + nodo.angulo) * 6;
        const y =
          alto / 2 +
          (nodo.x * seno + nodo.y * coseno) * radio +
          Math.cos(segundos * 0.73 + nodo.angulo) * 6;
        const dx = puntero.x - x;
        const dy = puntero.y - y;
        const peso = Math.max(0, 1 - Math.hypot(dx, dy) / alcance) * puntero.fuerza;
        coordenadas[2 * i] = x + dx * peso * 0.28;
        coordenadas[2 * i + 1] = y + dy * peso * 0.28;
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
      if (puntero.fuerza > 0.015) {
        contexto.strokeStyle = paleta[1];
        contexto.globalAlpha = Math.min(0.52, puntero.fuerza * 0.35);
        contexto.beginPath();
        for (let i = 0; i < red.nodos.length; i++) {
          const x = coordenadas[2 * i];
          const y = coordenadas[2 * i + 1];
          if ((x - puntero.x) ** 2 + (y - puntero.y) ** 2 < alcance ** 2) {
            contexto.moveTo(x, y);
            contexto.lineTo(puntero.x, puntero.y);
          }
        }
        contexto.stroke();
      }
      const edad = segundos - pulso.inicio;
      if (edad >= 0 && edad < 0.75) {
        contexto.strokeStyle = paleta[1];
        contexto.globalAlpha = (1 - edad / 0.75) * 0.55;
        contexto.beginPath();
        contexto.arc(pulso.x, pulso.y, 6 + edad * radio, 0, TAU);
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

    function ubicar(event) {
      if (movimiento.matches || (event.pointerType === 'touch' && !puntero.presionado)) return;
      puntero.x = event.offsetX;
      puntero.y = event.offsetY;
      puntero.objetivo = puntero.presionado ? 1.35 : 0.65;
    }

    function presionar(event) {
      if (movimiento.matches) return;
      puntero.presionado = true;
      ubicar(event);
      Object.assign(pulso, { x: puntero.x, y: puntero.y, inicio: segundos });
    }

    function soltar(event) {
      puntero.presionado = false;
      puntero.objetivo = event.type === 'pointerup' && event.pointerType === 'mouse' ? 0.65 : 0;
    }

    const interacciones = [
      ['pointermove', ubicar],
      ['pointerdown', presionar],
      ['pointerup', soltar],
      ['pointerleave', soltar],
      ['pointercancel', soltar],
    ];
    interacciones.forEach(([evento, fn]) => canvas.addEventListener(evento, fn, { passive: true }));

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
      interacciones.forEach(([evento, fn]) => canvas.removeEventListener(evento, fn));
      tamano.disconnect();
      visibilidad.disconnect();
      movimiento.removeEventListener('change', actualizar);
      document.removeEventListener('visibilitychange', actualizar);
    };
  }, [tema]);

  return <canvas ref={ref} className="constellation-canvas" aria-hidden="true" />;
}
