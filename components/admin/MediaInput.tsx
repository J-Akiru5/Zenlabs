'use client';

import { useId, useRef, useState } from 'react';
import { ImagePlus, Loader2, X } from 'lucide-react';

interface MediaInputProps {
  fieldLabel: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

const ACCEPT = 'image/png,image/jpeg,image/webp,image/avif,image/gif';
const MAX_BYTES = 5 * 1024 * 1024;

interface UploadPayload {
  data?: { url?: string };
  error?: string;
}

/**
 * Uploads with XHR rather than fetch so the button can show real progress;
 * fetch has no upload-progress event.
 */
function uploadImage(file: File, onProgress: (percent: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/admin/media');
    xhr.responseType = 'json';

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };

    xhr.onload = () => {
      const payload = xhr.response as UploadPayload | null;
      if (xhr.status >= 200 && xhr.status < 300 && payload?.data?.url) {
        resolve(payload.data.url);
        return;
      }
      reject(new Error(payload?.error ?? `Upload failed (HTTP ${xhr.status}).`));
    };

    xhr.onerror = () => reject(new Error('Network error — the image was not uploaded.'));
    xhr.onabort = () => reject(new Error('Upload cancelled.'));

    const body = new FormData();
    body.append('file', file);
    xhr.send(body);
  });
}

export function MediaInput({ fieldLabel, value, onChange, error }: MediaInputProps) {
  const urlId = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [percent, setPercent] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset so picking the same file again still fires `change`.
    event.target.value = '';
    if (!file) return;

    setUploadError(null);

    if (file.size > MAX_BYTES) {
      setUploadError(
        `Image is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). The maximum is 5 MB.`
      );
      return;
    }

    setUploading(true);
    setPercent(0);
    try {
      const url = await uploadImage(file, setPercent);
      onChange(url);
    } catch (cause) {
      setUploadError(cause instanceof Error ? cause.message : 'The image could not be uploaded.');
    } finally {
      setUploading(false);
      setPercent(0);
    }
  };

  const shownError = uploadError ?? error;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start gap-3">
        {value ? (
          <img src={value} className="h-16 w-16 object-cover rounded border" alt="" />
        ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded border border-border bg-surface-container px-1 text-center font-body text-[10px] leading-tight text-text-muted">
            No image
          </div>
        )}

        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 bg-surface border border-border hover:bg-surface-container disabled:opacity-60 rounded px-3 py-2 font-body text-sm text-primary"
            >
              {uploading ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <ImagePlus className="w-4 h-4" aria-hidden="true" />
              )}
              {uploading ? `Uploading ${percent}%` : 'Upload image'}
            </button>

            {value && !uploading && (
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setUploadError(null);
                }}
                className="inline-flex items-center gap-1 rounded border border-border px-3 py-2 font-body text-sm text-on-surface-variant hover:bg-surface-container"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                Clear
              </button>
            )}
          </div>
          <p className="font-body text-xs text-text-muted">PNG, JPEG, WebP, AVIF or GIF · max 5 MB</p>
        </div>
      </div>

      <label htmlFor={urlId} className="sr-only">
        {fieldLabel}
      </label>
      <input
        id={urlId}
        type="text"
        value={value}
        onChange={(event) => {
          setUploadError(null);
          onChange(event.target.value);
        }}
        placeholder="/images/… or https://…"
        className={`w-full rounded border bg-surface px-3 py-2 font-body text-sm text-on-surface focus:outline-none ${
          shownError ? 'border-red-500 focus:border-red-500' : 'border-border focus:border-secondary'
        }`}
      />

      <input
        ref={fileInput}
        type="file"
        accept={ACCEPT}
        onChange={handleFile}
        className="hidden"
        aria-label={`Upload ${fieldLabel}`}
      />

      {shownError && (
        <span
          className="font-body text-xs text-red-600"
          role={uploadError ? 'alert' : undefined}
        >
          {shownError}
        </span>
      )}
    </div>
  );
}
