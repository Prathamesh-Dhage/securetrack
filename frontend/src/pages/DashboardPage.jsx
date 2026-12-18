import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Flame,
  Gauge,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { dashboardApi } from '../api/dashboardApi';
import {
  AlertBanner,
  EmptyState,
  LoadingSpinner,
  SeverityBadge,
  StatCard,
  StatusBadge,
} from '../components/common';
import { formatDate, SEVERITY_CHART_COLORS } from '../utils/helpers';

const EMPTY_SUMMARY = {
  stats: {
    totalVulnerabilities: 0,
    criticalVulnerabilities: 0,
    highRiskVulnerabilities: 0,
    openIncidents: 0,
    resolvedIncidents: 0,
    overallRiskScore: 0,
  },
  severityDistribution: [],
  monthlyIncidentTrend: [],
  recentIncidents: [],
  latestVulnerabilities: [],
};

export default function DashboardPage() {
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [loading, setLoading] = useState(true);
  const [apiNotice, setApiNotice] = useState(null);

  const loadDashboard = async () => {
    setLoading(true);
    setApiNotice(null);
    try {
      const data = await dashboardApi.getSummary();
      setSummary({
        ...EMPTY_SUMMARY,
        ...data,
        stats: { ...EMPTY_SUMMARY.stats, ...(data?.stats || {}) },
      });
    } catch (error) {
      setSummary(EMPTY_SUMMARY);
      setApiNotice(
        error.response?.data?.message ||
          'Unable to fetch dashboard metrics from the backend API. Ensure Express and MongoDB are running.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading security overview metrics..." />;
  }

  const { stats, severityDistribution, monthlyIncidentTrend, recentIncidents, latestVulnerabilities } = summary;

  return (
    <div className="space-y-6">
      {/* Header Action Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Enterprise Security Posture</h2>
          <p className="text-sm text-slate-400">
            Live vulnerability exposure, incident response velocity, and calculated risk metrics.
          </p>
        </div>
        <button type="button" onClick={loadDashboard} className="cyber-btn-secondary self-start sm:self-auto">
          <RefreshCw className="h-4 w-4" />
          Refresh Telemetry
        </button>
      </div>

      {apiNotice && (
        <AlertBanner
          variant="info"
          title="Waiting for Backend API Connection"
          message={apiNotice}
          onDismiss={() => setApiNotice(null)}
        />
      )}

      {/* 6 Security Overview Cards */}
      <section aria-label="Security Overview Statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Vulnerabilities"
          value={stats.totalVulnerabilities}
          subtitle="Tracked across all assets"
          icon={ShieldAlert}
          accent="cyan"
        />
        <StatCard
          title="Critical Vulnerabilities"
          value={stats.criticalVulnerabilities}
          subtitle="Immediate remediation required"
          icon={Flame}
          accent="rose"
        />
        <StatCard
          title="High-Risk Vulnerabilities"
          value={stats.highRiskVulnerabilities}
          subtitle="Prioritized for current sprint"
          icon={AlertTriangle}
          accent="orange"
        />
        <StatCard
          title="Open Security Incidents"
          value={stats.openIncidents}
          subtitle="Active triage & containment"
          icon={ShieldCheck}
          accent="amber"
        />
        <StatCard
          title="Resolved Incidents"
          value={stats.resolvedIncidents}
          subtitle="Closed with documented notes"
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Overall Security Risk Score"
          value={`${stats.overallRiskScore} / 25`}
          subtitle="Derived from latest assessments"
          icon={Gauge}
          accent="blue"
        />
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Vulnerability Severity Pie Chart */}
        <div className="cyber-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-100">Vulnerabilities by Severity</h3>
              <p className="text-xs text-slate-400">Distribution across Critical, High, Medium, and Low</p>
            </div>
          </div>

          {severityDistribution.length === 0 ? (
            <EmptyState
              title="No vulnerability data yet"
              description="Severity distribution chart will render automatically from MongoDB records."
            />
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={severityDistribution}
                    dataKey="count"
                    nameKey="severity"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={95}
                    paddingAngle={4}
                  >
                    {severityDistribution.map((entry) => (
                      <Cell
                        key={entry.severity}
                        fill={SEVERITY_CHART_COLORS[entry.severity] || '#38bdf8'}
                        stroke="rgba(15, 23, 42, 0.9)"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b1120',
                      borderColor: '#1e293b',
                      borderRadius: '0.75rem',
                      color: '#f1f5f9',
                    }}
                    itemStyle={{ color: '#f1f5f9' }}
                    labelStyle={{ color: '#94a3b8' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', color: '#cbd5e1' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Monthly Incident Trend Chart */}
        <div className="cyber-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-100">Monthly Incident Trend</h3>
              <p className="text-xs text-slate-400">Reported security incidents over recent months</p>
            </div>
          </div>

          {monthlyIncidentTrend.length === 0 ? (
            <EmptyState
              title="No incident trend data yet"
              description="Monthly incident trend visualization will populate once incidents are logged."
            />
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyIncidentTrend}>
                  <defs>
                    <linearGradient id="incidentCyanGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b1120',
                      borderColor: '#1e293b',
                      borderRadius: '0.75rem',
                      color: '#f1f5f9',
                    }}
                    itemStyle={{ color: '#f1f5f9' }}
                    labelStyle={{ color: '#94a3b8' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="incidents"
                    stroke="#22d3ee"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#incidentCyanGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {/* Recent Tables Row */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Recent Security Incidents */}
        <div className="cyber-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
            <div>
              <h3 className="text-base font-semibold text-slate-100">Recent Security Incidents</h3>
              <p className="text-xs text-slate-400">Latest reported threats and operational events</p>
            </div>
            <Link
              to="/incidents"
              className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="p-5">
            {recentIncidents.length === 0 ? (
              <EmptyState
                title="No recent incidents"
                description="Reported incidents will appear here in chronological order."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                      <th className="pb-3 font-medium">Incident</th>
                      <th className="pb-3 font-medium">Severity</th>
                      <th className="pb-3 font-medium">Status</th>
                      <th className="pb-3 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {recentIncidents.map((inc) => (
                      <tr key={inc._id} className="transition hover:bg-navy-800/40">
                        <td className="py-3 pr-3 font-medium text-slate-200">{inc.title}</td>
                        <td className="py-3 pr-3">
                          <SeverityBadge severity={inc.severity} />
                        </td>
                        <td className="py-3 pr-3">
                          <StatusBadge status={inc.status} />
                        </td>
                        <td className="py-3 text-xs text-slate-400">{formatDate(inc.reportedDate || inc.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Latest Vulnerability Reports */}
        <div className="cyber-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
            <div>
              <h3 className="text-base font-semibold text-slate-100">Latest Vulnerability Reports</h3>
              <p className="text-xs text-slate-400">Most recently identified asset weaknesses</p>
            </div>
            <Link
              to="/vulnerabilities"
              className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="p-5">
            {latestVulnerabilities.length === 0 ? (
              <EmptyState
                title="No vulnerability reports"
                description="Newly logged CVEs and system findings will appear here."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                      <th className="pb-3 font-medium">Title</th>
                      <th className="pb-3 font-medium">Asset</th>
                      <th className="pb-3 font-medium">Severity</th>
                      <th className="pb-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {latestVulnerabilities.map((vuln) => (
                      <tr key={vuln._id} className="transition hover:bg-navy-800/40">
                        <td className="py-3 pr-3 font-medium text-slate-200">{vuln.title}</td>
                        <td className="py-3 pr-3 font-mono text-xs text-slate-400">{vuln.affectedAsset}</td>
                        <td className="py-3 pr-3">
                          <SeverityBadge severity={vuln.severity} />
                        </td>
                        <td className="py-3">
                          <StatusBadge status={vuln.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
