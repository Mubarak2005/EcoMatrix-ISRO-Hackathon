export default function MethodologyStep({ step, title, description, isLast }) {
  return (
    <div className="relative flex gap-5 sm:gap-6">
      <div className="flex flex-col items-center">
        <div className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-full glass border-cyan-400/30 flex items-center justify-center font-display font-bold text-cyan-400">
          {String(step).padStart(2, '0')}
        </div>
        {!isLast && <div className="w-px flex-1 bg-gradient-to-b from-cyan-400/30 to-transparent mt-2" />}
      </div>
      <div className="pb-10">
        <h3 className="font-display font-semibold text-white text-lg mb-1.5">{title}</h3>
        <p className="text-slate-400 text-sm leading-relaxed max-w-xl">{description}</p>
      </div>
    </div>
  )
}
