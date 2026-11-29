/* ============================================================
   QR Scanner — Camera-based certificate QR code scanning
   ============================================================ */

import { useState, useEffect, useRef, useCallback } from 'react';
import { X, Camera, Smartphone, Image as ImageIcon, AlertCircle, Loader2, QrCode } from 'lucide-react';
import {
  BrowserQRCodeReader,
  BrowserCodeReader,
} from '@zxing/browser';
import { getCertificateByCertificateId } from '@/lib/certificates';
import type { Certificate } from '@/types';

interface QRScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onVerified: (cert: Certificate) => void;
  onNotFound: () => void;
  onError: (msg: string) => void;
}

export function QRScanner({
  isOpen,
  onClose,
  onVerified,
  onNotFound,
  onError,
}: QRScannerProps) {
  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [deviceId, setDeviceId] = useState<string>('');
  const [availableDevices, setAvailableDevices] = useState<MediaDeviceInfo[]>([]);
  [availableDevices];
  const [uploading, setUploading] = useState(false);
  const [manualId, setManualId] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const readerRef = useRef<BrowserQRCodeReader | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      initScanner();
    } else {
      stopScanner();
    }
    return () => stopScanner();
  }, [isOpen]);

  const initScanner = async () => {
    setCameraError(null);
    try {
      const reader = new BrowserQRCodeReader();
      readerRef.current = reader;

      // Static method on BrowserCodeReader
      const devices = await BrowserCodeReader.listVideoInputDevices();
      setAvailableDevices(devices);

      if (devices.length === 0) {
        setCameraError('No camera found on this device.');
        return;
      }

      const rear = devices.find(
        (d) => d.label.toLowerCase().includes('back') || d.label.toLowerCase().includes('rear')
      );
      const targetDevice = rear ?? devices[0];
      setDeviceId(targetDevice.deviceId);

      await startCamera(targetDevice.deviceId);
    } catch (err) {
      setCameraError(
        err instanceof Error ? err.message : 'Unable to access camera. Please use image upload instead.'
      );
    }
  };

  const startCamera = async (id: string) => {
    setScanning(false);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { deviceId: { exact: id }, facingMode: 'environment' },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setScanning(true);
      startScanLoop();
    } catch (err) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { deviceId: { exact: id } } });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setScanning(true);
        startScanLoop();
      } catch (err2) {
        setCameraError(
          err2 instanceof Error ? err2.message : 'Camera permission denied or unavailable.'
        );
      }
    }
  };

  const startScanLoop = () => {
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
    }
    scanIntervalRef.current = window.setInterval(() => {
      if (!videoRef.current || !canvasRef.current || !readerRef.current) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video.readyState < 2) return;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(video, 0, 0);

      // decodeFromCanvas returns Result synchronously
      try {
        const result = readerRef.current.decodeFromCanvas(canvas);
        const text = result.getText();
        const certId = extractCertificateId(text);
        if (certId) {
          stopScanner();
          verifyCertificateId(certId);
        }
      } catch {
        // No QR code detected yet — continue scanning
      }
    }, 300);
  };

  const stopScanner = () => {
    setScanning(false);
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const extractCertificateId = (text: string): string | null => {
    const match = text.match(/CTPLC-[A-Z]{2,4}-\d{4}-\d{4}/i);
    return match ? match[0].toUpperCase() : null;
  };

  const verifyCertificateId = async (certId: string) => {
    try {
      const result = await getCertificateByCertificateId(certId);
      if (result.found && result.certificate) {
        onVerified(result.certificate);
      } else {
        onNotFound();
        onError(result.error || 'Certificate not found.');
      }
    } catch {
      onError('Verification failed. Please try again.');
    }
  };

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    try {
      // Create a URL from the file and decode from image URL
      const reader = new BrowserQRCodeReader();
      const url = URL.createObjectURL(file);
      try {
        const result = await reader.decodeFromImageUrl(url);
        const text = result.getText();
        const certId = extractCertificateId(text);
        if (certId) {
          verifyCertificateId(certId);
        } else {
          onError('No valid certificate QR code found in the image.');
        }
      } catch {
        onError('Could not read QR code from the uploaded image.');
      } finally {
        URL.revokeObjectURL(url);
      }
    } catch {
      onError('Could not read QR code from the uploaded image.');
    } finally {
      setUploading(false);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleImageUpload(file);
    e.target.value = '';
  };

  const switchCamera = () => {
    const currentIndex = availableDevices.findIndex((d) => d.deviceId === deviceId);
    const nextIndex = (currentIndex + 1) % availableDevices.length;
    startCamera(availableDevices[nextIndex].deviceId);
  };

  const verifyCertificateIdFromManual = async () => {
    if (!manualId) return;
    stopScanner();
    await verifyCertificateId(manualId);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-base/95 backdrop-blur-[8px]">
      <div className="absolute top-4 left-4 right-4 flex justify-between items-start px-6">
        <button
          type="button"
          onClick={onClose}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink hover:bg-surface2"
          aria-label="Close scanner"
        >
          <X size={20} />
        </button>
        <div className="flex items-center gap-2">
          <Smartphone size={18} className="text-glow" />
          <span className="text-xs font-bold text-ink uppercase tracking-wider">QR Scanner</span>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center h-full p-6">
        {cameraError && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-6 py-4 flex items-center gap-3 text-center max-w-md">
            <AlertCircle size={20} className="shrink-0 text-red-400" />
            <div>
              <p className="text-sm font-bold text-red-800 dark:text-red-400">Camera Unavailable</p>
              <p className="text-xs text-red-600 dark:text-red-300 mt-0.5">{cameraError}</p>
            </div>
          </div>
        )}

        {!cameraError && scanning && videoRef.current && (
          <div className="relative max-w-md w-full aspect-video rounded-xl border border-line bg-black overflow-hidden shadow-2xl mb-6">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              playsInline
              autoPlay
            />
            <canvas ref={canvasRef} className="hidden" />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="relative w-[80%] h-[60%] max-w-xs max-h-48 border-2 border-glow rounded-lg">
                <div className="absolute inset-0 border-2 border-glow/50 rounded-lg" />
                <div className="absolute left-0 top-0 h-1 w-1 border-t-2 border-l-2 border-glow" />
                <div className="absolute right-0 top-0 h-1 w-1 border-t-2 border-r-2 border-glow" />
                <div className="absolute left-0 bottom-0 h-1 w-1 border-b-2 border-l-2 border-glow" />
                <div className="absolute right-0 bottom-0 h-1 w-1 border-b-2 border-r-2 border-glow" />
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-glow animate-[dash_2s_linear_infinite] rounded-full shadow-[0_0_10px_rgb(6,182,212,0.8)]" />
              </div>
            </div>
            <p className="absolute bottom-4 left-0 right-0 text-center text-xs font-bold text-white backdrop-blur-sm bg-black/40 px-4 py-1.5 rounded-full">
              Position the QR code inside the frame
            </p>
          </div>
        )}

        {!scanning && !cameraError && (
          <div className="flex flex-col items-center justify-center flex-1 gap-6 text-center">
            <div className="relative">
              <div className="relative flex items-center justify-center w-32 h-32 mx-auto">
                <div className="absolute inset-0 border-4 border-dashed border-line rounded-full" />
                <QrCode size={64} color="#06B6D4" className="relative" />
              </div>
              <p className="mt-4 text-sm font-bold text-ink">Scan a QR Code</p>
              <p className="text-xs text-muted">Point your camera at the certificate QR code</p>
            </div>

            <div className="flex gap-2">
              {availableDevices.length > 1 && (
                <button
                  type="button"
                  onClick={switchCamera}
                  disabled={!scanning}
                  className="btn-outline !px-3 !py-2 text-xs disabled:opacity-50"
                >
                  <Camera size={14} className="mr-1" /> Switch Camera
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="btn-ghost !px-3 !py-2 text-xs"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 w-full max-w-md">
          <div className="rounded-lg border border-dashed border-line bg-surface2/50 px-6 py-4 flex flex-col items-center gap-3 text-center hover:border-glow/50 transition-colors cursor-pointer" role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && document.getElementById('qr-file-input')?.click()}>
            <ImageIcon size={20} className="text-muted" />
            <p className="text-sm font-semibold text-ink">Or upload QR code image</p>
            <input
              id="qr-file-input"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileInput}
            />
            <p className="text-xs text-muted">PNG, JPG, JPEG</p>
          </div>
        </div>

        <div className="mt-4 w-full max-w-md">
          <div className="flex gap-2">
            <input
              id="manual-qr-id"
              type="text"
              placeholder="Or enter certificate ID manually"
              value={manualId}
              onChange={(e) => setManualId(e.target.value.toUpperCase())}
              onKeyDown={(e) => {
                if (e.key === 'Enter') verifyCertificateIdFromManual();
              }}
              className="input flex-1 uppercase tracking-wide"
              disabled={uploading}
            />
            <button
              type="button"
              onClick={verifyCertificateIdFromManual}
              disabled={uploading || !manualId}
              className="btn-outline !px-4 !py-2 text-xs disabled:opacity-50"
            >
              Verify
            </button>
          </div>
          {manualId && (
            <p className="mt-2 text-xs text-muted">
              ID: {manualId}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
