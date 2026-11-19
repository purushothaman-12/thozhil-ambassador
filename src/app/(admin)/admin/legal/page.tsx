'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Scale,
  Plus,
  FileText,
  ShieldAlert,
  CheckCircle,
  XCircle,
  Clock,
  Download,
  AlertCircle,
  RefreshCw,
  X,
  ExternalLink,
  ChevronRight,
  Database,
  UserCheck,
  Edit2,
} from 'lucide-react';

interface LegalDoc {
  id: string;
  title: string;
  slug: string;
  version: string;
  content: string;
  effectiveAt: string;
  _count?: { consentRecords: number };
}

interface DataRequestItem {
  id: string;
  userId: string;
  type: 'EXPORT' | 'DELETION' | 'CORRECTION' | 'ACCESS';
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'REJECTED';
  details: string | null;
  responseFileUrl: string | null;
  completedAt: string | null;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    email: string | null;
    college?: { name: string } | null;
  };
}

export default function AdminLegalPage() {
  const [legalDocs, setLegalDocs] = useState<LegalDoc[]>([]);
  const [dataRequests, setDataRequests] = useState<DataRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Publish New Version Modal
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [publishForm, setPublishForm] = useState({
    title: '',
    slug: 'privacy-policy',
    version: '1.1.0',
    content: '',
  });
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);

  // Process GDPR Request Modal
  const [selectedRequest, setSelectedRequest] = useState<DataRequestItem | null>(null);
  const [requestStatus, setRequestStatus] = useState<string>('COMPLETED');
  const [requestDetails, setRequestDetails] = useState<string>('');
  const [responseFileUrl, setResponseFileUrl] = useState<string>('');
  const [isProcessingRequest, setIsProcessingRequest] = useState(false);
  const [processError, setProcessError] = useState<string | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchLegalData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/legal');
      const data = await res.json();
      if (data.success) {
        setLegalDocs(data.legalDocuments || []);
        setDataRequests(data.dataRequests || []);
      } else {
        setError(data.error || 'Failed to load legal documents and GDPR queue');
      }
    } catch (err: any) {
      setError(err.message || 'Error communicating with legal service');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLegalData();
  }, [fetchLegalData]);

  // Handle Publish Legal Doc POST /api/admin/legal
  const handlePublishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPublishing(true);
    setPublishError(null);

    try {
      const res = await fetch('/api/admin/legal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(publishForm),
      });

      const json = await res.json();
      if (json.success) {
        setToastMessage(`Published ${publishForm.title} (v${publishForm.version})!`);
        setTimeout(() => setToastMessage(null), 4000);
        setIsPublishModalOpen(false);
        fetchLegalData();
      } else {
        setPublishError(json.error || 'Failed to publish version');
      }
    } catch (err: any) {
      setPublishError(err.message || 'Network error publishing document');
    } finally {
      setIsPublishing(false);
    }
  };

  // Handle Process GDPR Request PATCH /api/admin/legal/requests/[id]
  const handleProcessRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) return;

    setIsProcessingRequest(true);
    setProcessError(null);

    try {
      const res = await fetch(`/api/admin/legal/requests/${selectedRequest.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: requestStatus,
          details: requestDetails.trim() || undefined,
          responseFileUrl: responseFileUrl.trim() || undefined,
        }),
      });

      const json = await res.json();
      if (json.success) {
        setToastMessage(`Data request marked as ${requestStatus}!`);
        setTimeout(() => setToastMessage(null), 4000);
        setSelectedRequest(null);
        fetchLegalData();
      } else {
        setProcessError(json.error || 'Failed to update data request');
      }
    } catch (err: any) {
      setProcessError(err.message || 'Network error processing data request');
    } finally {
      setIsProcessingRequest(false);
    }
  };

  const getRequestStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
            <CheckCircle className="w-3 h-3" />
            Completed
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
            <XCircle className="w-3 h-3" />
            Rejected
          </span>
        );
      case 'PROCESSING':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-full border border-sky-200">
            <RefreshCw className="w-3 h-3 animate-spin" />
            Processing
          </span>
        );
      case 'PENDING':
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
            <Clock className="w-3 h-3" />
            Pending Action
          </span>
        );
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Title & Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#0B3C5D]/10 text-[#0B3C5D] font-mono">
              Governance & Data Protection
            </span>
            <span className="text-xs text-slate-500 font-mono">GDPR & DPDP Act Compliance</span>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            Legal & Data Privacy Console
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Maintain active legal terms, publish versioned policies, and fulfill user privacy & data erasure requests.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchLegalData()}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 shadow-xs transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => setIsPublishModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg bg-[#0B3C5D] text-white hover:bg-[#07263b] shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
          >
            <Plus className="w-4 h-4 text-[#F5B700]" />
            <span>Publish Policy Version</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
            <span className="font-semibold">{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <p className="flex-1">{error}</p>
          <button onClick={fetchLegalData} className="text-xs font-bold underline">
            Retry
          </button>
        </div>
      )}

      {/* Active Legal Document Versions */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#0B3C5D]" />
              Active Legal Documents & Consent Versions
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Live versions governing platform terms, cookies, and student privacy agreements.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {loading ? (
            <div className="col-span-3 py-8 text-center text-slate-400">
              Loading legal versions...
            </div>
          ) : legalDocs.length === 0 ? (
            <div className="col-span-3 py-8 text-center text-slate-400">
              No legal documents published yet.
            </div>
          ) : (
            legalDocs.map((doc) => (
              <div
                key={doc.id}
                className="p-4 rounded-xl border border-slate-200 hover:border-[#1A9BD7] bg-slate-50/50 hover:bg-white transition-all space-y-2 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-mono">
                      v{doc.version}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {new Date(doc.effectiveAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h4 className="font-display font-bold text-slate-900 text-base">{doc.title}</h4>
                  <span className="text-[10px] font-mono text-slate-500 block mb-2">
                    slug: {doc.slug}
                  </span>
                  <p className="text-xs text-slate-600 line-clamp-3">{doc.content}</p>
                </div>

                <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs">
                  <span className="text-slate-500 text-[11px]">
                    <strong className="text-slate-800 font-bold">
                      {doc._count?.consentRecords || 0}
                    </strong>{' '}
                    active consents
                  </span>
                  <span className="text-[#0A5C8F] font-semibold text-[11px]">Enforced</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* User GDPR & Privacy Data Requests Processing Queue */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900 flex items-center gap-2">
              <Database className="w-5 h-5 text-[#0B3C5D]" />
              GDPR Data Subject Access & Erasure Queue
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Review and resolve student requests for data export, correction, and account deletion.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-slate-600">
            {dataRequests.length} total requests
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 font-mono uppercase text-[11px] text-slate-500 font-bold tracking-wider">
              <tr>
                <th className="py-3 px-4">Ambassador / Student</th>
                <th className="py-3 px-4">Request Type</th>
                <th className="py-3 px-4">Submitted Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Details / Response</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto text-[#1A9BD7] mb-2" />
                    Loading data requests...
                  </td>
                </tr>
              ) : dataRequests.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <UserCheck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <span className="font-semibold text-slate-700">
                      No pending GDPR data requests
                    </span>
                    <p className="text-xs text-slate-500 mt-0.5">
                      All data access and erasure queues are currently clear.
                    </p>
                  </td>
                </tr>
              ) : (
                dataRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{req.user.name}</div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {req.user.email}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-mono font-bold text-[#0A5C8F]">
                      <span className="px-2 py-0.5 rounded bg-sky-50 text-[#0B3C5D] border border-sky-100">
                        {req.type}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500">
                      {new Date(req.createdAt).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-4">{getRequestStatusBadge(req.status)}</td>

                    <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">
                      {req.details || 'No additional details.'}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedRequest(req);
                          setRequestStatus(req.status);
                          setRequestDetails(req.details || '');
                          setResponseFileUrl(req.responseFileUrl || '');
                        }}
                        className="px-2.5 py-1 rounded-md text-xs font-semibold bg-[#0B3C5D] text-white hover:bg-[#07263b] shadow-xs"
                      >
                        Process
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Publish Legal Document Modal */}
      {isPublishModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Publish New Legal Policy Version
              </h3>
              <button
                onClick={() => setIsPublishModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePublishSubmit} className="p-6 overflow-y-auto space-y-4">
              {publishError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{publishError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1 font-mono">
                  Document Title *
                </label>
                <input
                  type="text"
                  required
                  value={publishForm.title}
                  onChange={(e) => setPublishForm({ ...publishForm, title: e.target.value })}
                  placeholder="e.g. Terms of Service & Ambassador Code"
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1 font-mono">
                    Policy Slug *
                  </label>
                  <select
                    value={publishForm.slug}
                    onChange={(e) => setPublishForm({ ...publishForm, slug: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] font-semibold text-slate-900"
                  >
                    <option value="privacy-policy">privacy-policy</option>
                    <option value="terms-of-service">terms-of-service</option>
                    <option value="cookie-policy">cookie-policy</option>
                    <option value="ambassador-code">ambassador-code</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1 font-mono">
                    Version Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={publishForm.version}
                    onChange={(e) => setPublishForm({ ...publishForm, version: e.target.value })}
                    placeholder="e.g. 1.2.0"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] font-mono text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1 font-mono">
                  Document Content (Markdown / Text) *
                </label>
                <textarea
                  rows={6}
                  required
                  value={publishForm.content}
                  onChange={(e) => setPublishForm({ ...publishForm, content: e.target.value })}
                  placeholder="Paste the updated legal clauses, consent stipulations, and regulatory terms..."
                  className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] text-slate-900 font-mono"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsPublishModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPublishing}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-bold bg-[#0B3C5D] text-white hover:bg-[#07263b] shadow-xs disabled:opacity-50"
                >
                  {isPublishing && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isPublishing ? 'Publishing...' : 'Publish Version'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Process Data Request Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Process {selectedRequest.type} Request
              </h3>
              <button
                onClick={() => setSelectedRequest(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleProcessRequest} className="p-6 space-y-4">
              {processError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{processError}</span>
                </div>
              )}

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <div className="font-semibold text-slate-900">{selectedRequest.user.name}</div>
                <div className="text-slate-500 font-mono text-[11px]">
                  {selectedRequest.user.email}
                </div>
                <div className="text-slate-600">
                  Request Type:{' '}
                  <span className="font-mono font-bold text-[#0B3C5D]">
                    {selectedRequest.type}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1 font-mono">
                  Update Request Status
                </label>
                <select
                  value={requestStatus}
                  onChange={(e) => setRequestStatus(e.target.value)}
                  className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] font-semibold text-slate-900"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="PROCESSING">PROCESSING</option>
                  <option value="COMPLETED">COMPLETED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1 font-mono">
                  Response / Archive File URL (Optional)
                </label>
                <input
                  type="url"
                  value={responseFileUrl}
                  onChange={(e) => setResponseFileUrl(e.target.value)}
                  placeholder="https://storage.thozhil.org/gdpr/..."
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] font-mono text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1 font-mono">
                  Processing Notes / Reason
                </label>
                <textarea
                  rows={3}
                  value={requestDetails}
                  onChange={(e) => setRequestDetails(e.target.value)}
                  placeholder="Record fulfillment notes or rejection grounds..."
                  className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1A9BD7] text-slate-900"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedRequest(null)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessingRequest}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-bold bg-[#0B3C5D] text-white hover:bg-[#07263b] shadow-xs disabled:opacity-50"
                >
                  {isProcessingRequest && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Status</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
