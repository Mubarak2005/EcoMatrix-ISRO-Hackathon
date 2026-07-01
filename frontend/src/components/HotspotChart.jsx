import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from 'recharts'
import { hotspots } from '../data/mockData.js'

function getColor(temp) {
  if (temp >= 52) return '#dc2626'
  if (temp >= 47) return '#f97316'
  if (temp >= 43) return '#fbbf24'
  return '#34d399'
}

export default function HotspotChart() {
  const data = hotspots.map((h) => ({ name: h.area, temp: h.temp }))

  return (
    <div className="h-[340px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 60 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1a2540" vertical={false} />
          <XAxis
            dataKey="name"
            angle={-40}
            textAnchor="end"
            interval={0}
            tick={{ fill: '#94a3b8', fontSize: 11 }}
            stroke="#1a2540"
          />
          <YAxis
            tick={{ fill: '#94a3b8', fontSize: 12 }}
            stroke="#1a2540"
            domain={[30, 56]}
            label={{ value: '°C', angle: 0, position: 'insideTopLeft', fill: '#64748b' }}
          />
          <Tooltip
            contentStyle={{
              background: '#0a0f1c',
              border: '1px solid rgba(34,211,238,0.2)',
              borderRadius: 12,
              color: '#e2e8f0',
            }}
            labelStyle={{ color: '#22d3ee' }}
            formatter={(value) => [`${value}°C`, 'LST']}
          />
          <Bar dataKey="temp" radius={[6, 6, 0, 0]}>
            {data.map((entry, idx) => (
              <Cell key={idx} fill={getColor(entry.temp)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
