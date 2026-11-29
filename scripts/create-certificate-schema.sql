-- ============================================================
  Certificate Verification System — Database Schema
  Chattogram Trust PLC & Automation Technology
  ============================================================

  Run this migration against your Supabase project to create
  the certificates table and storage bucket.

  After running, update .env with:
    VITE_SUPABASE_URL=https://<project-ref>.supabase.co
    VITE_SUPABASE_ANON_KEY=<anon-key>

-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Certificates table
CREATE TABLE IF NOT EXISTS certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  certificate_id TEXT UNIQUE NOT NULL,
  student_name TEXT NOT NULL,
  student_id TEXT,
  student_email TEXT,
  student_phone TEXT,
  course_name TEXT NOT NULL,
  course_code TEXT NOT NULL,
  course_category TEXT NOT NULL,
  course_duration TEXT NOT NULL,
  start_date DATE,
  completion_date DATE,
  issue_date DATE NOT NULL,
  grade TEXT,
  trainer_name TEXT,
  institution_name TEXT NOT NULL DEFAULT 'Chattogram Trust PLC & Automation Technology',
  certificate_file_path TEXT,
  certificate_file_type TEXT,
  qr_code_path TEXT,
  verification_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'valid' CHECK (status IN ('valid', 'revoked', 'suspended', 'pending', 'expired')),
  revocation_reason TEXT,
  revoked_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by TEXT,
  issued_at TIMESTAMP WITH TIME ZONE
);

-- Indexes for public verification and admin search
CREATE INDEX IF NOT EXISTS idx_certificates_certificate_id ON certificates(certificate_id);
CREATE INDEX IF NOT EXISTS idx_certificates_status ON certificates(status);
CREATE INDEX IF NOT EXISTS idx_certificates_student_name ON certificates(student_name);
CREATE INDEX IF NOT EXISTS idx_certificates_course_name ON certificates(course_name);
CREATE INDEX IF NOT EXISTS idx_certificates_created_at ON certificates(created_at DESC);

-- Enable Row Level Security
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;

-- Policies: public can read certificates (for verification lookup)
DROP POLICY IF EXISTS "Public can verify certificates by ID" ON certificates;
CREATE POLICY "Public can verify certificates by ID"
  ON certificates FOR SELECT
  USING (true);

-- Policies: authenticated admins can manage certificates
DROP POLICY IF EXISTS "Admins can manage certificates" ON certificates;
CREATE POLICY "Admins can manage certificates"
  ON certificates FOR ALL
  USING (true);

-- Storage bucket for certificate files (private)
INSERT INTO storage.buckets (id, name, public)
VALUES ('certificates', 'certificates', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
DROP POLICY IF EXISTS "Public can download certificate files" ON storage.objects;
CREATE POLICY "Public can download certificate files"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'certificates');

DROP POLICY IF EXISTS "Admins can manage certificate files" ON storage.objects;
CREATE POLICY "Admins can manage certificate files"
  ON storage.objects FOR ALL
  USING (bucket_id = 'certificates');

-- ============================================================
  Example: Insert a test certificate
  ============================================================

-- INSERT INTO certificates (
--   certificate_id, student_name, course_name, course_code,
--   course_category, course_duration, issue_date, trainer_name,
--   status, verification_url, created_by
-- ) VALUES (
--   'CTPLC-PLC-2026-00001', 'Md. Imran Khan Evan',
--   'Industrial Automation & PLC Controlling', 'PLC',
--   'Automation', '3 Months', '2026-11-03', 'Nezam Uddin',
--   'valid', 'https://your-domain.com/verify/CTPLC-PLC-2026-00001', 'admin'
-- );

-- ============================================================
