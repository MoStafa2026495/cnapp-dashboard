const COLORS = ['#0f766e', '#e4572e', '#e9b44c', '#5b4b8a', '#2a9d8f', '#bc4749'];

function share(value, total) {
  return total > 0 ? Math.round((value / total) * 100) : 0;
}

export function DonutChart({ data }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="share-chart">
      <div className="share-total">
        <strong>{total.toLocaleString()}</strong>
        <span>total tracked</span>
      </div>
      <ul className="share-rows">
        {data.map((d, i) => (
          <li key={d.label}>
            <div className="share-meta">
              <span className="legend-label">{d.label}</span>
              <strong>
                {d.value.toLocaleString()}
                <em>{share(d.value, total)}%</em>
              </strong>
            </div>
            <div className="share-track">
              <span
                style={{
                  width: `${total ? (d.value / total) * 100 : 0}%`,
                  background: COLORS[i % COLORS.length],
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BarChart({ data }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="column-chart">
      <div className="columns" role="img" aria-label="Column chart">
        {data.map((d, i) => (
          <div className="column" key={d.label} title={`${d.label}: ${d.value.toLocaleString()}`}>
            <span className="column-value">{d.value.toLocaleString()}</span>
            <div className="column-well">
              <span
                className="column-fill"
                style={{
                  height: `${Math.max((d.value / max) * 100, 3)}%`,
                  background: COLORS[i % COLORS.length],
                }}
              />
            </div>
            <span className="column-label">{d.label}</span>
            <span className="column-share">{share(d.value, total)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
