import { STATUS_STYLES } from '../../utils/helpers';

export default function StatusBadge({ status }) {
  const classes = STATUS_STYLES[status] || 'bg-slate-500/20 text-slate-300 border-slate-500/30';

  return (
    <span className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${classes}`}>
      {status || 'Unknown'}
    </span>
  );
}
