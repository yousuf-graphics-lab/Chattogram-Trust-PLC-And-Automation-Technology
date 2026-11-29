/* ============================================================
   Verify Certificate — Dynamic Verification Route
   Route: /verify/:certificateId
   Used by QR code scanning — auto-verifies from URL
   ============================================================ */

import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Loader2, AlertCircle, ShieldCheck, ArrowLeft, RotateCcw } from 'lucide-react';
import { useSeo } from '@/lib/seo';
import { SITE } from '@/lib/site';
import { getCertificateByCertificateId } from '@/lib/certificates';
import { CertificateResult } from '@/components/certificate/CertificateResult';
import type { Certificate } from '@/types';

export default function VerifyCertificate() {
  const { certificateId } = useParams<{ certificateId: string }>();
  const navigate = useNavigate();
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useSeo({
    title: 'Verify Certificate',
    description: 'Verify your certificate from Chattogram Trust PLC & Automation Technology.',
    path: `/verify/${certificateId}`,
  });

  useEffect(() => {
    const verify = async () => {
      if (!certificateId) {
        setError('No certificate ID provided.');
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const result = await getCertificateByCertificateId(certificateId);
        if (result.found && result.certificate) {
          setCertificate(result.certificate);
        } else {
          setError(result.error || 'Certificate not found.');
        }
      } catch {
        setError('Verification service temporarily unavailable.');
      } finally {
        setLoading(false);
      }
    };
    verify();
  }, [certificateId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-base flex items-center justify-center">
        <div className="text-center">
          <div className="flex items-center justify-center h-12 w-12 animate-spin rounded-full border-2 border-glow/20 border-t-glow mb-3" />
          <p className="text-sm font-semibold text-ink">Verifying certificate…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-base flex items-center justify-center">
        <div className="text-center max-w-md px-6">
          <div className="flex items-center justify-center h-16 w-16 rounded-full border border-red-500/30 bg-red-500/10 mb-4">
            <AlertCircle size={32} className="text-red-400" />
          </div>
          <h2 className="text-2xl font-bold text-ink mb-2">Verification Failed</h2>
          <p className="text-muted mb-6">{error}</p>
          <div className="flex gap-2 justify-center">
            <button
              type="button"
              onClick={() => navigate('/certificate-verification')}
              className="btn-ghost px-4 py-2 text-xs"
            >
              <ArrowLeft size={14} /> Back
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-outline px-4 py-2 text-xs"
            >
              <RotateCcw size={14} /> Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!certificate) {
    return (
      <div className="min-h-screen bg-base flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted">No certificate data.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base">
      <div className="container-x py-8 sm:py-12">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-2 mb-6">
            <button
              type="button"
              onClick={() => navigate('/certificate-verification')}
              className="p-2 rounded-md border border-line bg-surface text-muted hover:text-glow hover:border-glow/50"
              aria-label="Back"
            >
              <ArrowLeft size={16} />
            </button>
            <ShieldCheck size={20} className="text-glow" />
            <h1 className="text-xl font-extrabold text-ink">Certificate Verification</h1>
          </div>

          <CertificateResult
            certificate={certificate}
            onClose={() => navigate('/certificate-verification')}
          />
        </div>
      </div>
    </div>
  );
}
