/* ============================================================
   Certificate Verification System — Service layer
   ============================================================

   Backend: Supabase (PostgreSQL + Storage + RLS) with local fallback
   Public verification: read-only access to certificate records
   Admin management: full CRUD via authenticated service calls

   When Supabase is not configured (no .env), the service falls back
   to local certificate data in src/lib/certificate-fallback-data.ts
   so certificates are always verifiable on the website.

   The certificates table and storage bucket must be created
   via the SQL migration at scripts/create-certificate-schema.sql
   before Supabase backend can be used.
   ============================================================ */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type {
  Certificate,
  CertificateCreateInput,
  CertificateUpdateInput,
  CertificateVerificationResult,
  CertificateStats,
  CertificateStatus,
  COURSE_CODES,
} from '@/types';
import {
  getFallbackCertificateById,
  getFallbackCertificates,
  getFallbackCertificateStats,
  searchFallbackCertificates,
} from '@/lib/certificate-fallback-data';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const IS_SUPABASE_CONFIGURED = Boolean(supabaseUrl && supabaseAnonKey);

let supabase: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!IS_SUPABASE_CONFIGURED) return null;
  if (!supabase) {
    supabase = createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return supabase;
}

/* ============ Certificate ID generation ============ */

const COURSE_ABBREVIATIONS: Record<string, string> = {
  plc: 'PLC',
  'electrical-installation-maintenance': 'EIM',
  'industrial-electrical': 'IND',
  'motor-control': 'MC',
  solar: 'SOL',
  hmi: 'HMI',
  vfd: 'VFD',
};

export function courseCodeForSlug(slug: string): string {
  const key = slug.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return COURSE_ABBREVIATIONS[key] || 'GEN';
}

export function generateCertificateId(courseSlug: string, serial: number): string {
  const code = courseCodeForSlug(courseSlug);
  const year = new Date().getFullYear();
  const padded = String(serial).padStart(4, '0');
  return `CTPLC-${code}-${year}-${padded}`;
}

export function verificationUrl(certificateId: string): string {
  const base = import.meta.env.VITE_SITE_URL || window.location.origin;
  return `${base.replace(/\/$/, '')}/verify/${encodeURIComponent(certificateId)}`;
}

/* ============ Certificate service ============ */

export async function getCertificates(): Promise<Certificate[]> {
  const sb = getSupabase();
  if (!sb) {
    // Fallback to local data when Supabase is not configured
    return getFallbackCertificates();
  }
  const { data, error } = await sb
    .from('certificates')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Certificate[];
}

export async function getCertificateById(id: string): Promise<Certificate | null> {
  const sb = getSupabase();
  if (!sb) {
    // Fallback to local data when Supabase is not configured
    return getFallbackCertificateById(id);
  }
  const { data, error } = await sb
    .from('certificates')
    .select('*')
    .eq('id', id)
    .single();
  if (error) return null;
  return data as Certificate;
}

export async function getCertificateByCertificateId(certificateId: string): Promise<CertificateVerificationResult> {
  const sb = getSupabase();
  if (!sb) {
    // Fallback to local data when Supabase is not configured
    const cert = getFallbackCertificateById(certificateId);
    if (cert) {
      return { found: true, certificate: cert };
    }
    return { found: false, error: 'Certificate not found.' };
  }
  const normalized = certificateId.trim().toUpperCase();
  const { data, error } = await sb
    .from('certificates')
    .select('*')
    .eq('certificate_id', normalized)
    .maybeSingle();
  if (error) {
    return { found: false, error: 'Unable to verify certificate. Please try again.' };
  }
  if (!data) {
    return { found: false, error: 'Certificate not found.' };
  }
  return { found: true, certificate: data as Certificate };
}

