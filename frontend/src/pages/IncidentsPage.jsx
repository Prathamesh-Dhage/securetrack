import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { authApi } from '../api/authApi';
import { incidentApi } from '../api/incidentApi';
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

const INCIDENT_CATEGORIES = [
  'Unauthorized Access',
  'Phishing',
  'Malware / Ransomware',
  'Data Breach',
  'DDoS / Availability',
  'Insider Threat',
  'Policy Violation',
  'Other',
];

const INITIAL_FORM = {
  title: '',
  description: '',
  category: 'Unauthorized Access',
  severity: 'High',
  reportedDate: new Date().toISOString().slice(0, 10),
  assignedAnalyst: '',
  status: 'Open',
  resolutionNotes: '',
};

export default function IncidentsPage() {
  const { isAdmin } = useAuth();

  const [incidents, setIncidents] = useState([]);
  const [analysts, setAnalysts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [selectedIncident, setSelectedIncident] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [incData, analystData] = await Promise.all([
        incidentApi.getAll({
          search: search.trim() || undefined,
          severity: severityFilter,
          status: statusFilter,
        }),
        authApi.getAnalysts(),
      ]);
      setIncidents(incData.incidents || []);
      setAnalysts(analystData.analysts || []);
    } catch (err) {
      setFeedback({
        variant: 'error',
        message: err.response?.data?.message || 'Failed to load security incidents.',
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
      reportedDate: new Date().toISOString().slice(0, 10),
    });
    setFormError('');
    setFormOpen(true);
  };

  const openEditModal = (inc) => {
    setEditingId(inc._id);
    setForm({
      title: inc.title || '',
      description: inc.description || '',
      category: inc.category || 'Other',
      severity: inc.severity || 'Medium',
      reportedDate: inc.reportedDate
        ? new Date(inc.reportedDate).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10),
      assignedAnalyst: inc.assignedAnalyst?._id || '',
      status: inc.status || 'Open',
      resolutionNotes: inc.resolutionNotes || '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.title.trim() || !form.description.trim()) {
      setFormError('Incident title and description are required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        resolutionNotes: form.resolutionNotes.trim(),
        assignedAnalyst: form.assignedAnalyst || null,
      };

      if (editingId) {
        await incidentApi.update(editingId, payload);
        setFeedback({ variant: 'success', message: 'Incident updated successfully.' });
      } else {
        await incidentApi.create(payload);
        setFeedback({ variant: 'success', message: 'Security incident reported successfully.' });
      }

      setFormOpen(false);
      loadData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save incident.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await incidentApi.remove(deleteTarget._id);
      setFeedback({ variant: 'success', message: `Deleted incident "${deleteTarget.title}".` });
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      setFeedback({
        variant: 'error',
        message: err.response?.data?.message || 'Unable to delete incident.',
      });
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Incident Management</h2>
          <p className="text-sm text-slate-400">
            Report, triage, track containment, and document resolution notes for active threats.
          </p>
        </div>
        <button type="button" onClick={openCreateModal} className="cyber-btn-primary self-start sm:self-auto">
          <Plus className="h-4 w-4" />
          Report Incident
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
            placeholder="Search incidents by title, category, or description..."
            className="cyber-input pl-9"
            aria-label="Search incidents"
          />
        </div>

        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="cyber-input"
          aria-label="Filter incidents by severity"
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
          aria-label="Filter incidents by status"
        >
          <option value="All">All Statuses</option>
          <option value="Open">Open</option>
          <option value="Investigating">Investigating</option>
          <option value="Contained">Contained</option>
          <option value="Resolved">Resolved</option>
          <option value="Closed">Closed</option>
        </select>
      </div>

      {/* Table */}
      <div className="cyber-card overflow-hidden p-5">
        {loading ? (
          <LoadingSpinner label="Loading security incidents..." />
        ) : incidents.length === 0 ? (
          <EmptyState
            icon={AlertTriangle}
            title="No security incidents found"
            description="Report a new incident or adjust your filter selection."
            action={
              <button type="button" onClick={openCreateModal} className="cyber-btn-primary">
                <Plus className="h-4 w-4" /> Report Incident
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                  <th className="pb-3 pr-4 font-medium">Incident Title</th>
                  <th className="pb-3 pr-4 font-medium">Category</th>
                  <th className="pb-3 pr-4 font-medium">Severity</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 pr-4 font-medium">Assigned Analyst</th>
                  <th className="pb-3 pr-4 font-medium">Reported Date</th>
                  <th className="pb-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {incidents.map((inc) => (
                  <tr key={inc._id} className="transition hover:bg-navy-800/40">
                    <td className="py-3.5 pr-4 font-medium text-slate-100">{inc.title}</td>
                    <td className="py-3.5 pr-4 text-xs text-slate-300">{inc.category}</td>
                    <td className="py-3.5 pr-4">
                      <SeverityBadge severity={inc.severity} />
                    </td>
                    <td className="py-3.5 pr-4">
                      <StatusBadge status={inc.status} />
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-slate-300">
                      {inc.assignedAnalyst?.name || 'Unassigned'}
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-slate-400">{formatDate(inc.reportedDate)}</td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedIncident(inc)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-800 hover:text-cyan-300"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(inc)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-800 hover:text-emerald-300"
                          title="Update Status / Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => isAdmin && setDeleteTarget(inc)}
                          disabled={!isAdmin}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 disabled:cursor-not-allowed disabled:opacity-35"
                          title={isAdmin ? 'Delete Incident' : 'Admin role required to delete'}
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

      {/* Report / Update Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? 'Update Security Incident' : 'Report Security Incident'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <AlertBanner variant="error" message={formError} />}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-300">Incident Title *</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Suspicious SSH Brute-Force Attempt on Bastion Host"
                className="cyber-input"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Incident Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="cyber-input"
              >
                {INCIDENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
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
              <label className="mb-1 block text-xs font-medium text-slate-300">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="cyber-input"
              >
                <option value="Open">Open</option>
                <option value="Investigating">Investigating</option>
                <option value="Contained">Contained</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">Reported Date</label>
              <input
                type="date"
                value={form.reportedDate}
                onChange={(e) => setForm({ ...form, reportedDate: e.target.value })}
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
              <label className="mb-1 block text-xs font-medium text-slate-300">Incident Description *</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Timeline, indicators of compromise, affected systems..."
                className="cyber-input"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-300">Resolution Notes</label>
              <textarea
                rows={3}
                value={form.resolutionNotes}
                onChange={(e) => setForm({ ...form, resolutionNotes: e.target.value })}
                placeholder="Containment actions taken, root cause, and lessons learned..."
                className="cyber-input"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-800 pt-4">
            <button type="button" onClick={() => setFormOpen(false)} className="cyber-btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="cyber-btn-primary">
              <CheckCircle2 className="h-4 w-4" />
              {submitting ? 'Saving...' : editingId ? 'Update Incident' : 'Submit Incident'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal
        isOpen={Boolean(selectedIncident)}
        onClose={() => setSelectedIncident(null)}
        title={selectedIncident?.title || 'Incident Details'}
      >
        {selectedIncident && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity={selectedIncident.severity} />
              <StatusBadge status={selectedIncident.status} />
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-800 bg-navy-950/60 p-4 text-xs">
              <div>
                <p className="text-slate-500">Category</p>
                <p className="mt-0.5 font-medium text-slate-200">{selectedIncident.category}</p>
              </div>
              <div>
                <p className="text-slate-500">Assigned Analyst</p>
                <p className="mt-0.5 font-medium text-slate-200">
                  {selectedIncident.assignedAnalyst?.name || 'Unassigned'}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Reported Date</p>
                <p className="mt-0.5 font-medium text-slate-200">{formatDate(selectedIncident.reportedDate)}</p>
              </div>
              <div>
                <p className="text-slate-500">Resolved At</p>
                <p className="mt-0.5 font-medium text-slate-200">
                  {selectedIncident.resolvedAt ? formatDate(selectedIncident.resolvedAt) : 'Not resolved yet'}
                </p>
              </div>
            </div>

            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-400">Description</p>
              <p className="whitespace-pre-line leading-relaxed text-slate-300">{selectedIncident.description}</p>
            </div>

            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-400">
                Resolution Notes
              </p>
              <p className="whitespace-pre-line rounded-lg border border-slate-800 bg-navy-950/50 p-3 text-slate-300">
                {selectedIncident.resolutionNotes || 'No resolution notes documented yet.'}
              </p>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Incident Deletion"
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-300">
          Delete incident <span className="font-semibold text-white">{deleteTarget?.title}</span>? This cannot
          be undone.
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
            Delete Incident
          </button>
        </div>
      </Modal>
    </div>
  );
}
