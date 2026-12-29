'use client';

import { useState } from 'react';
import { BLANK_FORM_FILENAME, DOWNLOAD_SAVED_MESSAGE, downloadRemotePdf } from './downloadBlob';

type PdfDownloadButtonProps = {
  href: string;
};

export const PdfDownloadButton = ({ href }: PdfDownloadButtonProps) => {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const onDownload = async () => {
    setBusy(true);
    setMessage('');
    try {
      await downloadRemotePdf(href, BLANK_FORM_FILENAME);
      setMessage(DOWNLOAD_SAVED_MESSAGE);
    } catch {
      window.location.assign(href);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => void onDownload()}
        disabled={busy}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-lg border-2 border-[#556B2F] px-6 py-3 font-medium text-[#556B2F] disabled:opacity-50 sm:w-auto"
      >
        {busy ? 'Preparing download...' : 'Download the Application Form (PDF)'}
      </button>
      {message && (
        <p className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-900">
          {message}
        </p>
      )}
    </div>
  );
};
