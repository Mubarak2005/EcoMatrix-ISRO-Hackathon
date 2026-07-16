import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
} from 'recharts'

const COLORS = {
  Low: '#0891b2',
  Moderate: '#10b981',
  High: '#eab308',
  'Very High': '#f97316',
  Extreme: '#dc2626',
  Unknown: '#64748b',
}

// function getRecommendation(risk) {
//   if (risk === 'Extreme') return 'Cool roofs + tree cover + water body'
//   if (risk === 'Very High') return 'Urban greening + cool roofs'
//   if (risk === 'High') return 'Increase green cover'
//   if (risk === 'Moderate') return 'Maintain vegetation'
//   return 'Monitor area'
// }

function getSavedAnalysis() {
  try {
    return JSON.parse(localStorage.getItem('analysis'))
  } catch {
    return null
  }
}

export default function HeatAnalytics() {
  const savedData = getSavedAnalysis()

  if (!savedData || !savedData.geojson?.features?.length) {
    return (
      <div className="mt-8 rounded-2xl border border-cyan-400/10 bg-slate-950 p-6 text-slate-400">
        No heat data found. Analyze a city first.
      </div>
    )
  }

  const features =
    savedData.top_areas?.features?.length > 0
      ? savedData.top_areas.features
      : savedData.geojson.features

  const areas = features
    .map((feature, index) => {
      const props = feature.properties || {}
      const temp = Number(props.temperature)

      return {
        id: index + 1,
        area: props.area || `Hotspot ${index + 1}`,
        temperature: Number.isFinite(temp) ? temp : 0,
        risk: props.risk || 'Unknown',
        heatClass: props.heat_class || 0,
        // recommendation: getRecommendation(props.risk),
      }
    })
    .filter((item) => item.temperature > 0)
    .sort((a, b) => b.temperature - a.temperature)

  const topAreas = areas.slice(0, 10).map((item, index) => ({
    ...item,
    areaLabel:
      item.area.length > 14 ? `${item.area.slice(0, 14)}...` : item.area,
    rank: `#${index + 1}`,
  }))

  const totalTemp = areas.reduce((sum, item) => sum + item.temperature, 0)
  const avgTemp = areas.length ? totalTemp / areas.length : 0
  const maxTemp = areas[0]?.temperature || 0
  const minTemp = areas[areas.length - 1]?.temperature || 0

  const riskOrder = ['Low', 'Moderate', 'High', 'Very High', 'Extreme']

  const riskDistribution = riskOrder
    .map((risk) => ({
      risk,
      count: areas.filter((item) => item.risk === risk).length,
    }))
    .filter((item) => item.count > 0)

  const avgTempByRisk = riskOrder
    .map((risk) => {
      const riskItems = areas.filter((item) => item.risk === risk)

      if (!riskItems.length) return null

      const total = riskItems.reduce((sum, item) => sum + item.temperature, 0)

      return {
        risk,
        avgTemp: Number((total / riskItems.length).toFixed(1)),
      }
    })
    .filter(Boolean)

  return (
    <div className="mt-10 space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-white">
          Heat Analysis of {savedData.city}
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Hottest localities are ranked from highest to lowest land surface
          temperature.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-cyan-400/10 bg-slate-950 p-5">
          <p className="text-sm text-slate-400">Average Temp</p>
          <h3 className="mt-2 text-2xl font-bold text-cyan-400">
            {avgTemp.toFixed(1)}°C
          </h3>
        </div>

        <div className="rounded-2xl border border-red-400/10 bg-slate-950 p-5">
          <p className="text-sm text-slate-400">Highest Temp</p>
          <h3 className="mt-2 text-2xl font-bold text-red-400">
            {maxTemp.toFixed(1)}°C
          </h3>
        </div>

        <div className="rounded-2xl border border-emerald-400/10 bg-slate-950 p-5">
          <p className="text-sm text-slate-400">Lowest Temp</p>
          <h3 className="mt-2 text-2xl font-bold text-emerald-400">
            {minTemp.toFixed(1)}°C
          </h3>
        </div>

        <div className="rounded-2xl border border-orange-400/10 bg-slate-950 p-5">
          <p className="text-sm text-slate-400">Analyzed Hotspots</p>
          <h3 className="mt-2 text-2xl font-bold text-orange-400">
            {areas.length}
          </h3>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-cyan-400/10 bg-slate-950 p-5">
          <h3 className="mb-4 text-lg font-semibold text-white">
            Top 10 Hottest Localities
          </h3>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topAreas}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="rank" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  formatter={(value) => [`${Number(value).toFixed(1)}°C`, 'Temperature']}
                  labelFormatter={(_, payload) =>
                    payload?.[0]?.payload?.area || 'Area'
                  }
                  contentStyle={{
                    background: '#020617',
                    border: '1px solid #334155',
                    color: '#fff',
                  }}
                />
                <Bar dataKey="temperature" fill="#ef4444" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-cyan-400/10 bg-slate-950 p-5">
          <h3 className="mb-4 text-lg font-semibold text-white">
            Risk Distribution
          </h3>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={riskDistribution} dataKey="count" nameKey="risk" outerRadius={95} label>
                  {riskDistribution.map((entry) => (
                    <Cell key={entry.risk} fill={COLORS[entry.risk] || COLORS.Unknown} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: '#fff',
                    border: '1px solid #334155',
                    color: '#fff',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-cyan-400/10 bg-slate-950 p-5 lg:col-span-2">
          <h3 className="mb-4 text-lg font-semibold text-white">
            Average Temperature by Risk
          </h3>

          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={avgTempByRisk}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="risk" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  formatter={(value) => [`${value}°C`, 'Average Temp']}
                  contentStyle={{
                    background: '#020617',
                    border: '1px solid #334155',
                    color: '#fff',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="avgTemp"
                  stroke="#22d3ee"
                  strokeWidth={3}
                  dot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-cyan-400/10 bg-slate-950 p-5">
        <h3 className="mb-4 text-lg font-semibold text-white">
          Localities Ranked by Temperature
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-3">Rank</th>
                <th className="py-3">Locality</th>
                <th className="py-3">Temperature</th>
                <th className="py-3">Risk</th>
                <th className="py-3">Recommendation</th>
              </tr>
            </thead>

            <tbody>
              {areas.slice(0, 20).map((item, index) => (
                <tr key={`${item.area}-${index}`} className="border-b border-slate-900 text-slate-300">
                  <td className="py-3">#{index + 1}</td>
                  <td className="py-3 font-medium text-white">{item.area}</td>
                  <td className="py-3 font-semibold text-red-400">
                    {item.temperature.toFixed(1)}°C
                  </td>
                  <td className="py-3">
                    <span
                      className="rounded-full px-3 py-1 text-xs font-medium text-white"
                      style={{
                        backgroundColor: COLORS[item.risk] || COLORS.Unknown,
                      }}
                    >
                      {item.risk}
                    </span>
                  </td>
                  <td className="py-3 text-slate-400">{item.recommendation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}