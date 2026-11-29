import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

const SUPABASE_URL = 'https://sbunyxmlttpxjoxctnxc.supabase.co';
// Service role key — bypasses RLS for this one-time admin import
const SUPABASE_SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNidW55eG1sdHRweGpveGN0bnhjIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc5MjQxNzA4NSwiZXhwIjoyMTA3OTkzMDg1fQ.nUlV4w0X0Mbil6dpnTVq3hhCvKUYil3jDtX6_XTr224';

const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const CERTIFICATE_ID = 'CTPLC-PLC-2026-0001';
const VERIFICATION_URL = `https://chattogramtrustplc.com/verify/${encodeURIComponent(CERTIFICATE_ID)}`;
const NOW = new Date().toISOString();

async function importCertificate() {
  console.log('Starting certificate import for Roni Munshi...');

  // 1. Check if certificate already exists
  const { data: existing } = await sb
    .from('certificates')
    .select('certificate_id')
    .eq('certificate_id', CERTIFICATE_ID)
    .maybeSingle();

  if (existing) {
    console.log(`Certificate ${CERTIFICATE_ID} already exists. Skipping.`);
    return;
  }

  // 2. Upload PDF to Supabase storage
  const filePath = `certificates/${CERTIFICATE_ID}/roni-munshi-certificate.pdf`;
  const fileBuffer = readFileSync('public/certificates/roni-munshi-certificate.pdf');

  console.log(`Uploading file to storage: ${filePath}`);
  const { error: uploadError } = await sb.storage
    .from('certificates')
    .upload(filePath, fileBuffer, {
      cacheControl: '3600',
      upsert: true,
      contentType: 'application/pdf',
    });

  if (uploadError) {
    console.error('File upload failed:', uploadError.message);
    process.exit(1);
  }
  console.log('✓ File uploaded to storage');

  // 3. Get public URL for the file
  const { data: urlData } = await sb.storage
    .from('certificates')
    .getPublicUrl(filePath);
  const filePublicUrl = urlData.publicUrl;
  console.log(`✓ File public URL: ${filePublicUrl}`);

  // 4. Insert certificate record
  const certRecord = {
    certificate_id: CERTIFICATE_ID,
    student_name: 'Roni Munshi',
    student_id: null,
    student_email: null,
    student_phone: null,
    course_name: 'PLC & Automation',
    course_code: 'PLC',
    course_category: 'Industrial Automation',
    course_duration: '3 Months',
    start_date: null,
    completion_date: null,
    issue_date: '2026-11-03',
    grade: 'A+',
    trainer_name: null,
    institution_name: 'Chattogram Trust PLC & Automation Technology',
    certificate_file_path: filePath,
    certificate_file_type: 'application/pdf',
    qr_code_path: `/qr-codes/${CERTIFICATE_ID}.png`,
    verification_url: VERIFICATION_URL,
    status: 'valid',
    revocation_reason: null,
    revoked_at: null,
    created_at: NOW,
    updated_at: NOW,
    created_by: 'admin',
    issued_at: NOW,
  };

  console.log('Inserting certificate record...');
  const { data, error } = await sb
    .from('certificates')
    .insert(certRecord)
    .select()
    .single();

  if (error) {
    console.error('Certificate insert failed:', error.message);
    process.exit(1);
  }

  console.log('✓ Certificate inserted into database');
  console.log('\n--- Import Complete ---');
  console.log(`Certificate ID: ${data.certificate_id}`);
  console.log(`Student: ${data.student_name}`);
  console.log(`Course: ${data.course_name}`);
  console.log(`Status: ${data.status}`);
  console.log(`Verification URL: ${data.verification_url}`);
  console.log(`File Path: ${data.certificate_file_path}`);
  console.log(`QR Code Path: ${data.qr_code_path}`);
}

importCertificate().catch((err) => {
  console.error('Import failed:', err.message);
  process.exit(1);
});
