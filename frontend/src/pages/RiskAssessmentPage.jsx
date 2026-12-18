import { useCallback, useEffect, useState } from 'react';
import { Calculator, Save, Trash2 } from 'lucide-react';
import { riskApi } from '../api/riskApi';
import { vulnerabilityApi } from '../api/vulnerabilityApi';
import {
  AlertBanner,
  EmptyState,
  LoadingSpinner,
  SeverityBadge,
} from '../components/common';
import { useAuth } from '../context/AuthContext';
import { classifyRiskScore, formatDateTime } from '../utils/helpers';

const LIKELIHOOD_LABELS = {
  1: '1 — Rare',
  2: '2 — Unlikely',
  3: '3 — Possible',
  4: '4 — Likely',
  5: '5 — Almost Certain',
};

const IMPACT_LABELS = {
  1: '1 — Negligible',
  2: '2 — Minor',
  3: '3 — Moderate',
  4: '4 — Major',
  5: '5 — Catastrophic',
};

const LEVEL_BANNER_STYLES = {
  Low: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  Medium: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  High: 'border-orange-500/30 bg-orange-500/10 text-orange-300',
  Critical: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
};

const MATRIX_CELL_STYLES = {
  Low: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  Medium: 'bg-amber-500/20 text-amber-200 border-amber-500/30',
  High: 'bg-orange-500/25 text-orange-200 border-orange-500/35',
  Critical: 'bg-rose-500/25 text-rose-200 border-rose-500/40',
};

