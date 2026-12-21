import { useRef, useState, type DragEvent, type ChangeEvent } from 'react';
import { Upload, AlertCircle } from 'lucide-react';
import { validateFileType } from '../utils/download';

interface FileDropzoneProps {
  accept: string;
  allowedMimeTypes: string[];
  allowedExtensions: string[];
  multiple?: boolean;
  maxSizeMB?: number;
  label: string;
  hint: string;
  onFiles: (files: File[]) => void;
  error?: string | null;
  onError?: (msg: string | null) => void;
}

export function FileDropzone({
  accept,
  allowedMimeTypes,
  allowedExtensions,
  multiple = false,
  maxSizeMB = 80,
  label,
  hint,
  onFiles,
  error,
  onError,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleIncoming = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const valid: File[] = [];
    const rejected: string[] = [];

    const maxBytes = maxSizeMB * 1024 * 1024;
    Array.from(fileList).forEach((f) => {
      if (!validateFileType(f, allowedMimeTypes, allowedExtensions)) {
        rejected.push(`"${f.name}" is not a supported file type.`);
      } else if (f.size > maxBytes) {
        rejected.push(`"${f.name}" exceeds the ${maxSizeMB} MB browser limit.`);
      } else {
        valid.push(f);
      }
    });

    if (rejected.length > 0) {
      onError?.(rejected.join(' '));
    } else {
      onError?.(null);
    }

    if (valid.length > 0) {
      onFiles(multiple ? valid : [valid[0]]);
    }
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    handleIncoming(e.dataTransfer.files);
  };

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleIncoming(e.target.files);
  };

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`relative rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
          dragging
            ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/30'
            : 'border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 hover:border-blue-500/70'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={onChange}
          className="sr-only"
          aria-label={label}
        />
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
          <Upload className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="text-base font-semibold text-slate-900 dark:text-slate-100">{label}</p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{hint}</p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-5 inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 cursor-pointer"
        >
          {multiple ? 'Choose Files' : 'Choose File'}
        </button>
      </div>
      {error && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
