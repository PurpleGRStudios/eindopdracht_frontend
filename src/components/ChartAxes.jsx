import { CartesianGrid, XAxis, YAxis } from 'recharts'

// Dezelfde assen en rasterlijnen voor elke grafiek op het dashboard.
export default function ChartAxes({ yUnit }) {
  return (
    <>
      <CartesianGrid vertical={false} stroke="var(--grid)" />
      <XAxis dataKey="x" stroke="var(--axis)" tick={{ fill: 'var(--muted-ink)', fontSize: 12 }} tickLine={false} />
      <YAxis
        stroke="var(--axis)" tick={{ fill: 'var(--muted-ink)', fontSize: 12 }} tickLine={false}
        axisLine={false} allowDecimals={false} unit={yUnit} width={yUnit ? 68 : 36}
      />
    </>
  )
}
