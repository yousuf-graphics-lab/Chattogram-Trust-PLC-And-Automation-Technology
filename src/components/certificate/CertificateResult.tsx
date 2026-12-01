/* ============================================================
   Certificate Result — Premium Verification Display
   ============================================================ */

import { useState, useCallback } from 'react';
import {
  ShieldCheck, AlertCircle, FileText, CheckCircle2, Download, Copy,
  Image as ImageIcon, Award, Shield, ZoomIn, ZoomOut,
} from 'lucide-react';
import { getCertificateFileUrl } from '@/lib/certificates';
import type { Certificate } from '@/types';

interface CertificateResultProps {
  certificate: Certificate;
  onClose: () => void;
}

const STATUS_CONFIG: Record<Certificate['status'], { label: string; color: string; icon: React.ElementType }> = {
  valid: { label: 'Verified — Authentic Certificate', color: 'text-electric-600 dark:text-electric-400 border-electric-500/30 bg-electric-500/10', icon: ShieldCheck },
  revoked: { label: 'Certificate Revoked', color: 'text-red-600 dark:text-red-400 border-red-500/30 bg-red-500/10', icon: AlertCircle },
  suspended: { label: 'Certificate Suspended', color: 'text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/10', icon: AlertCircle },
  pending: { label: 'Certificate Pending', color: 'text-blue-600 dark:text-blue-400 border-blue-500/30 bg-blue-500/10', icon: AlertCircle },
  expired: { label: 'Certificate Expired', color: 'text-red-600 dark:text-red-400 border-red-500/30 bg-red-500/10', icon: AlertCircle },
};

