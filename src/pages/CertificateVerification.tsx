/* ============================================================
   Certificate Verification — Public Portal Page
   Route: /certificate-verification
   ============================================================ */

import { useState, useEffect } from 'react';
import { QrCode, Scan, ArrowLeft, RotateCcw } from 'lucide-react';
import { useSeo } from '@/lib/seo';
import { SITE } from '@/lib/site';
import { CertificateSearch } from '@/components/certificate/CertificateSearch';
import { QRScanner } from '@/components/certificate/QRScanner';
import { CertificateResult } from '@/components/certificate/CertificateResult';
import type { Certificate } from '@/types';

export default function CertificateVerification() {
  useSeo({
    title: 'Certificate Verification',
    description: 'Verify the authenticity of certificates issued by Chattogram Trust PLC & Automation Technology.',
    path: '/certificate-verification',
    keywords: 'certificate verification, CTPLC, Chattogram Trust PLC, authenticate certificate',
  });

  const [scannerOpen, setScannerOpen] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [certificate, setCertificate] = useState<Certificate | null>(null);

  const handleVerified = (cert: Certificate) => {
    setCertificate(cert);
    setShowResult(true);
    setScannerOpen(false);
  };

  const handleNotFound = () => {
    // The search component handles its own not-found UI
  };

  const handleError = (msg: string) => {
    // The search component handles its own error UI
  };

  return (
    <div className="min-h-screen bg-base">
      <div className="container-x py-8 sm:py-12 lg:py-16">
        {/* Page Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 rounded-md border border-glow/30 bg-glow/5 px-3 py-1.5 mb-4 text-[10px] font-bold uppercase tracking-widest text-glow">
            <QrCode size={14} className="shrink-0" />
            Official Verification Portal
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Verify Your Certificate
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted max-w-md mx-auto">
            Verify the authenticity of certificates issued by Chattogram Trust PLC &amp;
            Automation Technology. Enter your certificate ID or scan the QR code to access the
            certificate verification details.
          </p>
        </div>

        {/* Back to Home */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-muted hover:text-glow transition-colors"
          >
            <ArrowLeft size={14} /> Back to Website
          </button>
        </div>

        {/* Main Content */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Search / Scanner Column */}
          <div className="lg:col-span-7">
            {!showResult ? (
              <div className="space-y-6">
                <div className="rounded-md border border-line bg-surface p-6 sm:p-8 shadow-card">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-extrabold text-ink">Verify by Certificate ID</h2>
                    <button
                      type="button"
                      onClick={() => setScannerOpen(true)}
                      className="flex items-center gap-2 rounded-md border border-line bg-surface2/60 px-3 py-1.5 text-xs font-bold text-ink hover:border-glow/50 hover:text-glow"
                    >
                      <Scan size={14} /> Scan QR Code
                    </button>
                  </div>
                  <CertificateSearch
                    onVerified={handleVerified}
                    onNotFound={handleNotFound}
                    onError={handleError}
                  />
                </div>
              </div>
            ) : (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setShowResult(false);
                    setCertificate(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-muted hover:text-glow transition-colors"
                >
                  <RotateCcw size={14} /> Verify Another Certificate
                </button>
              </div>
            )}
          </div>

          {/* Info Column */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-line bg-surface p-6 shadow-card">
              <h2 className="text-lg font-extrabold text-ink mb-4">How Verification Works</h2>
              <div className="space-y-5">
                <div className="flex gap-3">
                  <div className="shrink-0 w-8 h-8 rounded-md bg-glow/10 flex items-center justify-center text-glow font-bold text-xs">
                    1
                  </div>
                  <div>
                    <p className="font-semibold text-ink">Enter Certificate ID</p>
                    <p className="text-xs text-muted mt-0.5">
                      Type the certificate ID from your certificate (e.g. CTPLC-PLC-2026-00124).
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="shrink-0 w-8 h-8 rounded-md bg-glow/10 flex items-center justify-center text-glow font-bold text-xs">
                    2
                  </div>
                  <div>
                    <p className="font-semibold text-ink">Instant Verification</p>
                    <p className="text-xs text-muted mt-0.5">
                      Our system checks your certificate against official records in real time.
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <div className="shrink-0 w-8 h-8 rounded-md bg-glow/10 flex items-center justify-center text-glow font-bold text-xs">
                    3
                  </div>
                  <div>
                    <p className="font-semibold text-ink">View &amp; Download</p>
                    <p className="text-xs text-muted mt-0.5">
                      View certificate details, download the original file, or share the verification link.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-lg border border-glow/30 bg-glow/5 p-4">
                <p className="text-xs font-bold uppercase tracking-widest text-glow mb-2">
                  QR Code Scanning
                </p>
                <p className="text-xs text-muted mb-3">
                  Scan the QR code printed on your certificate using your phone camera. It will
                  automatically open the verification page.
                </p>
                <p className="text-xs font-mono text-ink break-all">
                  https://your-domain.com/verify/CTPLC-PLC-2026-00124
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* QR Scanner Modal */}
        {scannerOpen && (
          <QRScanner
            isOpen={scannerOpen}
            onClose={() => setScannerOpen(false)}
            onVerified={handleVerified}
            onNotFound={handleNotFound}
            onError={handleError}
          />
        )}

        {/* Certificate Result Modal */}
        {showResult && certificate && (
          <CertificateResult
            certificate={certificate}
            onClose={() => {
              setShowResult(false);
              setCertificate(null);
            }}
          />
        )}
      </div>
    </div>
  );
}
