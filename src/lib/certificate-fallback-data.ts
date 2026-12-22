/* ============================================================
   Certificate Fallback Data — Local certificate records
   Used when Supabase is not configured (no .env file)
   ============================================================ */

import type { Certificate, CertificateStatus } from '@/types';

export const FALLBACK_CERTIFICATES: Certificate[] = [
  {
    id: 'fallback-roni-munshi-plc-2026-0001',
    certificate_id: 'CTPLC-PLC-2026-0001',
    student_name: 'Roni Monsi',
    course_name: 'Industrial Automation & Substation',
    course_code: 'PLC',
    course_category: 'Automation',
    course_duration: '3 month',
    issue_date: '2026-09-10',
    grade: 'A+',
    institution_name: 'Chattogram Trust PLC & Automation Technology',
    certificate_file_path: '/certificates/roni-munshi-certificate.jpg',
    certificate_file_type: 'image/jpeg',
    qr_code_path: '/qr-codes/CTPLC-PLC-2026-0001.png',
    verification_url: 'https://chattogramtrustplc.com/verify/CTPLC-PLC-2026-0001',
    status: 'valid' as CertificateStatus,
    created_at: '2026-11-29T16:56:14.295915Z',
    updated_at: '2026-11-29T16:56:14.295915Z',
    created_by: 'admin',
    issued_at: '2026-11-29T16:56:14.295915Z',
  },
  {
    id: 'fallback-rakibul-hasan-rakib-plc-2026-0002',
    certificate_id: 'CTPLC-PLC-2026-0002',
    student_name: 'Rakibul Hasan Rakib',
    course_name: 'House Wiring & Industrial Wiring',
    course_code: 'PLC',
    course_category: 'Electrical',
    course_duration: '3 month',
    issue_date: '2026-09-10',
    grade: 'A+',
    institution_name: 'Chattogram Trust PLC & Automation Technology',
    certificate_file_path: '/certificates/rakibul-hasan-rakib-certificate.jpg',
    certificate_file_type: 'image/jpeg',
    qr_code_path: '/qr-codes/CTPLC-PLC-2026-0002.png',
    verification_url: 'https://chattogramtrustplc.com/verify/CTPLC-PLC-2026-0002',
    status: 'valid' as CertificateStatus,
    created_at: '2026-11-29T16:56:14.295915Z',
    updated_at: '2026-11-29T16:56:14.295915Z',
    created_by: 'admin',
    issued_at: '2026-11-29T16:56:14.295915Z',
  },
  {
    id: 'fallback-muhammad-tasim-plc-2026-0003',
    certificate_id: 'CTPLC-PLC-2026-0003',
    student_name: 'Muhammad Tasim',
    course_name: 'Industrial Controlling & PLC Automation',
    course_code: 'PLC',
    course_category: 'Automation',
    course_duration: '3 month',
    issue_date: '2026-09-10',
    grade: 'A+',
    institution_name: 'Chattogram Trust PLC & Automation Technology',
    certificate_file_path: '/certificates/muhammad-tasim-certificate.jpg',
    certificate_file_type: 'image/jpeg',
    qr_code_path: '/qr-codes/CTPLC-PLC-2026-0003.png',
    verification_url: 'https://chattogramtrustplc.com/verify/CTPLC-PLC-2026-0003',
    status: 'valid' as CertificateStatus,
    created_at: '2026-11-29T16:56:14.295915Z',
    updated_at: '2026-11-29T16:56:14.295915Z',
    created_by: 'admin',
    issued_at: '2026-11-29T16:56:14.295915Z',
  },
  {
    id: 'fallback-md-inzamam-ul-alam-chowdhury-plc-2026-0005',
    certificate_id: 'CTPLC-PLC-2026-0005',
    student_name: 'Md. Inzamam-Ul-Alam Chowdhury',
    course_name: 'Electrical Autocad',
    course_code: 'PLC',
    course_category: 'Electrical',
    course_duration: '3 month',
    start_date: '2026-10-01',
    completion_date: '2026-12-10',
    issue_date: '2026-12-15',
    grade: 'A+',
    institution_name: 'Chattogram Trust PLC & Automation Technology',
    certificate_file_path: '/certificates/md-inzamam-ul-alam-chowdhury-certificate.jpg',
    certificate_file_type: 'image/jpeg',
    qr_code_path: '/qr-codes/CTPLC-PLC-2026-0005.png',
    verification_url: 'https://chattogramtrustplc.com/verify/CTPLC-PLC-2026-0005',
    status: 'valid' as CertificateStatus,
    created_at: '2026-12-15T00:00:00.000Z',
    updated_at: '2026-12-15T00:00:00.000Z',
    created_by: 'admin',
    issued_at: '2026-12-15T00:00:00.000Z',
  },
  {
    id: 'fallback-minhazul-islam-plc-2026-0007',
    certificate_id: 'CTPLC-PLC-2026-0007',
    student_name: 'Minhazul Islam',
    course_name: 'Industrial Controlling & PLC Automation',
    course_code: 'PLC',
    course_category: 'Automation',
    course_duration: '3 month',
    start_date: '2026-06-01',
    completion_date: '2026-08-30',
    issue_date: '2026-09-10',
    grade: 'A+',
    institution_name: 'Chattogram Trust PLC & Automation Technology',
    certificate_file_path: '/certificates/minhazul-islam-certificate.jpg',
    certificate_file_type: 'image/jpeg',
    qr_code_path: '/qr-codes/CTPLC-PLC-2026-0007.png',
    verification_url: 'https://chattogramtrustplc.com/verify/CTPLC-PLC-2026-0007',
    status: 'valid' as CertificateStatus,
    created_at: '2026-09-10T00:00:00.000Z',
    updated_at: '2026-09-10T00:00:00.000Z',
    created_by: 'admin',
    issued_at: '2026-09-10T00:00:00.000Z',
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
