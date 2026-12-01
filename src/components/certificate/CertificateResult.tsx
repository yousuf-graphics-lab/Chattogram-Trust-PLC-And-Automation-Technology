/* ============================================================
   Certificate Result — Full Preview Redesign
   ============================================================ */

import { useState, useCallback } from 'react';
import {
  ShieldCheck, AlertCircle, FileText, Download, Link,
  Image as ImageIcon, Award, Shield, ZoomIn, ZoomOut,
  RotateCcw, List, Maximize, Copy, ExternalLink, RotateCw,
  Undo, Redo,
} from 'lucide-react';
import { getCertificateFileUrl } from '@/lib/certificates';
import type { Certificate } from '@/types';

interface CertificateResultProps {
  certificate: Certificate;
  onClose: () => void;
}

const STATUS_CONFIG: Record<Certificate['status'], { label: string; color: string; icon: React.ElementType }> = {
  valid: { label: 'Authentic & Active', color: 'text-green-400 border-green-500/30 bg-green-500/10', icon: ShieldCheck },
  revoked: { label: 'Certificate Revoked', color: 'text-red-400 border-red-500/30 bg-red-500/10', icon: AlertCircle },
  suspended: { label: 'Certificate Suspended', color: 'text-amber-400 border-amber-500/30 bg-amber-500/10', icon: AlertCircle },
  pending: { label: 'Certificate Pending', color: 'text-blue-400 border-blue-500/30 bg-blue-500/10', icon: AlertCircle },
  expired: { label: 'Certificate Expired', color: 'text-red-400 border-red-500/30 bg-red-500/10', icon: AlertCircle },
};

