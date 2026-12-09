import { useState } from 'react';
import { FileText, Film, ImagePlus, Paperclip, Trash2, UploadCloud } from 'lucide-react';
import { useToast } from '@/hooks/useToast';

export const MAX_ATTACHMENT_SIZE_MB = 100;
export const MAX_ATTACHMENT_BYTES = MAX_ATTACHMENT_SIZE_MB * 1024 * 1024;

export function formatFileSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function detectAttachmentKind(file) {
  const mime = String(file?.type || '').toLowerCase();
  const name = String(file?.name || '').toLowerCase();
  if (mime.startsWith('image/') || /\.(png|jpe?g|webp|gif|bmp|svg)$/.test(name)) {
    return 'image';
  }
  if (mime.startsWith('video/') || /\.(mp4|mov|webm|mkv|avi|m4v)$/.test(name)) {
    return 'video';
  }
  return 'file';
}

export function AttachmentPreviewGrid({ attachments = [], onRemove = null }) {
  if (!attachments || attachments.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {attachments.map((item) => (
        <div
          key={item.id}
          className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 p-3 dark:border-white/15 dark:bg-slate-950/60"
        >
          {item.kind === 'image' && item.previewUrl && (
            <img
              src={item.previewUrl}
              alt={item.name}
              className="mb-2.5 h-36 w-full rounded-xl object-cover"
            />
          )}

          {item.kind === 'video' && item.previewUrl && (
            <video
              src={item.previewUrl}
              controls
              preload="metadata"
              className="mb-2.5 h-36 w-full rounded-xl bg-black object-cover"
            />
          )}

          <div className="flex items-center justify-between gap-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-primary/15 text-brand-primary dark:text-rose-300">
                {item.kind === 'image' ? (
                  <ImagePlus className="h-4 w-4" />
                ) : item.kind === 'video' ? (
                  <Film className="h-4 w-4" />
                ) : (
                  <FileText className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                  {item.name}
                </p>
                <p className="text-[11px] uppercase text-slate-500 dark:text-slate-400">
                  {item.kind} · {formatFileSize(item.size)}
                </p>
              </div>
            </div>

            {onRemove ? (
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                aria-label={`Remove ${item.name}`}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-500"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            ) : (
              item.previewUrl && (
                <a
                  href={item.previewUrl}
                  download={item.name}
                  className="shrink-0 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  Open
                </a>
              )
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AttachmentUploader({ attachments = [], onChange }) {
  const { showToast } = useToast();
  const [isDragging, setIsDragging] = useState(false);

  const processFiles = (fileList) => {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    const accepted = [];
    for (const file of incoming) {
      if (file.size > MAX_ATTACHMENT_BYTES) {
        showToast({
          type: 'error',
          title: 'File Exceeds 100 MB Limit',
          message: `"${file.name}" is ${formatFileSize(file.size)}. Maximum allowed size is ${MAX_ATTACHMENT_SIZE_MB} MB.`,
        });
        continue;
      }

      accepted.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        size: file.size,
        mimeType: file.type || 'application/octet-stream',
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
    if (target?.previewUrl) {
      URL.revokeObjectURL(target.previewUrl);
    }
    onChange(attachments.filter((a) => a.id !== id));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          Photo, Video or File Attachments (Optional)
        </label>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
          Max {MAX_ATTACHMENT_SIZE_MB} MB per file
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
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-5 text-center transition ${
          isDragging
            ? 'border-brand-primary bg-brand-primary/10'
            : 'border-slate-300 bg-slate-50/70 hover:border-brand-primary/50 dark:border-white/20 dark:bg-white/5'
        }`}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-primary/15 text-brand-primary dark:text-rose-300">
          <UploadCloud className="h-5 w-5" />
        </div>

        <p className="mt-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
          Click to upload or drag &amp; drop photos, videos, or any files
        </p>
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
          Supports PNG, JPG, JPEG, WEBP, MP4, MOV, WEBM, PDF, DOC &amp; any file up to{' '}
          <strong>100 MB</strong> (<code className="font-mono">/tickets/:id/attachments/</code>)
        </p>

        <div className="mt-3 flex flex-wrap justify-center gap-2 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 shadow-sm dark:bg-slate-900/80">
            <ImagePlus className="h-3 w-3 text-emerald-500" /> Photos (PNG/JPG)
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 shadow-sm dark:bg-slate-900/80">
            <Film className="h-3 w-3 text-amber-500" /> Videos (MP4/MOV)
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 shadow-sm dark:bg-slate-900/80">
            <Paperclip className="h-3 w-3 text-sky-500" /> Any File (PDF/DOC/ZIP)
          </span>
        </div>

        <input
          type="file"
          multiple
          accept="image/*,video/*,.pdf,.doc,.docx,.txt,.zip,.csv,.xlsx,*/*"
          className="hidden"
          onChange={(e) => {
            processFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </label>

      <AttachmentPreviewGrid attachments={attachments} onRemove={handleRemove} />
    </div>
  );
}
