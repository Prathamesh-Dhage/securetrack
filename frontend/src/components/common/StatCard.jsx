const ACCENT_MAP = {
  cyan: {
    ring: 'border-cyan-500/20 hover:border-cyan-400/50',
    iconBg: 'bg-cyan-500/15 text-cyan-400',
    glow: 'from-cyan-500/10',
  },
  blue: {
    ring: 'border-blue-500/20 hover:border-blue-400/50',
    iconBg: 'bg-blue-500/15 text-blue-400',
    glow: 'from-blue-500/10',
  },
  rose: {
    ring: 'border-rose-500/20 hover:border-rose-400/50',
    iconBg: 'bg-rose-500/15 text-rose-400',
    glow: 'from-rose-500/10',
  },
  orange: {
    ring: 'border-orange-500/20 hover:border-orange-400/50',
    iconBg: 'bg-orange-500/15 text-orange-400',
    glow: 'from-orange-500/10',
  },
  emerald: {
    ring: 'border-emerald-500/20 hover:border-emerald-400/50',
    iconBg: 'bg-emerald-500/15 text-emerald-400',
    glow: 'from-emerald-500/10',
  },
  amber: {
    ring: 'border-amber-500/20 hover:border-amber-400/50',
    iconBg: 'bg-amber-500/15 text-amber-400',
    glow: 'from-amber-500/10',
  },
};

export default function StatCard({ title, value, subtitle, icon: Icon, accent = 'cyan' }) {
  const theme = ACCENT_MAP[accent] || ACCENT_MAP.cyan;

  return (
    <div
      className={`relative overflow-hidden rounded-xl border bg-navy-900/90 p-5 shadow-lg shadow-black/25 transition-all duration-200 hover:-translate-y-0.5 ${theme.ring}`}
    >
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b ${theme.glow} to-transparent opacity-60`}
      />
      <div className="relative flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{title}</p>
          <p className="text-2xl font-bold tracking-tight text-slate-50 font-mono">{value}</p>
          {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${theme.iconBg}`}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
}
