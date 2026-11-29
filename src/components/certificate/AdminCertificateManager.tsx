/* ============================================================
   Admin Certificate Management — Certificate Tab for Admin Dashboard
   ============================================================ */

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  Plus, Search, Trash2, Edit3, ShieldAlert, RefreshCw,
  FileText, ShieldCheck, AlertCircle, Clock, Loader2, Download,
  Image, Upload,
} from 'lucide-react';
import {
  createCertificate,
  updateCertificate,
  revokeCertificate,
  restoreCertificate,
  deleteCertificate,
  getCertificateStats,
  searchCertificates,
  getCertificateById,
  getCertificateFileUrl,
  getCertificateImageUrl,
  uploadCertificateImage,
} from '@/lib/certificates';
import type { Certificate, CertificateStatus } from '@/types';

const COURSE_OPTIONS = [
  { label: 'PLC & Automation', code: 'PLC' },
  { label: 'Advance Automation (PLC+VFD+HMI)', code: 'EIM' },
  { label: 'Industrial Electrical', code: 'IND' },
  { label: 'Motor Control', code: 'MC' },
  { label: 'Solar Power', code: 'SOL' },
  { label: 'Human Machine Interface', code: 'HMI' },
  { label: 'Variable Frequency Drive', code: 'VFD' },
] as const;

const STATUS_OPTIONS: CertificateStatus[] = ['valid', 'revoked', 'suspended', 'pending', 'expired'];

function statusBadgeClass(status: CertificateStatus): string {
  const base = 'rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase';
  switch (status) {
    case 'valid': return `${base} bg-green-500/15 text-green-600 dark:text-green-400 border-green-500/30`;
    case 'revoked': return `${base} bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30`;
    case 'expired': return `${base} bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30`;
    case 'suspended': return `${base} bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30`;
    case 'pending': return `${base} bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30`;
    default: return `${base} bg-line text-muted border-line`;
  }
}

