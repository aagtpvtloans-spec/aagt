export const BLANK_FORM_FILENAME = 'aagt-loan-application-form.pdf';
export const FILLED_FORM_FILENAME = 'aagt-long-form-application.pdf';
export const DOWNLOAD_SAVED_MESSAGE =
  'Saved to your Downloads. Open the Files app > Downloads > aagt-loan-application-form.pdf, then tap Share > Acrobat to fill it in.';

export function downloadBlob(data: Blob | Uint8Array, filename: string) {
  const blob = new Blob([data], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadRemotePdf(url: string, filename: string) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Could not download the application form.');
  }
  downloadBlob(await response.blob(), filename);
}
