import { useState } from 'react';
import { FileText, ImagePlus, Trash2, UploadCloud } from 'lucide-react';
import { ATTACHMENT_RULES } from '@/backend';
import { useToast } from '@/hooks/useToast';

export function formatFileSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function detectAttachmentKind(file) {
  const mime = String(file?.type || file?.file_type || '').toLowerCase();
  const name = String(file?.name || '').toLowerCase();
  if (mime.startsWith('image/') || /\.(png|jpe?g|webp)$/.test(name)) {
    return 'image';
  }
  return 'file';
}

export default function AttachmentUploader({ attachments = [], onChange }) {
  const { showToast } = useToast();
  const [isDragging, setIsDragging] = useState(false);

  const processFiles = (fileList) => {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    if (attachments.length + incoming.length > ATTACHMENT_RULES.maxFilesPerTicket) {
      showToast({
        type: 'warning',
        title: `Max ${ATTACHMENT_RULES.maxFilesPerTicket} Attachments`,
        message: `Backend permits up to ${ATTACHMENT_RULES.maxFilesPerTicket} files per ticket.`,
      });
      return;
    }

    const accepted = [];
    for (const file of incoming) {
      const ext = `.${file.name.split('.').pop()?.toLowerCase() || ''}`;
      if (!ATTACHMENT_RULES.allowedExtensions.includes(ext)) {
        showToast({
          type: 'error',
          title: 'Unsupported File Type',
          message: `"${file.name}" is not allowed. Accepted formats: JPG, JPEG, PNG, WEBP, PDF.`,
        });
        continue;
      }
      if (file.size > ATTACHMENT_RULES.maxFileSizeBytes) {
        showToast({
          type: 'error',
          title: `File Exceeds ${ATTACHMENT_RULES.maxFileSizeMB} MB Limit`,
          message: `"${file.name}" is ${formatFileSize(file.size)}. Max allowed is ${ATTACHMENT_RULES.maxFileSizeMB} MB.`,
        });
        continue;
      }

      accepted.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        size: file.size,
        mimeType: file.type,
        kind: detectAttachmentKind(file),
        previewUrl: URL.createObjectURL(file),
        file,
      });
    }

    if (accepted.length > 0) {
      onChange([...attachments, ...accepted]);
    }
  };

  const handleRemove = (id) => {
    const target = attachments.find((a) => a.id === id);
    if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
    onChange(attachments.filter((a) => a.id !== id));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
          Evidence Attachments (Optional)
        </label>
        <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
          Max {ATTACHMENT_RULES.maxFilesPerTicket} files · {ATTACHMENT_RULES.maxFileSizeMB} MB each
        </span>
      </div>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          processFiles(e.dataTransfer.files);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-5 text-center transition ${
          isDragging
            ? 'border-brand-primary bg-brand-primary/5'
            : 'border-zinc-300 bg-zinc-50/70 hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900/50 dark:hover:border-zinc-600'
        }`}
      >
        <UploadCloud className="h-5 w-5 text-zinc-500 dark:text-zinc-400" />
        <p className="mt-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
          Click to upload or drag &amp; drop evidence
        </p>
        <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
          JPG, JPEG, PNG, WEBP or PDF (magic-byte validated on server)
        </p>

        <input
          type="file"
          multiple
          accept=".jpg,.jpeg,.png,.webp,.pdf"
          className="hidden"
          onChange={(e) => {
            processFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </label>

      {attachments.length > 0 && (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {attachments.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2.5 rounded-lg border border-zinc-200 bg-white p-2.5 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                {item.kind === 'image' && item.previewUrl ? (
                  <img
                    src={item.previewUrl}
                    alt={item.name}
                    className="h-10 w-10 shrink-0 rounded object-cover"
                  />
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                    {item.kind === 'image' ? <ImagePlus className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-zinc-900 dark:text-zinc-100">
                    {item.name}
                  </p>
                  <p className="font-mono text-[10px] text-zinc-500">{formatFileSize(item.size)}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(item.id)}
                className="rounded p-1.5 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-500"
                aria-label={`Remove ${item.name}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