export default function RiskAssessmentPage() {
  const { isAdmin } = useAuth();

  const [title, setTitle] = useState('');
  const [assetName, setAssetName] = useState('');
  const [likelihood, setLikelihood] = useState(3);
  const [impact, setImpact] = useState(4);
  const [relatedVulnerability, setRelatedVulnerability] = useState('');
  const [notes, setNotes] = useState('');

  const [assessments, setAssessments] = useState([]);
  const [vulnerabilities, setVulnerabilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const riskScore = likelihood * impact;
  const riskLevel = classifyRiskScore(riskScore);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [riskData, vulnData] = await Promise.all([
        riskApi.getAll(),
        vulnerabilityApi.getAll(),
      ]);
      setAssessments(riskData.assessments || []);
      setVulnerabilities(vulnData.vulnerabilities || []);
    } catch (err) {
      setFeedback({
        variant: 'error',
        message: err.response?.data?.message || 'Failed to load risk assessments.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!title.trim() || !assetName.trim()) {
      setFeedback({
        variant: 'error',
        message: 'Assessment title and asset name are required.',
      });
      return;
    }

    setSubmitting(true);
    try {
      await riskApi.create({
        title: title.trim(),
        assetName: assetName.trim(),
        likelihood: Number(likelihood),
        impact: Number(impact),
        relatedVulnerability: relatedVulnerability || null,
        notes: notes.trim(),
      });
      setFeedback({
        variant: 'success',
        message: `Risk assessment saved (${riskScore}/25 — ${riskLevel}).`,
      });
      setTitle('');
      setAssetName('');
      setRelatedVulnerability('');
      setNotes('');
      loadData();
    } catch (err) {
      setFeedback({
        variant: 'error',
        message: err.response?.data?.message || 'Failed to save risk assessment.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await riskApi.remove(id);
      setFeedback({ variant: 'success', message: 'Risk assessment removed.' });
      loadData();
    } catch (err) {
      setFeedback({
        variant: 'error',
        message: err.response?.data?.message || 'Unable to delete risk assessment.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Risk Assessment Calculator</h2>
        <p className="text-sm text-slate-400">
          Quantify asset risk using <span className="font-mono text-cyan-400">Risk Score = Likelihood × Impact</span> (1–25 scale).
        </p>
      </div>

      {feedback && (
        <AlertBanner
          variant={feedback.variant}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        {/* Calculator Form */}
        <form onSubmit={handleSave} className="cyber-card space-y-4 p-6 xl:col-span-3">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Calculator className="h-5 w-5 text-cyan-400" />
            <h3 className="text-base font-semibold text-white">Risk Scenario Parameters</h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Assessment Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Unpatched Public Payment API"
                className="cyber-input"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Target Asset *</label>
              <input
                type="text"
                value={assetName}
                onChange={(e) => setAssetName(e.target.value)}
                placeholder="e.g., checkout-service-prod"
                className="cyber-input"
                required
              />
            </div>
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-1 gap-5 rounded-xl border border-slate-800 bg-navy-950/60 p-4 sm:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <label htmlFor="likelihood" className="font-semibold text-slate-200">
                  Likelihood (1–5)
                </label>
                <span className="font-mono text-cyan-400">{LIKELIHOOD_LABELS[likelihood]}</span>
              </div>
              <input
                id="likelihood"
                type="range"
                min="1"
                max="5"
                value={likelihood}
                onChange={(e) => setLikelihood(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
              <div className="mt-1 flex justify-between text-[11px] font-mono text-slate-500">
                <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <label htmlFor="impact" className="font-semibold text-slate-200">
                  Impact (1–5)
                </label>
                <span className="font-mono text-cyan-400">{IMPACT_LABELS[impact]}</span>
              </div>
              <input
                id="impact"
                type="range"
                min="1"
                max="5"
                value={impact}
                onChange={(e) => setImpact(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
              <div className="mt-1 flex justify-between text-[11px] font-mono text-slate-500">
                <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span>
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Linked Vulnerability (Optional)
            </label>
            <select
              value={relatedVulnerability}
              onChange={(e) => setRelatedVulnerability(e.target.value)}
              className="cyber-input"
            >
              <option value="">None</option>
              {vulnerabilities.map((v) => (
                <option key={v._id} value={v._id}>
                  {v.title} ({v.severity})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">Mitigation / Assessment Notes</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Document compensating controls or recommended treatment..."
              className="cyber-input"
            />
          </div>

          <button type="submit" disabled={submitting} className="cyber-btn-primary">
            <Save className="h-4 w-4" />
            {submitting ? 'Saving Assessment...' : 'Save Risk Assessment'}
          </button>
        </form>

        {/* Live Score Card + 5x5 Matrix */}
        <div className="cyber-card flex flex-col justify-between space-y-5 p-6 xl:col-span-2">
          <div>
            <h3 className="text-base font-semibold text-white">Calculated Risk Indicator</h3>
            <p className="text-xs text-slate-400">Live classification based on Likelihood × Impact</p>

            <div className={`mt-4 rounded-xl border p-5 text-center ${LEVEL_BANNER_STYLES[riskLevel]}`}>
              <p className="text-xs uppercase tracking-widest opacity-80">Risk Score</p>
              <p className="mt-1 font-mono text-4xl font-bold">
                {riskScore} <span className="text-lg font-normal opacity-75">/ 25</span>
              </p>
              <p className="mt-2 text-sm font-semibold uppercase tracking-wider">{riskLevel} Risk</p>
              <p className="mt-1 text-xs opacity-80">
                {likelihood} (Likelihood) × {impact} (Impact)
              </p>
            </div>
          </div>

          {/* 5x5 Heatmap Matrix */}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              5×5 Risk Matrix
            </p>
            <div className="grid grid-cols-5 gap-1.5 text-center font-mono text-xs">
              {[5, 4, 3, 2, 1].map((lVal) =>
                [1, 2, 3, 4, 5].map((iVal) => {
                  const score = lVal * iVal;
                  const level = classifyRiskScore(score);
                  const isSelected = lVal === likelihood && iVal === impact;
                  return (
                    <button
                      key={`${lVal}-${iVal}`}
                      type="button"
                      onClick={() => {
                        setLikelihood(lVal);
                        setImpact(iVal);
                      }}
                      title={`Likelihood ${lVal} × Impact ${iVal} = ${score} (${level})`}
                      className={`rounded-md border py-2 font-semibold transition ${
                        MATRIX_CELL_STYLES[level]
                      } ${isSelected ? 'ring-2 ring-white scale-105' : 'opacity-80 hover:opacity-100'}`}
                    >
                      {score}
                    </button>
                  );
                })
              )}
            </div>
            <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] text-slate-400">
              <span>1–4: Low</span>
              <span>5–9: Medium</span>
              <span>10–16: High</span>
              <span>17–25: Critical</span>
            </div>
          </div>
        </div>
      </div>

      {/* Saved Assessments History */}
      <div className="cyber-card p-5">
        <h3 className="mb-4 text-base font-semibold text-white">Saved Risk Assessments</h3>

        {loading ? (
          <LoadingSpinner label="Loading assessment history..." />
        ) : assessments.length === 0 ? (
          <EmptyState
            icon={Calculator}
            title="No risk assessments recorded yet"
            description="Use the calculator above to score an asset risk and store it in MongoDB."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                  <th className="pb-3 pr-4 font-medium">Title</th>
                  <th className="pb-3 pr-4 font-medium">Asset</th>
                  <th className="pb-3 pr-4 font-medium">L × I</th>
                  <th className="pb-3 pr-4 font-medium">Score</th>
                  <th className="pb-3 pr-4 font-medium">Severity</th>
                  <th className="pb-3 pr-4 font-medium">Assessed By</th>
                  <th className="pb-3 pr-4 font-medium">Date</th>
                  <th className="pb-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {assessments.map((item) => (
                  <tr key={item._id} className="transition hover:bg-navy-800/40">
                    <td className="py-3 pr-4 font-medium text-slate-100">{item.title}</td>
                    <td className="py-3 pr-4 font-mono text-xs text-cyan-300">{item.assetName}</td>
                    <td className="py-3 pr-4 font-mono text-xs text-slate-300">
                      {item.likelihood} × {item.impact}
                    </td>
                    <td className="py-3 pr-4 font-mono font-bold text-white">{item.riskScore} / 25</td>
                    <td className="py-3 pr-4">
                      <SeverityBadge severity={item.riskLevel} />
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-300">{item.assessedBy?.name || '—'}</td>
                    <td className="py-3 pr-4 text-xs text-slate-400">{formatDateTime(item.createdAt)}</td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => isAdmin && handleDelete(item._id)}
                        disabled={!isAdmin}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 disabled:cursor-not-allowed disabled:opacity-35"
                        title={isAdmin ? 'Delete Assessment' : 'Admin role required to delete'}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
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
