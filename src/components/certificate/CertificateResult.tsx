/* ============================================================
   Certificate Result — Verification Result Display (Premium)
   ============================================================ */

import { useState } from 'react';
import {
  ShieldCheck, AlertCircle, Clock, Download, Copy, Link, ExternalLink, FileText, CheckCircle2,
  Image as ImageIcon, Award, Shield, Link as LinkIcon,
} from 'lucide-react';
import { getCertificateFileUrl, getCertificateImageUrl } from '@/lib/certificates';
import type { Certificate } from '@/types';

interface CertificateResultProps {
  certificate: Certificate;
  onClose: () => void;
}

const STATUS_CONFIG: Record<Certificate['status'], { label: string; color: string; icon: React.ElementType }> = {
  valid: { label: 'Verified — Authentic Certificate', color: 'text-electric-600 dark:text-electric-400 border-electric-500/30 bg-electric-500/10', icon: ShieldCheck },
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
      window.open(certificate.certificate_file_path, '_blank');
    }
  };

  const handleDownloadImage = async () => {
    if (!certificate.certificate_image_path) return;
    try {
      const url = await getCertificateImageUrl(certificate.certificate_image_path);
      window.open(url, '_blank');
    } catch {
      window.open(certificate.certificate_image_path, '_blank');
    }
  };

  return (
    <section className="certificate-result max-w-[1200px] mx-auto w-full px-4 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={onClose}
        className="absolute top-0 right-0 -mx-4 -my-4 p-3 text-muted hover:text-ink hover:bg-surface2/50 rounded-full transition-all"
        aria-label="Close verification result"
      >
        <AlertCircle size={22} />
      </button>

      {/* Header: Institute Branding */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-3 rounded-full border border-electric-500/30 bg-electric-500/5 px-6 py-2 mb-6 text-[11px] font-bold uppercase tracking-widest text-electric-600 dark:text-electric-400">
          <ShieldCheck size={14} className="shrink-0" />
          OFFICIAL VERIFICATION SYSTEM
        </div>
        <div className="flex flex-col items-center gap-2">
          <div className="w-16 h-16 rounded-full border-4 border-electric-500 flex items-center justify-center mx-auto mb-4 shadow-[0_0_20px_rgba(0,102,255,0.3)]">
            <Award size={32} className="text-electric-500" />
          </div>
          <h2 className="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
            Chattogram Trust PLC
          </h2>
          <h3 className="text-xl font-semibold text-electric-600 dark:text-electric-400 tracking-wide">
            &amp; Automation Technology
          </h3>
          <p className="text-xs text-muted uppercase tracking-wider mt-1">
            Industrial Automation Training Institute • Chattogram, Bangladesh
          </p>
        </div>
      </div>

      {/* Status Banner */}
      <div className={`rounded-xl border px-6 py-4 flex items-center gap-4 mb-8 ${config.color}`}>
        <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: config.color.includes('green') ? 'rgba(34, 197, 94, 0.2)' : config.color.includes('red') ? 'rgba(239, 68, 68, 0.2)' : config.color.includes('amber') ? 'rgba(245, 158, 11, 0.2)' : 'rgba(59, 130, 246, 0.2)' }}>
          <config.icon size={24} className="shrink-0" />
        </div>
        <div>
          <p className="text-base font-bold">{config.label}</p>
          <p className="text-sm opacity-80">
            Verified against the official records of{' '}
            <span className="font-semibold">Chattogram Trust PLC &amp; Automation Technology.</span>
          </p>
        </div>
      </div>

      {isValid ? (
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
          {/* Left Column: Certificate Details */}
          <div className="space-y-6">
            <div className="rounded-xl border border-line bg-surface p-7 shadow-sm">
              <div className="flex items-center gap-3 mb-5">
                <FileText size={20} className="text-glow shrink-0" />
                <h3 className="text-sm font-bold uppercase tracking-widest text-glow">Certificate Details</h3>
              </div>
              <dl className="space-y-4">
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
            <div className="rounded-xl border border-line bg-surface p-7 shadow-sm">
              <div className="flex items-center gap-3 mb-5">
                <LinkIcon size={20} className="text-glow shrink-0" />
                <h3 className="text-sm font-bold uppercase tracking-widest text-glow">Actions</h3>
              </div>
              <div className="space-y-3">
                {certificate.certificate_file_path && (
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="w-full flex items-center justify-center gap-3 rounded-xl border border-line bg-surface2/50 px-5 py-4 text-sm font-bold text-ink hover:border-electric-500/50 hover:text-electric-600 hover:bg-electric-500/5 transition-all active:scale-[0.98]"
                  >
                    <Download size={16} /> Download Certificate
                  </button>
                )}
                {certificate.certificate_image_path && (
                  <button
                    type="button"
                    onClick={handleDownloadImage}
                    className="w-full flex items-center justify-center gap-3 rounded-xl border border-line bg-surface2/50 px-5 py-4 text-sm font-bold text-ink hover:border-electric-500/50 hover:text-electric-600 hover:bg-electric-500/5 transition-all active:scale-[0.98]"
                  >
                    <ImageIcon size={16} /> Download Certificate Photo
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="w-full flex items-center justify-center gap-3 rounded-xl border border-line bg-surface2/50 px-5 py-4 text-sm font-bold text-ink hover:border-electric-500/50 hover:text-electric-600 hover:bg-electric-500/5 transition-all active:scale-[0.98]"
                >
                  <FileText size={16} /> Print Certificate
                </button>
                <button
                  type="button"
                  onClick={() => copyText(certificate.verification_url)}
                  className="w-full flex items-center justify-center gap-3 rounded-xl border border-line bg-surface2/50 px-5 py-4 text-sm font-bold text-ink hover:border-electric-500/50 hover:text-electric-600 hover:bg-electric-500/5 transition-all active:scale-[0.98]"
                >
                  {copied ? <CheckCircle2 size={16} className="text-green-400" /> : <Link size={16} />}
                  Copy Verification Link
                </button>
                <a
                  href={certificate.verification_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-3 rounded-xl border border-line bg-surface2/50 px-5 py-4 text-sm font-bold text-ink hover:border-electric-500/50 hover:text-electric-600 hover:bg-electric-500/5 transition-all active:scale-[0.98]"
                >
                  <ExternalLink size={16} /> Open Verification Page
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Certificate Preview */}
          <div className="space-y-6">
            <div className="rounded-xl border border-line bg-surface p-1 shadow-sm relative overflow-hidden">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 pointer-events-none" />
              <h3 className="text-sm font-bold uppercase tracking-widest text-glow mb-4 px-6 py-3 bg-surface2/50 border-b border-line/50 flex items-center gap-2">
                <Shield size={16} className="text-electric-500" />
                Certificate Preview
              </h3>
              <div className="relative flex flex-col h-[600px]">
                <CertificatePreview cert={certificate} />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-line bg-surface p-12 text-center shadow-sm">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-500/30 bg-red-500/5">
            <config.icon size={32} className="text-red-500" />
          </div>
          <h3 className="text-2xl font-bold text-ink mb-2">{config.label}</h3>
          <p className="text-muted max-w-md mx-auto mb-8">
            This certificate cannot be verified as authentic.
            {certificate.revocation_reason ? <span className="font-semibold block mt-2">Reason: {certificate.revocation_reason}</span> : ''}
          </p>
          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="btn-outline px-6 py-3 text-sm font-semibold"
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
    <div className="flex items-baseline gap-4 border-b border-line/60 pb-3 last:border-0">
      <dt className="shrink-0 text-xs font-bold text-muted w-24">{label}</dt>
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
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const loadPreviews = async () => {
    if (cert.certificate_file_path) {
      try {
        const url = await getCertificateFileUrl(cert.certificate_file_path);
        setPdfUrl(url);
      } catch {
        setPdfUrl(cert.certificate_file_path);
      }
    }
    if (cert.certificate_image_path) {
      try {
        const url = await getCertificateImageUrl(cert.certificate_image_path);
        setImageUrl(url);
      } catch {
        setImageUrl(cert.certificate_image_path);
      }
    }
  };

  // Load once
  if ((pdfUrl === null && cert.certificate_file_path) || (imageUrl === null && cert.certificate_image_path)) {
    loadPreviews();
  }

  if (!cert.certificate_file_path && !cert.certificate_image_path) {
    return (
      <div className="h-[480px] flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-line bg-surface2/40 text-muted">
        <FileText size={48} className="mb-4 opacity-30" />
        <p className="text-sm font-medium">No certificate file available</p>
        <p className="text-xs text-muted/60 mt-1">Upload a certificate PDF or image to view preview</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {cert.certificate_file_path && (
        <div className="rounded-xl border border-line overflow-hidden flex flex-col shadow-sm">
          <div className="px-4 py-3 bg-surface2/50 border-b border-line/50">
            <div className="flex items-center gap-2">
              <FileText size={16} className="text-muted" />
              <span className="text-sm font-bold text-muted uppercase">Certificate PDF</span>
            </div>
          </div>
          <div className="h-[500px] flex items-center justify-center bg-surface2/20 relative">
            <iframe
              src={`${pdfUrl || cert.certificate_file_path}#view=FitH`}
              className="w-full h-full"
              title="Certificate preview"
            />
          </div>
        </div>
      )}
      {cert.certificate_image_path && (
        <div className="rounded-xl border border-line overflow-hidden flex flex-col shadow-sm">
          <div className="px-4 py-3 bg-surface2/50 border-b border-line/50">
            <div className="flex items-center gap-2">
              <ImageIcon size={16} className="text-muted" />
              <span className="text-sm font-bold text-muted uppercase">Certificate Photo</span>
            </div>
          </div>
          <div className="h-[500px] flex items-center justify-center bg-surface2/20 relative">
            <img
              src={imageUrl || cert.certificate_image_path}
              alt="Certificate photo preview"
              className="max-h-full max-w-full object-contain"
              loading="lazy"
            />
          </div>
        </div>
      )}
    </div>
  );
}
