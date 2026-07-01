import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'
import { coolingStrategies } from '../data/mockData.js'

export default function CoolingChart() {
  return (
    <div className="h-[340px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={coolingStrategies}
          layout="vertical"
          margin={{ top: 10, right: 30, left: 10, bottom: 10 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#1a2540" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fill: '#94a3b8', fontSize: 12 }}
            stroke="#1a2540"
            domain={[0, 4.5]}
            label={{ value: '°C reduction', position: 'insideBottom', offset: -5, fill: '#64748b' }}
          />
          <YAxis
            type="category"
            dataKey="strategy"
            tick={{ fill: '#cbd5e1', fontSize: 12 }}
            stroke="#1a2540"
            width={140}
          />
          <Tooltip
            contentStyle={{
              background: '#0a0f1c',
              border: '1px solid rgba(52,211,153,0.2)',
              borderRadius: 12,
              color: '#e2e8f0',
            }}
            labelStyle={{ color: '#34d399' }}
            formatter={(value) => [`-${value}°C`, 'Reduction']}
          />
          <Bar dataKey="reduction" fill="#34d399" radius={[0, 6, 6, 0]} barSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
