export default function StatCard({ icon: Icon, label, value, unit, accent = 'cyan' }) {
  const accentMap = {
    cyan: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
    emerald: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    orange: 'text-orange-400 bg-orange-400/10 border-orange-400/20',
    red: 'text-red-400 bg-red-400/10 border-red-400/20',
  }

  return (
    <div className="glass-card p-5 sm:p-6 group">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest text-slate-400 font-medium">{label}</p>
          <p className="mt-3 font-display text-3xl sm:text-4xl font-bold text-white">
            {value}
            <span className="text-lg font-medium text-slate-400 ml-1">{unit}</span>
          </p>
        </div>
        <div className={`p-2.5 rounded-xl border ${accentMap[accent]} group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  )
}
