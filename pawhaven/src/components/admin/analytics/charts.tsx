"use client";

import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const DONUT = ["#1F6A78", "#94A584", "#E2725B", "#C95A45", "#5C5A53", "#F2A78F", "#3F8C9B", "#E8DCC9"];

export function TrafficChart({
  data,
  bucket,
}: {
  data: { t: string; views: number; visitors: number; enquiries: number }[];
  bucket: "hour" | "day";
}) {
  const label = (t: string) => {
    const d = new Date(bucket === "hour" ? `${t}:00:00` : `${t}T12:00:00`);
    return bucket === "hour"
      ? d.toLocaleTimeString("en-US", { hour: "numeric" })
      : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };
  return (
    <div className="h-64 w-full sm:h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="gViews" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1F6A78" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#1F6A78" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gVisitors" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#94A584" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#94A584" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(17,17,15,0.06)" vertical={false} />
          <XAxis dataKey="t" tickFormatter={label} tick={{ fontSize: 11, fill: "#5C5A53" }} axisLine={false} tickLine={false} minTickGap={24} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#5C5A53" }} axisLine={false} tickLine={false} />
          <Tooltip
            labelFormatter={(t) => label(String(t))}
            contentStyle={{ borderRadius: 12, border: "1px solid rgba(17,17,15,0.1)", fontSize: 12 }}
          />
          <Area type="monotone" dataKey="views" name="Page views" stroke="#1F6A78" strokeWidth={2} fill="url(#gViews)" />
          <Area type="monotone" dataKey="visitors" name="Visitors" stroke="#94A584" strokeWidth={2} fill="url(#gVisitors)" />
          <Area type="monotone" dataKey="enquiries" name="Enquiries" stroke="#E2725B" strokeWidth={2} fill="transparent" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DonutChart({ data }: { data: { label: string; value: number }[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (!total) return <p className="text-sm text-ink-muted/80">No data yet for this period.</p>;
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="h-40 w-40 flex-none">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="label" innerRadius={46} outerRadius={70} paddingAngle={2} strokeWidth={0}>
              {data.map((_, i) => (
                <Cell key={i} fill={DONUT[i % DONUT.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid rgba(17,17,15,0.1)", fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="grid w-full gap-2 text-sm">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 capitalize text-ink-soft">
              <span className="size-2.5 rounded-full" style={{ background: DONUT[i % DONUT.length] }} />
              {d.label}
            </span>
            <span className="tabular-nums text-ink-muted">
              <span className="font-semibold text-ink">{d.value.toLocaleString("en-US")}</span>{" "}
              <span className="text-xs">({((d.value / total) * 100).toFixed(0)}%)</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