export function AdminCertificateManager() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<CertificateStatus | 'all'>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saveLoading, setSaveLoading] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [list, st] = await Promise.all([
        searchCertificates(query, statusFilter === 'all' ? undefined : statusFilter),
        getCertificateStats(),
      ]);
      setCertificates(list);
      setStats(st);
    } catch (err) {
      setToast({ msg: 'Failed to load certificates. Is Supabase configured?', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [query, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return certificates.filter((c) => {
      const matchQuery =
        !q ||
        c.student_name.toLowerCase().includes(q) ||
        c.certificate_id.toLowerCase().includes(q) ||
        c.course_name.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'all' || c.status === statusFilter;
      return matchQuery && matchStatus;
    });
  }, [certificates, query, statusFilter]);

  const [formData, setFormData] = useState({
    student_name: '',
    course_name: '',
    course_code: 'PLC',
    course_category: 'Automation',
    course_duration: '3 Months',
    issue_date: new Date().toISOString().slice(0, 10),
    grade: '',
    trainer_name: '',
    status: 'valid' as CertificateStatus,
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setFormData({
      student_name: '',
      course_name: '',
      course_code: 'PLC',
      course_category: 'Automation',
      course_duration: '3 Months',
      issue_date: new Date().toISOString().slice(0, 10),
      grade: '',
      trainer_name: '',
      status: 'valid',
    });
    setImageFile(null);
    setImagePreview(null);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaveLoading(true);
    try {
      if (editingId) {
        await updateCertificate(editingId, {
          student_name: formData.student_name,
          course_name: formData.course_name,
          course_code: formData.course_code,
          course_category: formData.course_category,
          course_duration: formData.course_duration,
          issue_date: formData.issue_date,
          grade: formData.grade || undefined,
          trainer_name: formData.trainer_name || undefined,
          status: formData.status,
        });
        setToast({ msg: 'Certificate updated successfully.', type: 'success' });
      } else {
        await createCertificate({
          student_name: formData.student_name,
          course_name: formData.course_name,
          course_code: formData.course_code,
          course_category: formData.course_category,
          course_duration: formData.course_duration,
          issue_date: formData.issue_date,
          grade: formData.grade || undefined,
          trainer_name: formData.trainer_name || undefined,
          status: formData.status,
          certificate_image: imageFile ?? undefined,
        });
        setToast({ msg: 'Certificate issued and published for verification.', type: 'success' });
      }
      setShowForm(false);
      setEditingId(null);
      resetForm();
      await load();
    } catch (err) {
      setToast({ msg: err instanceof Error ? err.message : 'Failed to save certificate.', type: 'error' });
    } finally {
      setSaveLoading(false);
    }
  };

  const handleRevoke = async (id: string) => {
    if (!window.confirm('Are you sure you want to revoke this certificate?')) return;
    const reason = window.prompt('Revocation reason (optional):') ?? '';
    try {
      await revokeCertificate(id, reason);
      setToast({ msg: 'Certificate revoked.', type: 'success' });
      await load();
    } catch (err) {
      setToast({ msg: err instanceof Error ? err.message : 'Failed to revoke certificate.', type: 'error' });
    }
  };

  const handleRestore = async (id: string) => {
    if (!window.confirm('Restore this certificate to valid status?')) return;
    try {
      await restoreCertificate(id);
      setToast({ msg: 'Certificate restored.', type: 'success' });
      await load();
    } catch (err) {
      setToast({ msg: err instanceof Error ? err.message : 'Failed to restore certificate.', type: 'error' });
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Permanently delete this certificate record? This cannot be undone.')) return;
    try {
      await deleteCertificate(id);
      setToast({ msg: 'Certificate deleted.', type: 'success' });
      await load();
    } catch (err) {
      setToast({ msg: err instanceof Error ? err.message : 'Failed to delete certificate.', type: 'error' });
    }
  };

  const handleEdit = async (id: string) => {
    const cert = await getCertificateById(id);
    if (!cert) {
      setToast({ msg: 'Certificate not found.', type: 'error' });
      return;
    }
    setFormData({
      student_name: cert.student_name,
      trainer_name: cert.trainer_name || '',
      course_name: cert.course_name,
      course_code: cert.course_code,
      course_category: cert.course_category,
      course_duration: cert.course_duration,
      issue_date: cert.issue_date,
      grade: cert.grade || '',
      status: cert.status,
    });
    setImageFile(null);
    setImagePreview(null);
    if (cert.certificate_image_path) {
      try {
        const url = await getCertificateImageUrl(cert.certificate_image_path);
        setImagePreview(url);
      } catch {
        setImagePreview(cert.certificate_image_path);
      }
    }
    setEditingId(id);
    setShowForm(true);
  };

  const handleView = async (id: string) => {
    const cert = await getCertificateById(id);
    if (!cert) {
      setToast({ msg: 'Certificate not found.', type: 'error' });
      return;
    }
    setToast({
      msg: `${cert.student_name} — ${cert.certificate_id} (${cert.status})`,
      type: 'success',
    });
  };

  const handleDownload = async (id: string) => {
    const cert = await getCertificateById(id);
    if (!cert?.certificate_file_path) {
      setToast({ msg: 'No file attached to this certificate.', type: 'error' });
      return;
    }
    try {
      const url = await getCertificateFileUrl(cert.certificate_file_path);
      window.open(url, '_blank');
    } catch (err) {
      setToast({ msg: err instanceof Error ? err.message : 'Failed to download file.', type: 'error' });
    }
  };

  const openNew = () => {
    setEditingId(null);
    resetForm();
    setShowForm(true);
  };

  const openEdit = (cert: Certificate) => {
    setEditingId(cert.id);
    setFormData({
      student_name: cert.student_name,
      course_name: cert.course_name,
      course_code: cert.course_code,
      course_category: cert.course_category,
      course_duration: cert.course_duration,
      issue_date: cert.issue_date,
      grade: cert.grade ?? '',
      trainer_name: cert.trainer_name ?? '',
      status: cert.status,
    });
    setShowForm(true);
  };

return (
    <div className="space-y-6">
      {toast && (
        <div className={`rounded-lg border px-4 py-3 flex items-start gap-3 ${toast.type === 'success' ? 'border-green-500/30 bg-green-500/10' : 'border-red-500/30 bg-red-500/10'}`}>
          {toast.type === 'success' ? <ShieldCheck size={18} className="mt-0.5 shrink-0 text-green-400" /> : <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-400" />}
          <div>
            <p className="text-sm font-bold">{toast.msg}</p>
          </div>
          <button type="button" onClick={() => setToast(null)} className="ml-auto text-muted hover:text-ink">
            <span className="sr-only">Dismiss</span>
            &times;
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats ? (
          [
            { label: 'Total Certificates', value: stats.total, icon: FileText, color: 'text-electric-400' },
            { label: 'Valid', value: stats.valid, icon: ShieldCheck, color: 'text-green-400' },
            { label: 'Revoked', value: stats.revoked, icon: ShieldAlert, color: 'text-red-400' },
            { label: 'Suspended', value: stats.suspended, icon: AlertCircle, color: 'text-amber-400' },
            { label: 'Pending', value: stats.pending, icon: Clock, color: 'text-blue-400' },
            { label: 'Issued This Month', value: stats.issuedThisMonth, icon: RefreshCw, color: 'text-glow' },
          ].map((item, i) => (
            <div key={i} className="card p-5 text-left">
              <div className="flex items-center justify-between">
                <FileText size={20} className={item.color} />
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted">View</span>
              </div>
              <div className="mt-3 text-2xl font-extrabold text-ink">{item.value}</div>
              <div className="text-xs font-semibold text-muted">{item.label}</div>
            </div>
          ))
        ) : (
          <div className="col-span-5 animate-pulse bg-surface/50 rounded-lg h-32 flex items-center justify-center">
            <Loader2 size={20} className="animate-spin" />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input pl-11" placeholder="Search student name, certificate ID, or course..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <select className="input sm:w-48" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as CertificateStatus | 'all')}>
          <option value="all">All Status</option>
          {STATUS_OPTIONS.map((s) => <option key={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
        <button type="button" onClick={openNew} className="btn-primary !px-4 !py-2.5">
          <Plus size={14} /> Issue Certificate
        </button>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[1000px]">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-wider text-muted">
                <th className="pb-3 pr-4 font-bold">Certificate ID</th>
                <th className="pb-3 pr-4 font-bold">Student</th>
                <th className="pb-3 pr-4 font-bold">Course</th>
                <th className="pb-3 pr-4 font-bold">Issue Date</th>
                <th className="pb-3 pr-4 font-bold">Status</th>
                <th className="pb-3 pr-4 font-bold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="py-10 text-center text-sm text-muted">No certificates found.</td></tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id} className="border-b border-line hover:bg-surface2/50 transition-colors">
                    <td className="p-3 font-mono text-xs font-bold text-ink">{c.certificate_id}</td>
                    <td className="p-3 text-xs">{c.student_name}</td>
                    <td className="p-3 text-xs">{c.course_name}</td>
                    <td className="p-3 text-xs">{c.issue_date}</td>
                    <td className="p-3 text-xs">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${c.status === 'valid' ? 'bg-green-500/10 text-green-400' : c.status === 'revoked' ? 'bg-red-500/10 text-red-400' : c.status === 'suspended' ? 'bg-amber-500/10 text-amber-400' : 'bg-blue-500/10 text-blue-400'}`}>
                        {c.status.charAt(0).toUpperCase() + c.status.slice(1)}
                      </span>
                    </td>
                    <td className="p-3 text-xs">
                      <div className="flex gap-1">
                        <button onClick={() => handleEdit(c.id)} className="btn-ghost" title="Edit">
                          <Edit3 size={14} />
                        </button>
                        <button onClick={() => handleView(c.id)} className="btn-ghost" title="View">
                          <FileText size={14} />
                        </button>
                        <button onClick={() => handleDownload(c.id)} className="btn-ghost" title="Download">
                          <Download size={14} />
                        </button>
                        {c.status === 'valid' ? (
                          <button onClick={() => handleRevoke(c.id)} className="btn-ghost text-red-400" title="Revoke">
                            <Trash2 size={14} />
                          </button>
                        ) : (
                          <button onClick={() => handleRestore(c.id)} className="btn-ghost text-green-400" title="Restore">
                            <RefreshCw size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="card overflow-hidden">
          <div className="border-b border-line bg-surface2/50 px-5 py-4 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-ink">{editingId ? 'Edit Certificate' : 'Issue New Certificate'}</h2>
            <button type="button" onClick={() => setShowForm(false)} className="btn-ghost !px-2 !py-1">
              <span className="sr-only">Close</span>
              <span className="text-muted">×</span>
            </button>
          </div>
          <form onSubmit={handleSave} className="p-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label className="label">Student Full Name</label>
                <input className="input" value={formData.student_name} onChange={(e) => setFormData({ ...formData, student_name: e.target.value })} required />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="label">Trainer Name</label>
                <input className="input" value={formData.trainer_name} onChange={(e) => setFormData({ ...formData, trainer_name: e.target.value })} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <label className="label">Course Name</label>
                <input className="input" value={formData.course_name} onChange={(e) => setFormData({ ...formData, course_name: e.target.value })} required />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="label">Course Code</label>
                <select className="input" value={formData.course_code} onChange={(e) => setFormData({ ...formData, course_code: e.target.value as string })}>
                  {COURSE_OPTIONS.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="label">Course Category</label>
                <input className="input" value={formData.course_category} onChange={(e) => setFormData({ ...formData, course_category: e.target.value })} required />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="label">Duration</label>
                <input className="input" value={formData.course_duration} onChange={(e) => setFormData({ ...formData, course_duration: e.target.value })} required />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="label">Issue Date</label>
                <input type="date" className="input" value={formData.issue_date} onChange={(e) => setFormData({ ...formData, issue_date: e.target.value })} required />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="label">Grade (optional)</label>
                <input className="input" value={formData.grade} onChange={(e) => setFormData({ ...formData, grade: e.target.value })} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="label">Status</label>
                <select className="input" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value as CertificateStatus })}>
                  {STATUS_OPTIONS.map((s) => <option key={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
              </div>
            </div>

            <div className="rounded-md border border-line bg-surface2/50 p-4">
              <div className="flex items-center gap-2 mb-3">
                <ShieldCheck size={14} className="text-glow" />
                <span className="text-sm font-bold text-ink">Certificate ID Preview</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-ink">CTPLC-{formData.course_code}-{new Date().getFullYear()}-0001</span>
                <p className="text-xs text-muted">Auto-generated on save. Format: CTPLC-[COURSE]-[YEAR]-[SERIAL]</p>
              </div>
            </div>

            <div className="rounded-md border border-line bg-surface2/50 p-4">
              <div className="flex items-center gap-2 mb-3">
                <Image size={14} className="text-glow" />
                <span className="text-sm font-bold text-ink">Certificate Photo/Image (Optional)</span>
              </div>
              <div className="flex flex-col gap-3">
                <div
                  className="border-2 border-dashed border-line rounded-lg p-6 text-center hover:border-glow/50 transition-colors cursor-pointer"
                  onClick={() => imageInputRef.current?.click()}
                >
                  <Upload size={24} className="mx-auto mb-2 text-muted" />
                  <p className="text-xs font-bold text-muted mb-1">Click to upload or drag image</p>
                  <p className="text-xs text-muted">JPG, PNG • Max 5MB</p>
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (!file.type.startsWith('image/')) {
                        setToast({ msg: 'Please upload a valid image file (JPG, PNG).', type: 'error' });
                        return;
                      }
                      if (file.size > 5 * 1024 * 1024) {
                        setToast({ msg: 'Image must be under 5MB.', type: 'error' });
                        return;
                      }
                      setImageFile(file);
                      setImagePreview(URL.createObjectURL(file));
                    }}
                  />
                </div>
                {imagePreview && (
                  <div className="relative group">
                    <img
                      src={imagePreview}
                      alt="Certificate image preview"
                      className="w-full h-48 object-cover rounded-lg border border-line"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImagePreview(null);
                      }}
                      className="absolute -right-2 -top-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                      aria-label="Remove image"
                    >
                      <span className="sr-only">Remove</span>
                      <Upload size={12} className="rotate-180" />
                    </button>
                    {imageLoading && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
                        <Loader2 size={20} className="animate-spin text-white" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button type="submit" disabled={saveLoading} className={saveLoading ? 'btn-primary disabled:opacity-50' : 'btn-primary'}>
                {saveLoading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : editingId ? <span>Update Certificate</span> : <span>Issue Certificate</span>}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-ghost">Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
)
}
