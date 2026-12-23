"use client";
/* Small dependency-free SVG line chart used on the Dashboard and Reports pages. */
export type Series = {name: string; color: string; values: number[]};

export function LineChart({labels, series, legend = true}: {labels: string[]; series: Series[]; legend?: boolean}) {
  const W = 760, H = 250, L = 38, R = 12, T = 12, B = 28;
  const raw = Math.max(0, ...series.flatMap((s) => s.values));
  const top = raw <= 5 ? 5 : raw <= 10 ? 10 : Math.ceil(raw / 10) * 10;
  const ticks = [0, Math.round(top / 2), top];
  const n = Math.max(1, labels.length - 1);
  const x = (i: number) => L + (i / n) * (W - L - R);
  const y = (v: number) => T + (1 - v / top) * (H - T - B);
  const step = Math.max(1, Math.ceil(labels.length / 8));
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Line chart">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#D6E4F7" />
            <text x={L - 8} y={y(t) + 3} textAnchor="end" fontSize="10" fill="#111111">{t}</text>
          </g>
        ))}
        {labels.map((l, i) => i % step === 0 && (
          <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="10" fill="#111111">{l}</text>
        ))}
        {series.map((s) => (
          <g key={s.name}>
            <polyline fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} />
            {s.values.length < 40 && s.values.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="2.5" fill={s.color}><title>{`${labels[i]}: ${v}`}</title></circle>)}
          </g>
        ))}
      </svg>
      {legend && (
        <div className="mt-2 flex flex-wrap gap-5 text-xs text-ink">
          {series.map((s) => (
            <span key={s.name} className="flex items-center gap-2">
              <i className="inline-block h-2.5 w-2.5 rounded-full" style={{background: s.color}} />
              {s.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function Bars({rows}: {rows: [string, number][]}) {
  const m = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <ul className="space-y-4">
      {rows.map(([k, v]) => (
        <li key={k}>
          <div className="flex justify-between text-sm text-ink"><span>{k}</span><b>{v}</b></div>
          <div className="mt-1.5 h-2.5 rounded-full bg-sand/60"><div className="h-2.5 rounded-full bg-gold" style={{width: `${(v / m) * 100}%`}} /></div>
        </li>
      ))}
    </ul>
  );
}

/* Helpers to bucket timestamps by day */
export const dayKey = (d: Date) => d.toLocaleDateString("en-CA"); // YYYY-MM-DD in local time
export function lastDays(n: number) {
  return Array.from({length: n}, (_, i) => {
    const d = new Date(Date.now() - (n - 1 - i) * 864e5);
    return {key: dayKey(d), label: d.toLocaleDateString("en-CA").slice(5)};
  });
}
export function countByDay(rows: {created_at: string}[], keys: string[]) {
  const m: Record<string, number> = {};
  rows.forEach((r) => { const k = dayKey(new Date(r.created_at)); m[k] = (m[k] || 0) + 1; });
  return keys.map((k) => m[k] || 0);
}
