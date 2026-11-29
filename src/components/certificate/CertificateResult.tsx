/* ============================================================
   Certificate Result — Verification Result Display
   ============================================================ */

import { useState } from 'react';
import {
  ShieldCheck, AlertCircle, Clock, Download, Copy, Link, ExternalLink, FileText, CheckCircle2,
} from 'lucide-react';
import { getCertificateFileUrl } from '@/lib/certificates';
import type { Certificate } from '@/types';

interface CertificateResultProps {
  certificate: Certificate;
  onClose: () => void;
}

const STATUS_CONFIG: Record<Certificate['status'], { label: string; color: string; icon: React.ElementType }> = {
  valid: { label: 'Verified — Authentic Certificate', color: 'text-green-600 dark:text-green-400 border-green-500/30 bg-green-500/10', icon: ShieldCheck },
  revoked: { label: 'Certificate Revoked', color: 'text-red-600 dark:text-red-400 border-red-500/30 bg-red-500/10', icon: AlertCircle },
  suspended: { label: 'Certificate Suspended', color: 'text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/10', icon: Clock },
  pending: { label: 'Certificate Pending', color: 'text-blue-600 dark:text-blue-400 border-blue-500/30 bg-blue-500/10', icon: Clock },
  expired: { label: 'Certificate Expired', color: 'text-red-600 dark:text-red-400 border-red-500/30 bg-red-500/10', icon: AlertCircle },
};

