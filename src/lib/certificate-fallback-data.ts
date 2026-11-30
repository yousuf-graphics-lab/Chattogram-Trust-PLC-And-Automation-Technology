/* ============================================================
   Certificate Fallback Data — Local certificate records
   Used when Supabase is not configured (no .env file)
   ============================================================ */

import type { Certificate, CertificateStatus } from '@/types';

export const FALLBACK_CERTIFICATES: Certificate[] = [
  {
    id: 'fallback-roni-munshi-ind-2026-0001',
    certificate_id: 'CTPLC-IND-2026-0001',
    student_name: 'Roni Munshi',
    course_name: 'Industrial Electrical',
    course_code: 'IND',
    course_category: 'Industrial Electrical',
    course_duration: '3 Months',
    issue_date: '2026-11-03',
    grade: 'A+',
    institution_name: 'Chattogram Trust PLC & Automation Technology',
    certificate_file_path: '/certificates/roni-munshi-certificate.pdf',
    certificate_file_type: 'application/pdf',
    qr_code_path: '/qr-codes/CTPLC-IND-2026-0001.png',
    verification_url: 'https://chattogramtrustplc.com/verify/CTPLC-IND-2026-0001',
    status: 'valid' as CertificateStatus,
    created_at: '2026-11-29T16:56:14.295915Z',
    updated_at: '2026-11-29T16:56:14.295915Z',
    created_by: 'admin',
    issued_at: '2026-11-29T16:56:14.295915Z',
  },
];

export function getFallbackCertificateById(certificateId: string): Certificate | null {
  const normalized = certificateId.trim().toUpperCase();
  const cert = FALLBACK_CERTIFICATES.find((c) => c.certificate_id.toUpperCase() === normalized);
  return cert ?? null;
}

export function getFallbackCertificates(): Certificate[] {
  return [...FALLBACK_CERTIFICATES];
}

export function getFallbackCertificateStats() {
  const rows = FALLBACK_CERTIFICATES;
  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  return {
    total: rows.length,
    valid: rows.filter((r) => r.status === 'valid').length,
    revoked: rows.filter((r) => r.status === 'revoked').length,
    suspended: rows.filter((r) => r.status === 'suspended').length,
    pending: rows.filter((r) => r.status === 'pending').length,
    expired: rows.filter((r) => r.status === 'expired').length,
    issuedThisMonth: rows.filter((r) => r.created_at.startsWith(thisMonth)).length,
  };
}

export function searchFallbackCertificates(query: string, status?: string): Certificate[] {
  const q = query.toLowerCase();
  return FALLBACK_CERTIFICATES.filter((c) => {
    const matchQuery =
      !q ||
      c.student_name.toLowerCase().includes(q) ||
      c.certificate_id.toLowerCase().includes(q) ||
      c.course_name.toLowerCase().includes(q);
    const matchStatus = !status || c.status === status;
    return matchQuery && matchStatus;
  });
}
