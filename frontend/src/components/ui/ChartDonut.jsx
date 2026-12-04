/*
  Gráfico de dona con Recharts. Ideal para "fases por estado",
  "evidencias por resultado", etc.

  <ChartDonut
    data={[{ nombre: "Aprobado", cantidad: 8 }, { nombre: "Reprobado", cantidad: 2 }]}
    dataKey="cantidad"
    nameKey="nombre"
    colores={["#00b894", "#e74c3c"]}
  />
*/
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const PALETA_DEFAULT = ['#64b944', '#4b9bd3', '#c7943e', '#db7379', '#9c88ca', '#8b9690'];

function ChartDonut({ data, dataKey, nameKey, colores = PALETA_DEFAULT, alto = 220 }) {
  const total = (data ?? []).reduce((suma, fila) => suma + (Number(fila[dataKey]) || 0), 0);
  if (!total) {
    return <p className="list-vacia">No hay datos suficientes para graficar todavía.</p>;
  }
  return (
    <div>
      <div className="panel-grafico dona-metrica" style={{ height: alto }}>
        <ResponsiveContainer>
          <PieChart accessibilityLayer>
            <Pie
              data={data}
              dataKey={dataKey}
              nameKey={nameKey}
              isAnimationActive={
                typeof window !== 'undefined' &&
                !window.matchMedia('(prefers-reduced-motion: reduce)').matches
              }
              animationDuration={320}
              stroke="var(--color-card)"
              innerRadius="64%"
              outerRadius="80%"
              paddingAngle={2}
            >
              {data.map((_, idx) => (
                <Cell key={idx} fill={colores[idx % colores.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: 'var(--color-card)',
                color: 'var(--color-text)',
                borderRadius: 10,
                borderColor: 'var(--color-border)',
              }}
              itemStyle={{ color: 'var(--color-text)' }}
            />
          </PieChart>
        </ResponsiveContainer>
        <span className="dona-total" aria-hidden="true">
          <strong>{total}</strong> Total
        </span>
      </div>
      <ul className="dona-leyenda">
        {data.map((fila, indice) => (
          <li key={fila[nameKey]}>
            <span
              className="dona-punto"
              style={{ background: colores[indice % colores.length] }}
              aria-hidden="true"
            />
            <span>{fila[nameKey]}</span>
            <strong>{fila[dataKey]}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ChartDonut;
