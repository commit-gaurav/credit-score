import { Capacitor, registerPlugin } from '@capacitor/core';

const FileExporter = registerPlugin('FileExporter');

/**
 * Converts a Blob, ArrayBuffer, Uint8Array, or UTF-8 string into Base64 safely in chunks.
 */
async function toBase64(data) {
  let bytes;
  if (data instanceof Blob) {
    const buffer = await data.arrayBuffer();
    bytes = new Uint8Array(buffer);
  } else if (data instanceof ArrayBuffer) {
    bytes = new Uint8Array(data);
  } else if (data instanceof Uint8Array) {
    bytes = data;
  } else {
    bytes = new TextEncoder().encode(String(data ?? ''));
  }

  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

/**
 * Emits a lightweight global event so App.jsx can display a consistent toast confirmation
 * whenever any PDF, Passbook, or CSV export finishes saving.
 */
function notifyFileExport(detail) {
  if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
    window.dispatchEvent(new CustomEvent('credmitra-file-saved', { detail }));
  }
}

/**
 * Saves any generated file (PDF, CSV, HTML) reliably on both Android and Web:
 * - On Android App: writes directly into the phone's Downloads folder via MediaStore.Downloads.
 * - On Website: triggers a standard browser download.
 */
export async function saveFileToDevice({ filename, mimeType = 'application/pdf', data }) {
  const safeFilename = String(filename || 'CredMitra_Document.pdf').trim();

  if (Capacitor.isNativePlatform()) {
    try {
      const base64Data = await toBase64(data);
      const res = await FileExporter.saveToDownloads({
        filename: safeFilename,
        mimeType,
        base64Data,
      });

      const location = res?.location || `Downloads/${safeFilename}`;
      notifyFileExport({
        success: true,
        filename: res?.filename || safeFilename,
        location,
        message: `Saved to ${location}`,
      });
      return { saved: true, location };
    } catch (err) {
      const errorMsg = err?.message || 'Could not save file to Downloads folder.';
      notifyFileExport({
        success: false,
        filename: safeFilename,
        message: errorMsg,
      });
      return { saved: false, error: errorMsg };
    }
  }

  // Standard Website browser download
  try {
    const blob =
      data instanceof Blob ? data : new Blob([data], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = safeFilename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    notifyFileExport({
      success: true,
      filename: safeFilename,
      location: safeFilename,
      message: `Downloaded ${safeFilename}`,
    });
    return { saved: true, location: safeFilename };
  } catch (err) {
    const errorMsg = err?.message || 'Download failed.';
    notifyFileExport({
      success: false,
      filename: safeFilename,
      message: errorMsg,
    });
    return { saved: false, error: errorMsg };
  }
}