export async function createCertificate(
  input: CertificateCreateInput
): Promise<Certificate> {
  const sb = getSupabase();
  if (!sb) throw new Error('Supabase is not configured.');

  // Determine next serial for this course code + year
  const code = courseCodeForSlug(input.course_code);
  const year = new Date().getFullYear();
  const { data: existing } = await sb
    .from('certificates')
    .select('certificate_id')
    .like('certificate_id', `CTPLC-${code}-${year}-%`)
    .order('certificate_id', { ascending: false })
    .limit(1);
  let serial = 1;
  if (existing && existing.length > 0) {
    const last = existing[0].certificate_id as string;
    const match = last.match(/-(\d{4})$/);
    if (match) serial = parseInt(match[1], 10) + 1;
  }

  const certificateId = generateCertificateId(input.course_code, serial);
  const url = verificationUrl(certificateId);

  let filePath: string | undefined;
  let fileType: string | undefined;
  let imagePath: string | undefined;
  let imageType: string | undefined;

  if (input.certificate_file) {
    const ext = input.certificate_file.name.split('.').pop()?.toLowerCase() || 'bin';
    const fileName = `${certificateId}.${ext}`;
    filePath = `certificates/${certificateId}/${fileName}`;
    fileType = input.certificate_file.type;

    const { error: uploadError } = await sb.storage
      .from('certificates')
      .upload(filePath, input.certificate_file, {
        cacheControl: '3600',
        upsert: false,
      });
    if (uploadError) throw uploadError;
  }

  if (input.certificate_image) {
    const ext = input.certificate_image.name.split('.').pop()?.toLowerCase() || 'png';
    const fileName = `${certificateId}-image.${ext}`;
    imagePath = `certificates/${certificateId}/${fileName}`;
    imageType = input.certificate_image.type;

    const { error: uploadError } = await sb.storage
      .from('certificates')
      .upload(imagePath, input.certificate_image, {
        cacheControl: '3600',
        upsert: false,
      });
    if (uploadError) throw uploadError;
  }

  const now = new Date().toISOString();
  const status = input.status || 'valid';

  const { data, error } = await sb
    .from('certificates')
    .insert({
      certificate_id: certificateId,
      student_name: input.student_name,
      student_id: input.student_id ?? null,
      student_email: input.student_email ?? null,
      student_phone: input.student_phone ?? null,
      course_name: input.course_name,
      course_code: input.course_code,
      course_category: input.course_category,
      course_duration: input.course_duration,
      start_date: input.start_date ?? null,
      completion_date: input.completion_date ?? null,
      issue_date: input.issue_date,
      grade: input.grade ?? null,
      trainer_name: input.trainer_name ?? null,
      institution_name: 'Chattogram Trust PLC & Automation Technology',
      certificate_file_path: filePath ?? null,
      certificate_file_type: fileType ?? null,
      certificate_image_path: imagePath ?? null,
      certificate_image_type: imageType ?? null,
      verification_url: url,
      status,
      created_by: 'admin',
      issued_at: status === 'valid' ? now : null,
    })
    .select()
    .single();

  if (error) throw error;
  return data as Certificate;
}

