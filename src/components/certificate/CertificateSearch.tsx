/* ============================================================
   Certificate Search — Public Verification Interface
   ============================================================ */

import { useState, useCallback } from 'react';
import { Search, X, Loader2, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';
import { getCertificateByCertificateId } from '@/lib/certificates';
import type { Certificate } from '@/types';

const ID_PLACEHOLDER = 'Enter Certificate ID (e.g. CTPLC-PLC-2026-00124)';
const ID_PATTERN = /^CTPLC-[A-Z]{2,4}-\d{4}-\d{4}$/;

interface CertificateSearchProps {
  onVerified: (cert: Certificate) => void;
  onNotFound: () => void;
  onError: (msg: string) => void;
}

export function CertificateSearch({ onVerified, onNotFound, onError }: CertificateSearchProps) {
  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'valid' | 'not-found' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const normalize = (v: string) => v.trim().toUpperCase();

  const isValidFormat = useCallback(() => ID_PATTERN.test(normalize(value)), [value]);

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage('');
    setStatus('idle');

    const id = normalize(value);
    if (!id) {
      setErrorMessage('Please enter a certificate ID.');
      return;
    }
    if (!isValidFormat()) {
      setErrorMessage(
        'Invalid format. Use CTPLC-[COURSE]-[YEAR]-[SERIAL] (e.g. CTPLC-PLC-2026-00124).'
      );
      return;
    }

    setLoading(true);
    try {
      const result = await getCertificateByCertificateId(id);
      if (result.found && result.certificate) {
        setStatus('valid');
        onVerified(result.certificate);
      } else {
        setStatus('not-found');
        onNotFound();
        setErrorMessage(result.error || 'Certificate not found in our records.');
      }
    } catch {
      setStatus('error');
      onError('Verification service temporarily unavailable. Please try again.');
      setErrorMessage('Verification service temporarily unavailable. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleVerify();
  };

  const clearInput = () => {
    setValue('');
    setErrorMessage('');
    setStatus('idle');
  };

  return (
    <section className="certificate-search max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 rounded-md border border-glow/30 bg-glow/5 px-3 py-1.5 mb-4 text-[10px] font-bold uppercase tracking-widest text-glow">
          <ShieldCheck size={14} className="shrink-0" />
          Official Verification System
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Verify Your Certificate</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted max-w-md mx-auto">
          Verify the authenticity of certificates issued by Chattogram Trust PLC &amp; Automation
          Technology. Enter your certificate ID or scan the QR code to access the certificate
          verification details.
        </p>
      </div>

      {/* Search Card */}
      <div className="rounded-md border border-line bg-surface p-6 sm:p-8 shadow-card">
        <form onSubmit={handleVerify} className="space-y-4">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted shrink-0"
            />
            <input
              id="certificate-id"
              type="text"
              placeholder={ID_PLACEHOLDER}
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (status !== 'idle') setStatus('idle');
                setErrorMessage('');
              }}
              onKeyDown={handleKeyDown}
              className="input pl-11 uppercase tracking-wide"
              autoComplete="off"
              spellCheck={false}
              disabled={loading}
            />
            {value && (
              <button
                type="button"
                onClick={clearInput}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink transition-colors"
                aria-label="Clear input"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || !value}
            className="w-full btn-primary !py-3 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Verifying…
              </>
            ) : (
              <>
                <CheckCircle2 size={18} />
                Verify Certificate
              </>
            )}
          </button>

          {/* Status indicators */}
          {status === 'valid' && (
            <div className="rounded-lg border border-green-500/30 bg-green-500/10 px-4 py-3 flex items-start gap-3">
              <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-green-400" />
              <div>
                <p className="text-sm font-bold text-green-800 dark:text-green-400">Certificate Verified</p>
                <p className="text-xs text-green-600 dark:text-green-300 mt-0.5">
                  This certificate has been verified against our official records.
                </p>
              </div>
            </div>
          )}
          {status === 'not-found' && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 flex items-start gap-3">
              <AlertCircle size={20} className="mt-0.5 shrink-0 text-red-400" />
              <div>
                <p className="text-sm font-bold text-red-800 dark:text-red-400">Certificate Not Found</p>
                <p className="text-xs text-red-600 dark:text-red-300 mt-0.5">
                  {errorMessage || 'The certificate ID could not be verified in our official records.'}
                </p>
              </div>
            </div>
          )}
          {status === 'error' && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 flex items-start gap-3">
              <AlertCircle size={20} className="mt-0.5 shrink-0 text-red-400" />
              <div>
                <p className="text-sm font-bold text-red-800 dark:text-red-400">Verification Error</p>
                <p className="text-xs text-red-600 dark:text-red-300 mt-0.5">
                  {errorMessage}
                </p>
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Format hint */}
      <p className="mt-6 text-center text-[11px] text-muted">
        Certificate IDs follow the format{' '}
        <span className="font-mono text-xs font-semibold text-ink">CTPLC-[COURSE]-[YEAR]-[SERIAL]</span>.
        Example: CTPLC-PLC-2026-00124
      </p>
    </section>
  );
}