export function CertificateResult({ certificate, onClose }: CertificateResultProps) {
  const [copied, setCopied] = useState(false);
  const config = STATUS_CONFIG[certificate.status];
  const isValid = certificate.status === 'valid';

  const copyText = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = async () => {
    if (!certificate.certificate_file_path) return;
    try {
      const url = await getCertificateFileUrl(certificate.certificate_file_path);
      window.open(url, '_blank');
    } catch {
      // Fallback: try direct path
      window.open(certificate.certificate_file_path, '_blank');
    }
  };

  return (
    <section className="certificate-result max-w-4xl mx-auto">
      <button
        type="button"
        onClick={onClose}
        className="absolute top-0 right-0 -mx-4 -my-4 p-2 text-muted hover:text-ink transition-colors"
        aria-label="Close verification result"
      >
        <AlertCircle size={20} />
      </button>

      {/* Status Banner */}
      <div className={`rounded-lg border px-4 py-3 flex items-center gap-3 mb-6 ${config.color}`}>
        <config.icon size={20} className="shrink-0" />
        <div>
          <p className="text-sm font-bold">{config.label}</p>
          <p className="text-xs opacity-80">
            This certificate has been verified against the official records of{' '}
            <span className="font-semibold">Chattogram Trust PLC &amp; Automation Technology.</span>
          </p>
        </div>
      </div>

      {isValid ? (
        <div className="grid gap-6 md:grid-cols-2">
          {/* Certificate Details */}
          <div className="space-y-5">
            <div className="rounded-md border border-line bg-surface p-5">
              <h3 className="text-xs font-bold uppercase tracking-widest text-glow mb-4">Certificate Details</h3>
              <dl className="space-y-3">
                                <DetailRow label="Student Name" value={certificate.student_name} />
                <DetailRow label="Certificate ID" value={certificate.certificate_id} copyable onCopy={() => copyText(certificate.certificate_id)} />
                <DetailRow label="Course" value={certificate.course_name} />
                <DetailRow label="Course Code" value={certificate.course_code} />
                <DetailRow label="Category" value={certificate.course_category} />
                <DetailRow label="Duration" value={certificate.course_duration} />
                {certificate.start_date && <DetailRow label="Start Date" value={new Date(certificate.start_date).toLocaleDateString('en-GB')} />}
                {certificate.completion_date && <DetailRow label="Completion Date" value={new Date(certificate.completion_date).toLocaleDateString('en-GB')} />}
                <DetailRow label="Issue Date" value={new Date(certificate.issue_date).toLocaleDateString('en-GB')} />
                {certificate.grade && <DetailRow label="Grade" value={certificate.grade} />}
                {certificate.trainer_name && <DetailRow label="Trainer" value={certificate.trainer_name} />}
                <DetailRow label="Institution" value={certificate.institution_name} />
                <DetailRow label="Status" value={certificate.status.toUpperCase()} statusBadge={certificate.status} />
              </dl>
            </div>

            {/* Actions */}
            <div className="rounded-md border border-line bg-surface p-5">
              <h3 className="text-xs font-bold uppercase tracking-widest text-glow mb-4">Actions</h3>
              <div className="grid gap-2">
                {certificate.certificate_file_path && (
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="flex items-center gap-2 rounded-md border border-line bg-surface2/60 px-3 py-2 text-xs font-bold text-ink hover:border-glow/50 hover:text-glow"
                  >
                    <Download size={14} /> Download Certificate
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-2 rounded-md border border-line bg-surface2/60 px-3 py-2 text-xs font-bold text-ink hover:border-glow/50 hover:text-glow"
                >
                  <FileText size={14} /> Print Certificate
                </button>
                <button
                  type="button"
                  onClick={() => copyText(certificate.verification_url)}
                  className="flex items-center gap-2 rounded-md border border-line bg-surface2/60 px-3 py-2 text-xs font-bold text-ink hover:border-glow/50 hover:text-glow"
                >
                  {copied ? <CheckCircle2 size={14} className="text-green-400" /> : <Link size={14} />}
                  Copy Verification Link
                </button>
                <a
                  href={certificate.verification_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-md border border-line bg-surface2/60 px-3 py-2 text-xs font-bold text-ink hover:border-glow/50 hover:text-glow"
                >
                  <ExternalLink size={14} /> Open Verification Page
                </a>
              </div>
            </div>
          </div>

          {/* Certificate Preview */}
          <div className="space-y-5">
            <div className="rounded-md border border-line bg-surface p-1">
              <h3 className="text-xs font-bold uppercase tracking-widest text-glow mb-3 px-5">Certificate Preview</h3>
              <CertificatePreview cert={certificate} />
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-line bg-surface p-8 text-center">
          <config.icon size={48} className="mx-auto mb-4 opacity-50" />
          <h3 className="text-xl font-bold text-ink mb-2">{config.label}</h3>
          <p className="text-muted max-w-md mx-auto mb-6">
            This certificate cannot be verified as authentic. {certificate.revocation_reason ? <span className="font-semibold">Reason: {certificate.revocation_reason}</span> : ''}
          </p>
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-outline px-4 py-2 text-xs"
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
    <div className="flex items-baseline gap-4 border-b border-line/60 pb-2 last:border-0">
      <dt className="shrink-0 text-xs font-bold text-muted w-20">{label}</dt>
      <dd className="flex-1 min-w-0 text-sm text-ink/90 break-words">
        {statusBadge ? (
          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${
            statusBadge === 'valid'
              ? 'bg-green-500/15 text-green-600 dark:text-green-400 border-green-500/30'
              : statusBadge === 'revoked' || statusBadge === 'expired'
                ? 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30'
                : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30'
          }`}>
            {value}
          </span>
        ) : copyable ? (
          <span className="flex items-center gap-1.5">
            <span className="truncate">{value}</span>
            <button
              type="button"
              onClick={onCopy}
              className="text-muted hover:text-glow transition-colors"
              aria-label={`Copy ${label}`}
            >
              <Copy size={12} />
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
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const loadPreview = async () => {
    if (!cert.certificate_file_path) return;
    try {
      const url = await getCertificateFileUrl(cert.certificate_file_path);
      setPreviewUrl(url);
    } catch {
      setPreviewUrl(cert.certificate_file_path);
    }
  };

  // Load once
  if (previewUrl === null && cert.certificate_file_path) {
    loadPreview();
  }

  if (!cert.certificate_file_path) {
    return (
      <div className="h-64 flex flex-col items-center justify-center rounded-lg border border-dashed border-line bg-surface2/40 text-muted">
        <FileText size={32} className="mb-2 opacity-50" />
        <p className="text-xs">No certificate file available</p>
      </div>
    );
  }

  const isPdf = cert.certificate_file_type?.includes('pdf') || previewUrl?.endsWith('.pdf');
  const isImage = cert.certificate_file_type?.startsWith('image/') || /\.(jpg|jpeg|png|webp)$/i.test(previewUrl || cert.certificate_file_path);

  if (isPdf) {
    return (
      <div className="h-[500px] rounded-lg border border-line overflow-hidden flex flex-col">
        <iframe
          src={`${previewUrl || cert.certificate_file_path}#view=FitH`}
          className="w-full h-full"
          title="Certificate preview"
        />
      </div>
    );
  }

  if (isImage) {
    return (
      <div className="h-[500px] rounded-lg border border-line overflow-hidden bg-surface2 flex items-center justify-center">
        <img
          src={previewUrl || cert.certificate_file_path}
          alt="Certificate preview"
          className="max-h-full max-w-full object-contain"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div className="h-64 flex flex-col items-center justify-center rounded-lg border border-line bg-surface2/40 text-muted">
      <FileText size={32} className="mb-2 opacity-50" />
      <p className="text-xs">Certificate file preview not supported</p>
    </div>
  );
}
