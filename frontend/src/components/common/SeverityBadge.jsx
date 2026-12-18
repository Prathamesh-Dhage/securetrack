import { SEVERITY_STYLES } from '../../utils/helpers';

export default function SeverityBadge({ severity }) {
  const classes = SEVERITY_STYLES[severity] || 'bg-slate-500/20 text-slate-300 border-slate-500/30';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${classes}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {severity || 'Unknown'}
    </span>
  );
}
