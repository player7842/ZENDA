/*
  Gráfico de barras simple con Recharts, ya estilizado con las
  variables de color del tema. Uso genérico para cualquier dashboard:

  <ChartBar
    data={[{ nombre: "Aprobada", cantidad: 4 }, { nombre: "Desaprobada", cantidad: 1 }]}
    dataKey="cantidad"
    nameKey="nombre"
    color="#6C5CE7"
  />
*/
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function ChartBar({ data, dataKey, nameKey, color = 'var(--panel-acento)', alto = 220 }) {
  if (!data || data.length === 0) {
    return <p className="list-vacia">No hay datos suficientes para graficar todavía.</p>;
  }
  return (
    <div className="panel-grafico" style={{ width: '100%', height: alto }}>
      <ResponsiveContainer>
        <BarChart
          accessibilityLayer
          data={data}
          margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
          <XAxis dataKey={nameKey} tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} />
          <Tooltip
            cursor={{ fill: 'var(--color-input)', opacity: 0.55 }}
            contentStyle={{
              background: 'var(--color-card)',
              color: 'var(--color-text)',
              borderRadius: 10,
              borderColor: 'var(--color-border)',
            }}
            itemStyle={{ color: 'var(--color-text)' }}
          />
          <Bar
            isAnimationActive={
              typeof window !== 'undefined' &&
              !window.matchMedia('(prefers-reduced-motion: reduce)').matches
            }
            animationDuration={320}
            dataKey={dataKey}
            fill={color}
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default ChartBar;