export function CertificateResult({ certificate, onClose }: CertificateResultProps) {
  const [copied, setCopied] = useState(false);
  const [zoom, setZoom] = useState(100);
  const config = STATUS_CONFIG[certificate.status];
  const isValid = certificate.status === 'valid';

  const zoomIn = useCallback(() => setZoom((z) => Math.min(z + 25, 200)), []);
  const zoomOut = useCallback(() => setZoom((z) => Math.max(z - 25, 50)), []);
  const resetZoom = useCallback(() => setZoom(100), []);

  const handleDownload = async () => {
    if (!certificate.certificate_file_path) return;
    try {
      const url = await getCertificateFileUrl(certificate.certificate_file_path);
      window.open(url, '_blank');
    } catch {
      window.open(certificate.certificate_file_path, '_blank');
    }
  };

  return (
    <section className="certificate-result max-w-[1400px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 p-3 text-muted hover:text-ink hover:bg-surface2/50 rounded-full transition-all backdrop-blur-sm"
        aria-label="Close verification result"
      >
        <AlertCircle size={20} />
      </button>

      {/* Header: Institute Branding */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-electric-500/30 bg-electric-500/10 px-5 py-2 mb-6 text-[10px] font-bold uppercase tracking-widest text-electric-600 dark:text-electric-400">
          <ShieldCheck size={12} className="shrink-0" />
          OFFICIAL VERIFICATION SYSTEM
        </div>
        <div className="flex flex-col items-center gap-1">
          <div className="w-20 h-20 rounded-full border-4 border-electric-500 flex items-center justify-center mx-auto mb-3 shadow-[0_0_25px_rgba(0,102,255,0.35)]">
            <Award size={34} className="text-electric-500" />
          </div>
          <h2 className="text-5xl font-black tracking-tight text-ink leading-none sm:text-6xl">
            Chattogram Trust PLC
          </h2>
          <h3 className="text-2xl font-bold text-electric-600 dark:text-electric-400 tracking-wide">
            &amp; Automation Technology
          </h3>
          <p className="text-xs text-muted uppercase tracking-widest mt-2 opacity-70">
            Industrial Automation Training Institute • Chattogram, Bangladesh
          </p>
        </div>
      </div>

      {/* Status Banner */}
      <div className={`rounded-2xl border px-8 py-5 flex items-center gap-5 mb-10 ${config.color} shadow-sm`}>
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md" style={{ backgroundColor: config.color.includes('green') ? 'rgba(34, 197, 94, 0.15)' : config.color.includes('red') ? 'rgba(239, 68, 68, 0.15)' : config.color.includes('amber') ? 'rgba(245, 158, 11, 0.15)' : 'rgba(59, 130, 246, 0.15)' }}>
          <config.icon size={26} className="shrink-0" />
        </div>
        <div>
          <p className="text-lg font-bold">{config.label}</p>
          <p className="text-sm opacity-80">
            Verified against official records of{' '}
            <span className="font-bold">Chattogram Trust PLC &amp; Automation Technology.</span>
          </p>
        </div>
      </div>

      {isValid ? (
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          {/* Left Column: Certificate Details */}
          <div className="space-y-8">
            <div className="rounded-2xl border border-line bg-surface p-8 shadow-[0_4px_20px_rgba(0,0,0,0.08)]">
              <div className="flex items-center gap-3 mb-6">
                <FileText size={22} className="text-glow shrink-0" />
                <h3 className="text-sm font-bold uppercase tracking-widest text-glow">Certificate Details</h3>
              </div>
              <dl className="space-y-5">
                <DetailRow label="Student Name" value={certificate.student_name} />
                <DetailRow label="Certificate ID" value={certificate.certificate_id} />
                <DetailRow label="Course" value={certificate.course_name} />
                <DetailRow label="Course Code" value={certificate.course_code} />
                <DetailRow label="Category" value={certificate.course_category} />
                <DetailRow label="Duration" value={certificate.course_duration} />
                {certificate.start_date && <DetailRow label="Start Date" value={new Date(certificate.start_date).toLocaleDateString('en-GB')} />}
                {certificate.completion_date && <DetailRow label="Completion Date" value={new Date(certificate.completion_date).toLocaleDateString('en-GB')} />}
                <DetailRow label="Issue Date" value={new Date(certificate.issue_date).toLocaleDateString('en-GB')} />
                {certificate.grade && <DetailRow label="Grade" value={certificate.grade} />}
                <DetailRow label="Institution" value={certificate.institution_name} />
                <DetailRow label="Status" value={certificate.status.toUpperCase()} statusBadge={certificate.status} />
              </dl>
            </div>

            {/* Actions - Only Download + Print */}
            <div className="rounded-2xl border border-line bg-surface p-8 shadow-[0_4px_20px_rgba(0,0,0,0.08)]">
              <div className="flex items-center gap-3 mb-7">
                <Shield size={20} className="text-glow shrink-0" />
                <h3 className="text-sm font-bold uppercase tracking-widest text-glow">Actions</h3>
              </div>
              <div className="space-y-4">
                {certificate.certificate_file_path && (
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="w-full flex items-center justify-center gap-4 rounded-2xl border border-line bg-surface2/50 px-6 py-5 text-base font-bold text-ink hover:border-electric-500/60 hover:text-electric-600 hover:bg-electric-500/5 transition-all active:scale-[0.97]"
                  >
                    <Download size={18} /> Download Certificate
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="w-full flex items-center justify-center gap-4 rounded-2xl border border-line bg-surface2/50 px-6 py-5 text-base font-bold text-ink hover:border-electric-500/60 hover:text-electric-600 hover:bg-electric-500/5 transition-all active:scale-[0.97]"
                >
                  <FileText size={18} /> Print Certificate
                  <span className="ml-2 text-xs text-muted opacity-60">Cmd+P</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Full Certificate Preview */}
          <div className="space-y-6">
            <div className="relative rounded-2xl border border-line bg-surface p-1 shadow-[0_8px_32px_rgba(0,0,0,0.12)] overflow-hidden">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-4 pointer-events-none" />
              <h3 className="absolute top-4 left-4 z-10 text-xs font-bold uppercase tracking-widest text-glow bg-electric-500/10 px-3 py-1.5 rounded-lg border border-electric-500/20 backdrop-blur-sm">
                Certificate Preview
              </h3>
              <div className="relative w-full h-[700px] bg-surface2/30 flex items-center justify-center overflow-hidden">
                <div
                  className="transition-transform duration-200 ease-out transform-origin-center"
                  style={{ transform: `scale(${zoom / 100})` }}
                >
                  <CertificatePreview cert={certificate} />
                </div>

                {/* Zoom Controls */}
                <div className="absolute bottom-6 right-6 z-20 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={zoomIn}
                    className="w-10 h-10 rounded-full bg-electric-600 text-white flex items-center justify-center shadow-[0_4px_12px_rgba(0,102,255,0.4)] hover:bg-electric-700 transition-all active:scale-95"
                    title="Zoom In"
                  >
                    <ZoomIn size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={resetZoom}
                    className="w-10 h-10 rounded-full bg-surface/80 border border-line text-ink flex items-center justify-center shadow-sm hover:bg-surface/100 transition-all active:scale-95"
                    title="Reset Zoom"
                  >
                    <Shield size={16} className="text-glow" />
                  </button>
                  <button
                    type="button"
                    onClick={zoomOut}
                    className="w-10 h-10 rounded-full bg-electric-600 text-white flex items-center justify-center shadow-[0_4px_12px_rgba(0,102,255,0.4)] hover:bg-electric-700 transition-all active:scale-95"
                    title="Zoom Out"
                  >
                    <ZoomOut size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-line bg-surface p-16 text-center shadow-[0_4px_20px_rgba(0,0,0,0.08)]">
          <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 border border-red-500/30 bg-red-500/5">
            <config.icon size={36} className="text-red-500" />
          </div>
          <h3 className="text-3xl font-bold text-ink mb-4">{config.label}</h3>
          <p className="text-muted max-w-md mx-auto mb-10">
            This certificate cannot be verified as authentic.
            {certificate.revocation_reason ? (
              <span className="font-bold block mt-4">Reason: {certificate.revocation_reason}</span>
            ) : ''}
          </p>
          <div className="flex justify-center gap-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-outline px-8 py-3.5 text-sm font-semibold"
            >
              Try Again
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function DetailRow({
  label,
  value,
  copyable,
  onCopy,
  statusBadge,
}: {
  label: string;
  value: string;
  copyable?: boolean;
  onCopy?: () => void;
  statusBadge?: Certificate['status'];
}) {
  return (
    <div className="flex items-baseline gap-4 border-b border-line/60 pb-4 last:border-0">
      <dt className="shrink-0 text-xs font-bold text-muted w-28 uppercase">{label}</dt>
      <dd className="flex-1 min-w-0 text-sm text-ink/90 break-words">
        {statusBadge ? (
          <span className={`rounded-full border px-3 py-1 text-[11px] font-bold uppercase ${
            statusBadge === 'valid'
              ? 'bg-green-500/15 text-green-600 dark:text-green-400 border-green-500/30'
              : statusBadge === 'revoked' || statusBadge === 'expired'
                ? 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30'
                : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30'
          }`}>
            {value}
          </span>
        ) : copyable ? (
          <span className="flex items-center gap-2">
            <span className="truncate">{value}</span>
            <button
              type="button"
              onClick={onCopy}
              className="text-muted hover:text-glow transition-colors"
              aria-label={`Copy ${label}`}
            >
              <Copy size={13} />
            </button>
          </span>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

function CertificatePreview({ cert }: { cert: Certificate }) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  const loadPreview = async () => {
    if (cert.certificate_file_path) {
      try {
        const url = await getCertificateFileUrl(cert.certificate_file_path);
        setPdfUrl(url);
      } catch {
        setPdfUrl(cert.certificate_file_path);
      }
    }
  };

  if (pdfUrl === null && cert.certificate_file_path) {
    loadPreview();
  }

  if (!cert.certificate_file_path) {
    return (
      <div className="h-[600px] flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-line bg-surface2/40 text-muted">
        <FileText size={56} className="mb-6 opacity-30" />
        <p className="text-sm font-medium">No certificate file available</p>
        <p className="text-xs text-muted/60 mt-1">Upload a certificate PDF to view preview</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative overflow-hidden bg-white rounded-xl">
      <iframe
        src={`${pdfUrl || cert.certificate_file_path}#view=FitH`}
        className="w-full h-full"
        title="Certificate preview"
        allowFullScreen
      />
    </div>
  );
}
