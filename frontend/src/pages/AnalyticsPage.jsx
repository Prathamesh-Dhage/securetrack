import { useEffect, useState } from 'react';
import { BarChart3, RefreshCw } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { dashboardApi } from '../api/dashboardApi';
import { AlertBanner, EmptyState, LoadingSpinner } from '../components/common';
import { SEVERITY_CHART_COLORS } from '../utils/helpers';

const TOOLTIP_PROPS = {
  contentStyle: {
    backgroundColor: '#0b1120',
    borderColor: '#1e293b',
    borderRadius: '0.75rem',
    color: '#f1f5f9',
  },
  itemStyle: { color: '#f1f5f9' },
  labelStyle: { color: '#94a3b8' },
};

const RESOLUTION_COLORS = ['#34d399', '#f43f5e'];

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await dashboardApi.getAnalytics();
      setAnalytics(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load security analytics from MongoDB.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (loading) {
    return <LoadingSpinner label="Aggregating MongoDB security analytics..." />;
  }

  const vulnerabilitiesBySeverity = analytics?.vulnerabilitiesBySeverity || [];
  const incidentsByStatus = analytics?.incidentsByStatus || [];
  const monthlyIncidentTrends = analytics?.monthlyIncidentTrends || [];
  const riskDistribution = (analytics?.riskDistribution || []).filter((r) => r.count > 0);
  const resolvedVsUnresolved = analytics?.resolvedVsUnresolved || [];
  const totalRes = resolvedVsUnresolved.reduce((acc, item) => acc + item.count, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Security Analytics</h2>
          <p className="text-sm text-slate-400">
            Visual telemetry powered by live MongoDB aggregation pipelines.
          </p>
        </div>
        <button type="button" onClick={loadAnalytics} className="cyber-btn-secondary self-start sm:self-auto">
          <RefreshCw className="h-4 w-4" />
          Refresh Charts
        </button>
      </div>

      {error && <AlertBanner variant="error" message={error} onDismiss={() => setError('')} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 1. Vulnerabilities by Severity */}
        <div className="cyber-card p-5">
          <h3 className="mb-1 text-base font-semibold text-white">Vulnerabilities by Severity</h3>
          <p className="mb-4 text-xs text-slate-400">Count of findings grouped by severity tier</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vulnerabilitiesBySeverity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="severity" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip {...TOOLTIP_PROPS} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} isAnimationActive={false}>
                  {vulnerabilitiesBySeverity.map((entry) => (
                    <Cell
                      key={entry.severity}
                      fill={SEVERITY_CHART_COLORS[entry.severity] || '#38bdf8'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Incidents by Status */}
        <div className="cyber-card p-5">
          <h3 className="mb-1 text-base font-semibold text-white">Incidents by Status</h3>
          <p className="mb-4 text-xs text-slate-400">Current workflow stage breakdown</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={incidentsByStatus}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="status" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip {...TOOLTIP_PROPS} />
                <Bar dataKey="count" fill="#06b6d4" radius={[6, 6, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Monthly Security Incident Trends */}
        <div className="cyber-card p-5 lg:col-span-2">
          <h3 className="mb-1 text-base font-semibold text-white">Monthly Security Incident Trends</h3>
          <p className="mb-4 text-xs text-slate-400">Total reported incidents vs. resolved per month</p>
          {monthlyIncidentTrends.length === 0 ? (
            <EmptyState
              icon={BarChart3}
              title="No monthly incident trends yet"
              description="Report incidents in the Incident Management page to generate trend lines."
            />
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyIncidentTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                  <Tooltip {...TOOLTIP_PROPS} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line
                    type="monotone"
                    dataKey="total"
                    name="Total Incidents"
                    stroke="#22d3ee"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="resolved"
                    name="Resolved Incidents"
                    stroke="#34d399"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* 4. Risk Distribution */}
        <div className="cyber-card p-5">
          <h3 className="mb-1 text-base font-semibold text-white">Risk Distribution</h3>
          <p className="mb-4 text-xs text-slate-400">Saved risk assessments by severity band</p>
          {riskDistribution.length === 0 ? (
            <EmptyState
              icon={BarChart3}
              title="No risk assessments saved yet"
              description="Save assessments in the Risk Calculator to view risk distribution."
            />
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskDistribution}
                    dataKey="count"
                    nameKey="riskLevel"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={92}
                    paddingAngle={4}
                    isAnimationActive={false}
                  >
                    {riskDistribution.map((entry) => (
                      <Cell
                        key={entry.riskLevel}
                        fill={SEVERITY_CHART_COLORS[entry.riskLevel] || '#38bdf8'}
                      />
                    ))}
                  </Pie>
                  <Tooltip {...TOOLTIP_PROPS} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* 5. Resolved vs Unresolved Incidents */}
        <div className="cyber-card p-5">
          <h3 className="mb-1 text-base font-semibold text-white">Resolved vs. Unresolved Incidents</h3>
          <p className="mb-4 text-xs text-slate-400">Overall incident closure ratio</p>
          {totalRes === 0 ? (
            <EmptyState
              icon={BarChart3}
              title="No incident records yet"
              description="Resolved versus unresolved breakdown will appear once incidents exist."
            />
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={resolvedVsUnresolved}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={92}
                    paddingAngle={4}
                    isAnimationActive={false}
                  >
                    {resolvedVsUnresolved.map((entry, idx) => (
                      <Cell key={entry.name} fill={RESOLUTION_COLORS[idx % RESOLUTION_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip {...TOOLTIP_PROPS} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
