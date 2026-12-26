'use client';

import { useId } from 'react';
import { cn } from '@/lib/utils';

export const CHART_COLORS = ['#24A4EA', '#002045', '#10B981', '#F59E0B', '#8B5CF6', '#F43F5E', '#06B6D4', '#64748B'];

/* ------------------------------------------------------------ Sparkline */

export function Sparkline({
  points,
  color = CHART_COLORS[0],
  className,
}: {
  points: number[];
  color?: string;
  className?: string;
}) {
  const id = useId();
  if (points.length < 2) return null;
  const w = 120;
  const h = 32;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const span = max - min || 1;
  const step = w / (points.length - 1);
  const coords = points.map((p, i) => [i * step, h - ((p - min) / span) * (h - 4) - 2] as const);
  const line = coords.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `${line} L${w},${h} L0,${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={cn('h-8 w-full', className)} preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/* ------------------------------------------------------------ Line chart */

export type Series = { name: string; color?: string; points: number[] };

export function LineChart({
  series,
  labels,
  formatValue = (n: number) => String(Math.round(n)),
  height = 240,
  area = true,
}: {
  series: Series[];
  labels: string[];
  formatValue?: (n: number) => string;
  height?: number;
  area?: boolean;
}) {
  const id = useId();
  const W = 720;
  const H = 260;
  const padL = 56;
  const padR = 16;
  const padT = 16;
  const padB = 34;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const all = series.flatMap((s) => s.points);
  const rawMax = Math.max(...all, 1);
  const max = niceCeil(rawMax);
  const count = Math.max(labels.length, 2);
  const stepX = innerW / (count - 1);
  const x = (i: number) => padL + i * stepX;
  const y = (v: number) => padT + innerH - (v / max) * innerH;

  const ticks = 4;
  const labelEvery = Math.ceil(count / 8);

  return (
    <div className="w-full min-w-0">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-full" style={{ height }} role="img">
        <defs>
          {series.map((s, si) => (
            <linearGradient key={si} id={`${id}-${si}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color ?? CHART_COLORS[si]} stopOpacity="0.25" />
              <stop offset="100%" stopColor={s.color ?? CHART_COLORS[si]} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>

        {Array.from({ length: ticks + 1 }, (_, i) => {
          const v = (max / ticks) * i;
          return (
            <g key={i}>
              <line x1={padL} x2={W - padR} y1={y(v)} y2={y(v)} className="stroke-ink-200 dark:stroke-white/10" strokeWidth="1" />
              <text x={padL - 10} y={y(v) + 4} textAnchor="end" className="fill-ink-400 text-[11px]">
                {formatValue(v)}
              </text>
            </g>
          );
        })}

        {labels.map((l, i) =>
          i % labelEvery === 0 ? (
            <text key={i} x={x(i)} y={H - 12} textAnchor="middle" className="fill-ink-400 text-[11px]">
              {l}
            </text>
          ) : null,
        )}

        {series.map((s, si) => {
          const color = s.color ?? CHART_COLORS[si];
          const pts = s.points.map((p, i) => [x(i), y(p)] as const);
          const line = pts.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)}`).join(' ');
          return (
            <g key={s.name}>
              {area && <path d={`${line} L${x(s.points.length - 1)},${y(0)} L${x(0)},${y(0)} Z`} fill={`url(#${id}-${si})`} />}
              <path d={line} fill="none" stroke={color} strokeWidth="2.25" strokeLinejoin="round" strokeLinecap="round" />
              {pts.map(([px, py], i) => (
                <circle key={i} cx={px} cy={py} r="3" fill="white" stroke={color} strokeWidth="2" className="dark:fill-ink-900">
                  <title>{`${s.name} · ${labels[i]}: ${formatValue(s.points[i])}`}</title>
                </circle>
              ))}
            </g>
          );
        })}
      </svg>
      {series.length > 1 && <Legend items={series.map((s, i) => ({ label: s.name, color: s.color ?? CHART_COLORS[i] }))} />}
    </div>
  );
}

/* ------------------------------------------------------------- Bar chart */

