import { hotspots } from '../data/mockData.js'
import { Flame } from 'lucide-react'

function tempColorClass(temp) {
  if (temp >= 52) return 'text-red-400'
  if (temp >= 47) return 'text-orange-400'
  if (temp >= 43) return 'text-amber-300'
  return 'text-emerald-400'
}

export default function HotspotTable() {
  return (
    <div className="overflow-x-auto rounded-2xl border border-cyan-400/10">
      <table className="w-full text-sm min-w-[520px]">
        <thead>
          <tr className="bg-navy-800/60 text-slate-400 uppercase text-xs tracking-wider">
            <th className="px-4 py-3 text-left font-medium">Rank</th>
            <th className="px-4 py-3 text-left font-medium">Area</th>
            <th className="px-4 py-3 text-right font-medium">LST (°C)</th>
            <th className="px-4 py-3 text-left font-medium hidden sm:table-cell">Severity</th>
          </tr>
        </thead>
        <tbody>
          {hotspots.map((h) => (
            <tr
              key={h.rank}
              className="border-t border-cyan-400/5 hover:bg-cyan-400/5 transition-colors duration-150"
            >
              <td className="px-4 py-3 font-mono text-slate-400">#{h.rank}</td>
              <td className="px-4 py-3 text-slate-200 font-medium">{h.area}</td>
              <td className={`px-4 py-3 text-right font-mono font-semibold ${tempColorClass(h.temp)}`}>
                {h.temp.toFixed(1)}
              </td>
              <td className="px-4 py-3 hidden sm:table-cell">
                <span className="inline-flex items-center gap-1.5">
                  <Flame className={`w-3.5 h-3.5 ${tempColorClass(h.temp)}`} />
                  <span className="text-xs text-slate-400">
                    {h.temp >= 52 ? 'Critical' : h.temp >= 47 ? 'High' : h.temp >= 43 ? 'Moderate' : 'Elevated'}
                  </span>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
