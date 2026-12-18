import { useCallback, useEffect, useState } from 'react';
import { Activity, RefreshCw } from 'lucide-react';
import { activityLogApi } from '../api/activityLogApi';
import { AlertBanner, EmptyState, LoadingSpinner } from '../components/common';
import { formatDateTime } from '../utils/helpers';

const ACTION_BADGE_MAP = {
  USER_LOGIN: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  USER_REGISTER: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  VULNERABILITY_CREATED: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  VULNERABILITY_UPDATED: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  VULNERABILITY_DELETED: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  INCIDENT_CREATED: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
  INCIDENT_UPDATED: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  INCIDENT_RESOLVED: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  INCIDENT_DELETED: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  RISK_ASSESSED: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
};

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [entityType, setEntityType] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await activityLogApi.getAll({ entityType, limit: 100 });
      setLogs(data.logs || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load activity logs.');
    } finally {
      setLoading(false);
    }
  }, [entityType]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Activity Audit Logs</h2>
          <p className="text-sm text-slate-400">
            Security audit trail of authentication, vulnerability, incident, and risk events ({total} total).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={entityType}
            onChange={(e) => setEntityType(e.target.value)}
            className="cyber-input w-48"
            aria-label="Filter logs by module"
          >
            <option value="All">All Modules</option>
            <option value="Auth">Authentication</option>
            <option value="Vulnerability">Vulnerabilities</option>
            <option value="Incident">Incidents</option>
            <option value="RiskAssessment">Risk Assessments</option>
          </select>
          <button type="button" onClick={loadLogs} className="cyber-btn-secondary shrink-0">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </div>
      </div>

      {error && <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />}

      <div className="cyber-card overflow-hidden p-5">
        {loading ? (
          <LoadingSpinner label="Loading audit log entries..." />
        ) : logs.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="No activity logs recorded yet"
            description="User logins, vulnerability changes, and incident updates will appear here automatically."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                  <th className="pb-3 pr-4 font-medium">Timestamp</th>
                  <th className="pb-3 pr-4 font-medium">Actor</th>
                  <th className="pb-3 pr-4 font-medium">Module</th>
                  <th className="pb-3 pr-4 font-medium">Action</th>
                  <th className="pb-3 font-medium">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {logs.map((log) => (
                  <tr key={log._id} className="transition hover:bg-navy-800/40">
                    <td className="py-3 pr-4 font-mono text-xs text-slate-400">
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td className="py-3 pr-4">
                      <span className="block font-medium text-slate-100">{log.userName}</span>
                      <span className="block text-[11px] text-cyan-400">{log.userRole}</span>
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-300">{log.entityType}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-flex rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${
                          ACTION_BADGE_MAP[log.action] || 'bg-slate-500/15 text-slate-300 border-slate-500/30'
                        }`}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 text-slate-300">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