export function BarChart({
  data,
  formatValue = (n: number) => String(Math.round(n)),
  height = 240,
  horizontal = false,
}: {
  data: Array<{ label: string; value: number; color?: string }>;
  formatValue?: (n: number) => string;
  height?: number;
  horizontal?: boolean;
}) {
  const max = niceCeil(Math.max(...data.map((d) => d.value), 1));

  if (horizontal) {
    return (
      <div className="flex flex-col gap-2.5">
        {data.map((d, i) => (
          <div key={d.label} className="grid grid-cols-[minmax(84px,34%)_1fr_auto] items-center gap-3">
            <span className="truncate text-xs text-ink-600 dark:text-ink-300" title={d.label}>
              {d.label}
            </span>
            <div className="h-2.5 overflow-hidden rounded-full bg-ink-100 dark:bg-white/10">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${(d.value / max) * 100}%`, background: d.color ?? CHART_COLORS[i % CHART_COLORS.length] }}
              />
            </div>
            <span className="tnum text-xs font-semibold text-ink-700 dark:text-ink-200">{formatValue(d.value)}</span>
          </div>
        ))}
      </div>
    );
  }

  const W = 720;
  const H = 260;
  const padL = 56;
  const padB = 38;
  const padT = 16;
  const innerW = W - padL - 16;
  const innerH = H - padT - padB;
  const slot = innerW / data.length;
  const barW = Math.min(46, slot * 0.6);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-full" style={{ height }} role="img">
      {Array.from({ length: 5 }, (_, i) => {
        const v = (max / 4) * i;
        const yy = padT + innerH - (v / max) * innerH;
        return (
          <g key={i}>
            <line x1={padL} x2={W - 16} y1={yy} y2={yy} className="stroke-ink-200 dark:stroke-white/10" />
            <text x={padL - 10} y={yy + 4} textAnchor="end" className="fill-ink-400 text-[11px]">
              {formatValue(v)}
            </text>
          </g>
        );
      })}
      {data.map((d, i) => {
        const h = (d.value / max) * innerH;
        const xx = padL + i * slot + (slot - barW) / 2;
        return (
          <g key={d.label}>
            <rect
              x={xx}
              y={padT + innerH - h}
              width={barW}
              height={Math.max(h, 1)}
              rx="5"
              fill={d.color ?? CHART_COLORS[i % CHART_COLORS.length]}
            >
              <title>{`${d.label}: ${formatValue(d.value)}`}</title>
            </rect>
            <text x={xx + barW / 2} y={H - 14} textAnchor="middle" className="fill-ink-400 text-[11px]">
              {d.label.length > 9 ? `${d.label.slice(0, 8)}…` : d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ----------------------------------------------------------- Donut chart */

export function DonutChart({
  data,
  centerLabel,
  centerValue,
  size = 190,
  formatValue,
}: {
  data: Array<{ label: string; value: number; color?: string }>;
  centerLabel?: string;
  centerValue?: string;
  size?: number;
  /** Render legend values (e.g. compact currency) instead of the raw number. */
  formatValue?: (n: number) => string;
}) {
  const total = data.reduce((a, b) => a + b.value, 0) || 1;
  const r = 60;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
      <svg viewBox="0 0 160 160" width={size} height={size} className="shrink-0" role="img">
        <circle cx="80" cy="80" r={r} fill="none" strokeWidth="20" className="stroke-ink-100 dark:stroke-white/10" />
        {data.map((d, i) => {
          const frac = d.value / total;
          const dash = frac * c;
          const el = (
            <circle
              key={d.label}
              cx="80"
              cy="80"
              r={r}
              fill="none"
              strokeWidth="20"
              stroke={d.color ?? CHART_COLORS[i % CHART_COLORS.length]}
              strokeDasharray={`${dash} ${c - dash}`}
              strokeDashoffset={-offset}
              transform="rotate(-90 80 80)"
              strokeLinecap="butt"
            >
              <title>{`${d.label}: ${formatValue ? formatValue(d.value) : d.value} (${((frac * 100) || 0).toFixed(1)}%)`}</title>
            </circle>
          );
          offset += dash;
          return el;
        })}
        {(centerValue || centerLabel) && (
          <>
            <text x="80" y="76" textAnchor="middle" className="fill-ink-900 text-[20px] font-semibold dark:fill-white">
              {centerValue}
            </text>
            <text x="80" y="94" textAnchor="middle" className="fill-ink-400 text-[10px] uppercase tracking-wider">
              {centerLabel}
            </text>
          </>
        )}
      </svg>
      <ul className="w-full min-w-0 space-y-1.5">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: d.color ?? CHART_COLORS[i % CHART_COLORS.length] }} />
              <span className="truncate text-ink-600 dark:text-ink-300">{d.label}</span>
            </span>
            <span className="tnum shrink-0 font-semibold text-ink-900 dark:text-white">
              {formatValue ? formatValue(d.value) : d.value}
              <span className="ml-1 text-xs font-normal text-ink-400">{((d.value / total) * 100).toFixed(0)}%</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ----------------------------------------------------------- Gauge ring */

export function GaugeRing({
  value,
  label,
  color = CHART_COLORS[0],
  size = 120,
}: {
  value: number;
  label?: string;
  color?: string;
  size?: number;
}) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <svg viewBox="0 0 128 128" width={size} height={size} role="img">
      <circle cx="64" cy="64" r={r} fill="none" strokeWidth="12" className="stroke-ink-100 dark:stroke-white/10" />
      <circle
        cx="64"
        cy="64"
        r={r}
        fill="none"
        strokeWidth="12"
        stroke={color}
        strokeLinecap="round"
        strokeDasharray={`${(clamped / 100) * c} ${c}`}
        transform="rotate(-90 64 64)"
      />
      <text x="64" y="62" textAnchor="middle" className="fill-ink-900 text-[22px] font-semibold dark:fill-white">
        {clamped.toFixed(0)}%
      </text>
      {label && (
        <text x="64" y="80" textAnchor="middle" className="fill-ink-400 text-[10px] uppercase tracking-wider">
          {label}
        </text>
      )}
    </svg>
  );
}

/* ----------------------------------------------------- Stacked bar strip */

export function StackedBar({ data }: { data: Array<{ label: string; value: number; color?: string }> }) {
  const total = data.reduce((a, b) => a + b.value, 0) || 1;
  return (
    <div>
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-ink-100 dark:bg-white/10">
        {data.map((d, i) => (
          <div
            key={d.label}
            style={{ width: `${(d.value / total) * 100}%`, background: d.color ?? CHART_COLORS[i % CHART_COLORS.length] }}
            title={`${d.label}: ${d.value}`}
          />
        ))}
      </div>
      <Legend items={data.map((d, i) => ({ label: `${d.label} (${d.value})`, color: d.color ?? CHART_COLORS[i % CHART_COLORS.length] }))} />
    </div>
  );
}

export function Legend({ items }: { items: Array<{ label: string; color: string }> }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5 text-xs text-ink-600 dark:text-ink-300">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: i.color }} />
          {i.label}
        </li>
      ))}
    </ul>
  );
}

function niceCeil(n: number) {
  if (n <= 0) return 1;
  const mag = 10 ** Math.floor(Math.log10(n));
  return Math.ceil(n / mag) * mag;
}