export async function updateCertificate(
  id: string,
  patch: CertificateUpdateInput
): Promise<Certificate> {
  const sb = getSupabase();
  if (!sb) throw new Error('Supabase is not configured.');
  const { data, error } = await sb
    .from('certificates')
    .update({
      ...patch,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Certificate;
}

export async function uploadCertificateFile(
  id: string,
  file: File
): Promise<{ path: string; type: string }> {
  const sb = getSupabase();
  if (!sb) throw new Error('Supabase is not configured.');
  const cert = await getCertificateById(id);
  if (!cert) throw new Error('Certificate not found.');

  const ext = file.name.split('.').pop()?.toLowerCase() || 'bin';
  const fileName = `${cert.certificate_id}.${ext}`;
  const filePath = `certificates/${cert.certificate_id}/${fileName}`;

  const { error: uploadError } = await sb.storage
    .from('certificates')
    .upload(filePath, file, { cacheControl: '3600', upsert: true });
  if (uploadError) throw uploadError;

  const { data, error } = await sb
    .from('certificates')
    .update({
      certificate_file_path: filePath,
      certificate_file_type: file.type,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return { path: filePath, type: file.type };
}

export async function uploadCertificateImage(
  id: string,
  file: File
): Promise<{ path: string; type: string }> {
  const sb = getSupabase();
  if (!sb) throw new Error('Supabase is not configured.');
  const cert = await getCertificateById(id);
  if (!cert) throw new Error('Certificate not found.');

  const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
  const fileName = `${cert.certificate_id}-image.${ext}`;
  const filePath = `certificates/${cert.certificate_id}/${fileName}`;

  const { error: uploadError } = await sb.storage
    .from('certificates')
    .upload(filePath, file, { cacheControl: '3600', upsert: true });
  if (uploadError) throw uploadError;

  const { data, error } = await sb
    .from('certificates')
    .update({
      certificate_image_path: filePath,
      certificate_image_type: file.type,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return { path: filePath, type: file.type };
}

export async function revokeCertificate(
  id: string,
  reason?: string
): Promise<Certificate> {
  const sb = getSupabase();
  if (!sb) throw new Error('Supabase is not configured.');
  const { data, error } = await sb
    .from('certificates')
    .update({
      status: 'revoked',
      revocation_reason: reason ?? null,
      revoked_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Certificate;
}

export async function restoreCertificate(id: string): Promise<Certificate> {
  const sb = getSupabase();
  if (!sb) throw new Error('Supabase is not configured.');
  const { data, error } = await sb
    .from('certificates')
    .update({
      status: 'valid',
      revocation_reason: null,
      revoked_at: null,
      issued_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Certificate;
}

export async function deleteCertificate(id: string): Promise<void> {
  const sb = getSupabase();
  if (!sb) throw new Error('Supabase is not configured.');
  const cert = await getCertificateById(id);
  if (cert?.certificate_file_path) {
    await sb.storage.from('certificates').remove([cert.certificate_file_path]);
  }
  const { error } = await sb.from('certificates').delete().eq('id', id);
  if (error) throw error;
}

export async function getCertificateStats(): Promise<CertificateStats> {
  const sb = getSupabase();
  if (!sb) {
    // Fallback to local data when Supabase is not configured
    return getFallbackCertificateStats();
  }
  const { data } = await sb.from('certificates').select('status, created_at');
  const rows = (data ?? []) as Array<{ status: CertificateStatus; created_at: string }>;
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

export async function getCertificateFileUrl(path: string): Promise<string> {
  // If path is already an absolute URL, return as-is
  if (path.startsWith('http://') || path.startsWith('https://')) return path;

  // If path is absolute (starts with /), serve from site origin (public folder)
  if (path.startsWith('/')) {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return `${origin}${path}`;
  }

  // Otherwise, try Supabase storage
  const sb = getSupabase();
  if (!sb) throw new Error('Supabase is not configured.');
  const { data } = await sb.storage.from('certificates').getPublicUrl(path);
  return data.publicUrl;
}

export async function getCertificateImageUrl(path: string): Promise<string> {
  // If path is already an absolute URL, return as-is
  if (path.startsWith('http://') || path.startsWith('https://')) return path;

  // If path is absolute (starts with /), serve from site origin (public folder)
  if (path.startsWith('/')) {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return `${origin}${path}`;
  }

  // Otherwise, try Supabase storage
  const sb = getSupabase();
  if (!sb) throw new Error('Supabase is not configured.');
  const { data } = await sb.storage.from('certificates').getPublicUrl(path);
  return data.publicUrl;
}

export async function searchCertificates(
  query: string,
  status?: CertificateStatus
): Promise<Certificate[]> {
  const sb = getSupabase();
  if (!sb) {
    // Fallback to local data when Supabase is not configured
    return searchFallbackCertificates(query, status);
  }
  let q = sb.from('certificates').select('*').order('created_at', { ascending: false });
  if (query) {
    q = q.or(
      `student_name.ilike.%${query}%,certificate_id.ilike.%${query}%,course_name.ilike.%${query}%`
    );
  }
  if (status) q = q.eq('status', status);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as Certificate[];
}
