import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Download, FileText, FolderOpen } from 'lucide-react';
import type { PdfReceipt, PdfSpinStatus } from '../types/pdf';
import { PdfPagePreview } from './PdfPagePreview';

const statusCopy: Record<PdfSpinStatus, string> = {
  'already-under-target': 'ALREADY UNDER TARGET',
  'target-met': 'TARGET MET',
  'target-not-met': 'TARGET NOT MET',
  'no-size-reduction': 'TARGET NOT MET',
};

function size(bytes: number): string {
  const rounded = (bytes / 1_048_576).toFixed(2);
  return rounded === '0.00' ? `${bytes.toLocaleString('en-US')} bytes` : `${rounded} MB`;
}

export function PdfPickupCounter({ receipt, onBackToWasher }: { receipt: PdfReceipt; onBackToWasher: () => void }) {
  const region = useRef<HTMLElement>(null);
  const previewButton = useRef<HTMLButtonElement>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState('');
  const changed = receipt.finalBytes < receipt.originalBytes;
  const saved = 100 * (1 - receipt.finalBytes / receipt.originalBytes);
  const exactSizeNeeded = size(receipt.finalBytes) === size(receipt.capBytes);

  useEffect(() => { region.current?.focus(); }, []);
  useEffect(() => {
    const url = URL.createObjectURL(receipt.output);
    setDownloadUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [receipt.output]);

  return (
    <section ref={region} tabIndex={-1} aria-label="Pickup Counter" className="pdf-pickup-room text-adaptive">
      <div className="pdf-pickup-banner">
        <h2>PICKUP COUNTER</h2>
        <span>SPIN COMPLETE</span>
      </div>
      <div className="pdf-counter-surface">
        <div className="pdf-output-folder">
          <div className="pdf-folder-label"><FileText size={18} /> <span>{receipt.fileName}</span></div>
          <div className="pdf-folder-paper">
            <PdfPagePreview output={receipt.output} pageCount={receipt.pageCount} thumbnail />
          </div>
          <button ref={previewButton} type="button" className="neo-btn pdf-pickup-button" onClick={() => setShowPreview(true)}>
            <FolderOpen size={16} /> PREVIEW PDF
          </button>
        </div>
        <div className="pdf-care-tag neo-card">
          <h3>CARE TAG</h3>
          <p>{receipt.pageCount} {receipt.pageCount === 1 ? 'PAGE' : 'PAGES'}</p>
          <dl>
            <div><dt>ORIGINAL</dt><dd>{size(receipt.originalBytes)}</dd></div>
            <div><dt>FINAL</dt><dd>{exactSizeNeeded ? `${receipt.finalBytes.toLocaleString('en-US')} bytes` : size(receipt.finalBytes)}</dd></div>
            <div><dt>TARGET</dt><dd>{receipt.capBytes.toLocaleString('en-US')} bytes</dd></div>
            <div><dt>SAVED</dt><dd>{saved.toFixed(1)}%</dd></div>
          </dl>
          <p className="pdf-target-status" role="status">{statusCopy[receipt.status]}</p>
          {receipt.status === 'no-size-reduction' && <p>NO SIZE REDUCTION</p>}
          {receipt.reason && (receipt.status === 'target-not-met' || receipt.status === 'no-size-reduction') && (
            <p className="pdf-target-reason">{receipt.reason}</p>
          )}
          <a className="neo-btn pdf-pickup-button pdf-download" href={downloadUrl || undefined} download={receipt.downloadName}>
            <Download size={16} /> {changed ? 'DOWNLOAD PDF' : 'DOWNLOAD ORIGINAL'}
          </a>
        </div>
      </div>
      <button className="neo-btn pdf-pickup-button pdf-back" type="button" onClick={onBackToWasher}>
        <ArrowLeft size={16} /> BACK TO WASHER
      </button>
      {showPreview && (
          <PdfPagePreview output={receipt.output} pageCount={receipt.pageCount} onClose={() => {
            setShowPreview(false);
            previewButton.current?.focus();
          }} />
      )}
    </section>
  );
}
