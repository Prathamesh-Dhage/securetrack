import { useCallback, useEffect, useState } from 'react';
import { Eye, Pencil, Plus, Search, ShieldAlert, Trash2 } from 'lucide-react';
import { authApi } from '../api/authApi';
import { vulnerabilityApi } from '../api/vulnerabilityApi';
import {
  AlertBanner,
  EmptyState,
  LoadingSpinner,
  Modal,
  SeverityBadge,
  StatusBadge,
} from '../components/common';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/helpers';

const CATEGORIES = [
  'Injection',
  'Authentication',
  'Access Control',
  'Misconfiguration',
  'Cross-Site Scripting (XSS)',
  'Cryptography',
  'Network Security',
  'Dependency / Supply Chain',
  'Other',
];

const INITIAL_FORM = {
  title: '',
  description: '',
  category: 'Injection',
  severity: 'High',
  affectedAsset: '',
  cveId: '',
  status: 'Open',
  dateReported: new Date().toISOString().slice(0, 10),
  assignedAnalyst: '',
};

export default function VulnerabilitiesPage() {
  const { isAdmin } = useAuth();

  const [vulnerabilities, setVulnerabilities] = useState([]);
  const [analysts, setAnalysts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  // Search & Filter states
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [selectedVuln, setSelectedVuln] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [vulnData, analystData] = await Promise.all([
        vulnerabilityApi.getAll({
          search: search.trim() || undefined,
          severity: severityFilter,
          status: statusFilter,
        }),
        authApi.getAnalysts(),
      ]);
      setVulnerabilities(vulnData.vulnerabilities || []);
      setAnalysts(analystData.analysts || []);
    } catch (err) {
      setFeedback({
        variant: 'error',
        message: err.response?.data?.message || 'Failed to load vulnerabilities.',
      });
    } finally {
      setLoading(false);
    }
  }, [search, severityFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(loadData, 200);
    return () => clearTimeout(timer);
  }, [loadData]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      ...INITIAL_FORM,
      dateReported: new Date().toISOString().slice(0, 10),
    });
    setFormError('');
    setFormOpen(true);
  };

  const openEditModal = (vuln) => {
    setEditingId(vuln._id);
    setForm({
      title: vuln.title || '',
      description: vuln.description || '',
      category: vuln.category || 'Other',
      severity: vuln.severity || 'Medium',
      affectedAsset: vuln.affectedAsset || '',
      cveId: vuln.cveId || '',
      status: vuln.status || 'Open',
      dateReported: vuln.dateReported
        ? new Date(vuln.dateReported).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10),
      assignedAnalyst: vuln.assignedAnalyst?._id || '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.title.trim() || !form.description.trim() || !form.affectedAsset.trim()) {
      setFormError('Title, description, and affected asset are required.');
      return;
    }

    if (form.cveId.trim() && !/^CVE-\d{4}-\d{4,}$/i.test(form.cveId.trim())) {
      setFormError('CVE ID must match format CVE-YYYY-NNNN (e.g. CVE-2024-1234).');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        affectedAsset: form.affectedAsset.trim(),
        cveId: form.cveId.trim().toUpperCase(),
        assignedAnalyst: form.assignedAnalyst || null,
      };

      if (editingId) {
        await vulnerabilityApi.update(editingId, payload);
        setFeedback({ variant: 'success', message: 'Vulnerability updated successfully.' });
      } else {
        await vulnerabilityApi.create(payload);
        setFeedback({ variant: 'success', message: 'Vulnerability created successfully.' });
      }

      setFormOpen(false);
      loadData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save vulnerability.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await vulnerabilityApi.remove(deleteTarget._id);
      setFeedback({ variant: 'success', message: `Deleted "${deleteTarget.title}".` });
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      setFeedback({
        variant: 'error',
        message: err.response?.data?.message || 'Unable to delete vulnerability.',
      });
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Vulnerability Management</h2>
          <p className="text-sm text-slate-400">
            Identify, prioritize, and track remediation across enterprise assets.
          </p>
        </div>
        <button type="button" onClick={openCreateModal} className="cyber-btn-primary self-start sm:self-auto">
          <Plus className="h-4 w-4" />
          Add Vulnerability
        </button>
      </div>

      {feedback && (
        <AlertBanner
          variant={feedback.variant}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Search & Filters */}
      <div className="cyber-card grid grid-cols-1 gap-3 p-4 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, asset, category, or CVE ID..."
            className="cyber-input pl-9"
            aria-label="Search vulnerabilities"
          />
        </div>

        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="cyber-input"
          aria-label="Filter by severity"
        >
          <option value="All">All Severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="cyber-input"
          aria-label="Filter by status"
        >
          <option value="All">All Statuses</option>
          <option value="Open">Open</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      {/* Table */}
      <div className="cyber-card overflow-hidden p-5">
        {loading ? (
          <LoadingSpinner label="Loading vulnerabilities..." />
        ) : vulnerabilities.length === 0 ? (
          <EmptyState
            icon={ShieldAlert}
            title="No vulnerabilities match your filters"
            description="Add a new vulnerability report or clear your search/filter criteria."
            action={
              <button type="button" onClick={openCreateModal} className="cyber-btn-primary">
                <Plus className="h-4 w-4" /> Add Vulnerability
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                  <th className="pb-3 pr-4 font-medium">Vulnerability</th>
                  <th className="pb-3 pr-4 font-medium">Category</th>
                  <th className="pb-3 pr-4 font-medium">Affected Asset</th>
                  <th className="pb-3 pr-4 font-medium">CVE ID</th>
                  <th className="pb-3 pr-4 font-medium">Severity</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 pr-4 font-medium">Analyst</th>
                  <th className="pb-3 pr-4 font-medium">Reported</th>
                  <th className="pb-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {vulnerabilities.map((vuln) => (
                  <tr key={vuln._id} className="transition hover:bg-navy-800/40">
                    <td className="py-3.5 pr-4 font-medium text-slate-100">{vuln.title}</td>
                    <td className="py-3.5 pr-4 text-xs text-slate-300">{vuln.category}</td>
                    <td className="py-3.5 pr-4 font-mono text-xs text-cyan-300">{vuln.affectedAsset}</td>
                    <td className="py-3.5 pr-4 font-mono text-xs text-slate-400">{vuln.cveId || '—'}</td>
                    <td className="py-3.5 pr-4">
                      <SeverityBadge severity={vuln.severity} />
                    </td>
                    <td className="py-3.5 pr-4">
                      <StatusBadge status={vuln.status} />
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-slate-300">
                      {vuln.assignedAnalyst?.name || 'Unassigned'}
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-slate-400">{formatDate(vuln.dateReported)}</td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedVuln(vuln)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-800 hover:text-cyan-300"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(vuln)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-800 hover:text-blue-300"
                          title="Edit Vulnerability"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => isAdmin && setDeleteTarget(vuln)}
                          disabled={!isAdmin}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 disabled:cursor-not-allowed disabled:opacity-35"
                          title={isAdmin ? 'Delete Vulnerability' : 'Admin role required to delete'}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? 'Edit Vulnerability' : 'Add New Vulnerability'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          {formError && <AlertBanner variant="error" message={formError} />}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-300">Vulnerability Title *</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., SQL Injection in Customer Search API"
                className="cyber-input"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="cyber-input"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Affected Asset *</label>
              <input
                type="text"
                value={form.affectedAsset}
                onChange={(e) => setForm({ ...form, affectedAsset: e.target.value })}
                placeholder="e.g., api-gateway-prod-01"
                className="cyber-input"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Severity *</label>
              <select
                value={form.severity}
                onChange={(e) => setForm({ ...form, severity: e.target.value })}
                className="cyber-input"
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Status *</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="cyber-input"
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">CVE ID (Optional)</label>
              <input
                type="text"
                value={form.cveId}
                onChange={(e) => setForm({ ...form, cveId: e.target.value })}
                placeholder="CVE-2024-1234"
                className="cyber-input font-mono"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Date Reported</label>
              <input
                type="date"
                value={form.dateReported}
                onChange={(e) => setForm({ ...form, dateReported: e.target.value })}
                className="cyber-input"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-300">Assigned Analyst</label>
              <select
                value={form.assignedAnalyst}
                onChange={(e) => setForm({ ...form, assignedAnalyst: e.target.value })}
                className="cyber-input"
              >
                <option value="">Unassigned</option>
                {analysts.map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.name} ({a.role})
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-300">Description *</label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe technical impact, reproduction steps, and remediation advice..."
                className="cyber-input"
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">
            <button type="button" onClick={() => setFormOpen(false)} className="cyber-btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="cyber-btn-primary">
              {submitting ? 'Saving...' : editingId ? 'Save Changes' : 'Create Vulnerability'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal
        isOpen={Boolean(selectedVuln)}
        onClose={() => setSelectedVuln(null)}
        title={selectedVuln?.title || 'Vulnerability Details'}
      >
        {selectedVuln && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity={selectedVuln.severity} />
              <StatusBadge status={selectedVuln.status} />
              {selectedVuln.cveId && (
                <span className="rounded-md border border-slate-700 bg-navy-950 px-2.5 py-0.5 font-mono text-xs text-cyan-300">
                  {selectedVuln.cveId}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-800 bg-navy-950/60 p-4 text-xs">
              <div>
                <p className="text-slate-500">Category</p>
                <p className="mt-0.5 font-medium text-slate-200">{selectedVuln.category}</p>
              </div>
              <div>
                <p className="text-slate-500">Affected Asset</p>
                <p className="mt-0.5 font-mono font-medium text-cyan-300">{selectedVuln.affectedAsset}</p>
              </div>
              <div>
                <p className="text-slate-500">Assigned Analyst</p>
                <p className="mt-0.5 font-medium text-slate-200">
                  {selectedVuln.assignedAnalyst?.name || 'Unassigned'}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Date Reported</p>
                <p className="mt-0.5 font-medium text-slate-200">{formatDate(selectedVuln.dateReported)}</p>
              </div>
            </div>

            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-400">Description</p>
              <p className="whitespace-pre-line leading-relaxed text-slate-300">{selectedVuln.description}</p>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Deletion"
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-300">
          Are you sure you want to permanently delete{' '}
          <span className="font-semibold text-white">{deleteTarget?.title}</span>? This action will be
          recorded in Activity Logs.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={() => setDeleteTarget(null)} className="cyber-btn-secondary">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-500"
          >
            Delete Record
          </button>
        </div>
      </Modal>
    </div>
  );
}
