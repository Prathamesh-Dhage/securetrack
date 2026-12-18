import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const VARIANTS = {
  error: {
    container: 'border-rose-500/30 bg-rose-500/10 text-rose-200',
    icon: AlertCircle,
    iconColor: 'text-rose-400',
  },
  success: {
    container: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200',
    icon: CheckCircle2,
    iconColor: 'text-emerald-400',
  },
  info: {
    container: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-100',
    icon: Info,
    iconColor: 'text-cyan-400',
  },
};

export default function AlertBanner({ variant = 'info', title, message, onDismiss }) {
  const style = VARIANTS[variant] || VARIANTS.info;
  const Icon = style.icon;

  return (
    <div
      role="alert"
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${style.container}`}
    >
      <div className="flex items-start gap-3">
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${style.iconColor}`} aria-hidden="true" />
        <div>
          {title && <p className="font-semibold">{title}</p>}
          {message && <p className="text-xs opacity-90 mt-0.5">{message}</p>}
        </div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="rounded-md p-1 opacity-70 transition hover:bg-white/10 hover:opacity-100"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