export function CertificateResult({ certificate, onClose }: CertificateResultProps) {
  const [copied, setCopied] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);
  const config = STATUS_CONFIG[certificate.status];
  const isValid = certificate.status === 'valid';

  const zoomIn = useCallback(() => setZoom((z) => Math.min(z + 25, 300)), []);
  const zoomOut = useCallback(() => setZoom((z) => Math.max(z - 25, 25)), []);
  const resetZoom = useCallback(() => setZoom(100), []);
  const rotateLeft = useCallback(() => setRotation((r) => r - 90), []);
  const rotateRight = useCallback(() => setRotation((r) => r + 90), []);

  const handleDownload = async () => {
    if (!certificate.certificate_file_path) return;
    try {
      const url = await getCertificateFileUrl(certificate.certificate_file_path);
      window.open(url, '_blank');
    } catch {
      window.open(certificate.certificate_file_path, '_blank');
    }
  };

  const handleCopyLink = async () => {
    if (!certificate.verification_url) return;
    await navigator.clipboard.writeText(certificate.verification_url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="certificate-result min-h-screen bg-[#0a0a0f] w-full px-2 sm:px-3 lg:px-4 py-2 text-ink">
      {/* Header */}
      <div className="flex items-center justify-between px-2 mb-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-surface2/80 backdrop-blur-sm border border-line text-muted hover:text-ink hover:border-glow/50 transition-all"
            aria-label="Back to Home"
          >
            <Link size={18} />
          </button>
          <div className="flex flex-col">
            <h1 className="text-xl font-black tracking-tight text-white">Certificate Preview</h1>
            <p className="text-[10px] text-muted/70">View and verify certificate details</p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/30 backdrop-blur-sm">
          <ShieldCheck size={12} className="text-green-400 shrink-0" />
          <span className="text-[10px] font-bold text-green-400 uppercase tracking-tighter">Trusted & Verified</span>
          <span className="text-[9px] text-muted/50 ml-0.5">Authenticity Guaranteed</span>
        </div>
      </div>

      {/* Main Preview Container */}
      <div className="flex flex-col lg:flex-row gap-4 min-h-[calc(100vh-7rem)] max-w-[1700px] mx-auto">
        
        {/* Left Sidebar - Thumbnails */}
        <div className="hidden lg:block w-20 flex-shrink-0 flex flex-col">
          <div className="mb-2">
            <p className="text-[9px] font-bold uppercase tracking-widest text-muted/60 mb-1 ml-1">Thumbnails</p>
          </div>
          <div className="flex flex-col items-center gap-1.5 flex-1">
            <div className="w-full h-20 rounded-xl border border-line bg-surface2/50 relative overflow-hidden shadow-sm cursor-pointer transition-all hover:border-glow/50 ring-1 ring-glow/50">
              <img
                src={certificate.certificate_file_path || ''}
                alt="Certificate page 1"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 bg-black/60 text-white text-[9px] px-1 rounded">Page 1</span>
            </div>
            <div className="w-7 h-7 rounded-lg border border-line bg-surface2/50 flex items-center justify-center text-muted text-[9px] cursor-pointer hover:border-glow/50 transition-all">
              <FileText size={12} />
            </div>
          </div>
        </div>

        {/* Main Preview Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Preview Toolbar */}
          <div className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-surface2/80 backdrop-blur-md border border-line shadow-[0_4px_20px_rgba(0,0,0,0.3)] mb-4">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-lg border border-line bg-surface text-sm font-medium text-muted px-2.5 py-1.5 hover:border-glow/50 hover:text-ink transition-all">
                <List size={12} className="text-xs" />
                <span className="text-[10px] font-medium uppercase tracking-tighter">Pages</span>
              </div>
              <button
                type="button"
                className="flex items-center gap-1.5 rounded-lg border border-line bg-surface text-sm font-medium text-muted px-2.5 py-1.5 hover:border-glow/50 hover:text-ink transition-all"
                title="Fit to Screen"
              >
                <Maximize size={12} className="text-[10px]" />
                <span className="text-[10px] font-medium uppercase tracking-tighter">Fit to Screen</span>
              </button>
              <button
                type="button"
                onClick={resetZoom}
                className="w-8 h-8 rounded-xl border border-line bg-surface flex items-center justify-center text-sm font-bold text-muted hover:border-glow/50 hover:text-ink transition-all"
                title="Refresh"
              >
                <RotateCcw size={14} />
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={zoomOut}
                className="w-8 h-8 rounded-xl border border-line bg-surface flex items-center justify-center text-sm font-bold text-muted hover:border-glow/50 hover:text-ink transition-all"
                title="Zoom Out"
              >
                −
              </button>
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg border border-line bg-surface/50 text-sm font-medium text-muted">
                <span>{zoom}%</span>
              </div>
              <button
                type="button"
                onClick={zoomIn}
                className="w-8 h-8 rounded-xl border border-line bg-surface flex items-center justify-center text-sm font-bold text-muted hover:border-glow/50 hover:text-ink transition-all"
                title="Zoom In"
              >
                +
              </button>
              <button
                type="button"
                onClick={rotateLeft}
                className="w-8 h-8 rounded-xl border border-line bg-surface flex items-center justify-center text-sm font-bold text-muted hover:border-glow/50 hover:text-ink transition-all"
                title="Undo"
              >
                <Undo size={14} />
              </button>
              <button
                type="button"
                onClick={rotateRight}
                className="w-8 h-8 rounded-xl border border-line bg-surface flex items-center justify-center text-sm font-bold text-muted hover:border-glow/50 hover:text-ink transition-all"
                title="Redo"
              >
                <Redo size={14} />
              </button>
            </div>

            <div className="flex items-center gap-1 px-3 py-1 rounded-xl border border-line bg-surface text-sm font-medium text-muted">
              <span>1</span> <span className="text-muted/50">/</span> <span>1</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex items-center gap-1.5 rounded-lg border border-line bg-surface text-sm font-medium text-muted px-2.5 py-1.5 hover:border-glow/50 hover:text-ink transition-all"
                title="Share / Copy Link"
              >
                <Copy size={14} />
                <span className="text-[10px] font-medium uppercase tracking-tighter">{copied ? 'Copied!' : 'Share / Copy Link'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 text-white font-bold shadow-[0_0_20px_rgba(59,130,246,0.4)] hover:bg-blue-500 transition-all active:scale-[0.97]"
              >
                <Download size={16} />
                <span className="text-[10px] font-medium uppercase tracking-tighter">Download PDF</span>
              </button>
            </div>
          </div>

          {/* Certificate Preview - Full Size */}
          <div className="flex-1 flex flex-col relative overflow-hidden bg-black rounded-2xl border border-line shadow-[0_8px_40px_rgba(0,0,0,0.5)] min-w-0">
            <div className="flex-1 w-full relative bg-black flex items-center justify-center overflow-hidden p-2">
              <div
                className="relative flex items-center justify-center"
                style={{
                  transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
                  transformOrigin: 'center center',
                  transition: 'transform 0.2s ease-out',
                }}
              >
                <CertificatePreview cert={certificate} />
              </div>
            </div>
          </div>

          {/* Bottom Info Bar */}
          <div className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-surface2/80 backdrop-blur-md border border-line shadow-[0_4px_20px_rgba(0,0,0,0.3)] mt-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-green-500/10 border border-green-500/30 flex items-center justify-center">
                <ShieldCheck size={12} className="text-green-400" />
              </div>
              <div>
                <p className="text-[9px] font-bold uppercase tracking-tighter text-muted">Certificate ID</p>
                <p className="text-xs font-bold text-ink">{certificate.certificate_id}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
                <Shield size={12} className="text-blue-400" />
              </div>
              <div>
                <p className="text-[9px] font-bold uppercase tracking-tighter text-muted">Issued by</p>
                <p className="text-xs font-bold text-ink max-w-[200px] truncate">{certificate.institution_name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-green-500/10 border border-green-500/30 flex items-center justify-center">
                <ShieldCheck size={12} className="text-green-400" />
              </div>
              <div>
                <p className="text-[9px] font-bold uppercase tracking-tighter text-muted">Status</p>
                <p className="text-[10px] font-bold text-green-400 uppercase tracking-tighter">{config.label}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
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
      <div className="w-full h-full flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-line bg-surface2/30 text-muted">
        <FileText size={56} className="mb-6 opacity-20" />
        <p className="text-sm font-medium">No certificate file available</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative overflow-hidden bg-white rounded-lg border border-line shadow-xl">
      <iframe
        src={`${pdfUrl || cert.certificate_file_path}#view=FitH`}
        className="w-full h-full"
        title="Certificate preview"
        allowFullScreen
      />
    </div>
  );
}
