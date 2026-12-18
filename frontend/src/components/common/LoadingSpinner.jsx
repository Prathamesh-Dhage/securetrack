export default function LoadingSpinner({ label = 'Loading security telemetry...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center" role="status" aria-live="polite">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-slate-700 border-t-cyan-400" />
      <p className="mt-3 text-sm text-slate-400">{label}</p>
    </div>
  );
}
