import QRCode from 'qrcode';
import { writeFileSync, mkdirSync, readFileSync } from 'fs';
import { join } from 'path';

// Certificate details for Roni Munshi
const CERTIFICATE_ID = 'CTPLC-PLC-2026-0001';
const STUDENT_NAME = 'Roni Munshi';
const COURSE_NAME = 'PLC & Automation';
const ISSUE_DATE = '2026-11-03';
const FILE_PATH = 'certificates/roni-munshi-certificate.pdf';

// Verification URL — the QR code points here
const VERIFICATION_URL = `https://chattogramtrustplc.com/verify/${encodeURIComponent(CERTIFICATE_ID)}`;

const OUT_DIR = 'public/qr-codes';
mkdirSync(OUT_DIR, { recursive: true });

async function generate() {
  const qrOptions = {
    width: 400,
    margin: 2,
    color: {
      dark: '#0066FF',     // Electric blue — brand primary
      light: '#FFFFFF',    // White background
    },
    errorCorrectionLevel: 'H', // High error correction — allows center logo
    type: 'png',
  };

  // Generate PNG QR code
  const pngBuffer = await QRCode.toBuffer(VERIFICATION_URL, qrOptions);
  writeFileSync(join(OUT_DIR, `${CERTIFICATE_ID}.png`), pngBuffer);
  console.log(`✓ PNG QR code saved: public/qr-codes/${CERTIFICATE_ID}.png`);

  // Generate SVG QR code
  const svgString = await QRCode.toString(VERIFICATION_URL, {
    ...qrOptions,
    type: 'svg',
  });
  writeFileSync(join(OUT_DIR, `${CERTIFICATE_ID}.svg`), svgString);
  console.log(`✓ SVG QR code saved: public/qr-codes/${CERTIFICATE_ID}.svg`);

  // Generate certificate data JSON for Supabase import
  const certData = {
    certificate_id: CERTIFICATE_ID,
    student_name: STUDENT_NAME,
    course_name: COURSE_NAME,
    course_code: 'PLC',
    course_category: 'Industrial Automation',
    course_duration: '3 Months',
    issue_date: ISSUE_DATE,
    status: 'valid',
    institution_name: 'Chattogram Trust PLC & Automation Technology',
    certificate_file_path: FILE_PATH,
    verification_url: VERIFICATION_URL,
    qr_code_path: `/qr-codes/${CERTIFICATE_ID}.png`,
    created_by: 'admin',
  };
  writeFileSync(
    join(OUT_DIR, `${CERTIFICATE_ID}-data.json`),
    JSON.stringify(certData, null, 2)
  );
  console.log(`✓ Certificate data saved: public/qr-codes/${CERTIFICATE_ID}-data.json`);

  console.log('\n--- Certificate Summary ---');
  console.log(`Certificate ID: ${CERTIFICATE_ID}`);
  console.log(`Student: ${STUDENT_NAME}`);
  console.log(`Course: ${COURSE_NAME}`);
  console.log(`Verification URL: ${VERIFICATION_URL}`);
  console.log(`PDF: public/certificates/roni-munshi-certificate.pdf`);
  console.log(`QR Code: public/qr-codes/${CERTIFICATE_ID}.png`);
}

generate().catch((err) => {
  console.error('✗ QR generation failed:', err.message);
  process.exit(1);
});
