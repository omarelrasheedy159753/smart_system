import { useEffect, useMemo, useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { MAX_ISSUE_FILES, MAX_ISSUE_FILE_BYTES, ISSUE_FILE_TYPES } from '../api/cityIssuesApi';

const sizeText = (bytes) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

export default function IssueFilePicker({ files, onChange, disabled }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [problem, setProblem] = useState('');

  const previews = useMemo(() => files.map((file) => ({
    file, url: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
  })), [files]);
  useEffect(() => () => previews.forEach((p) => p.url && URL.revokeObjectURL(p.url)), [previews]);

  function add(list) {
    const next = [...files];
    const refused = [];
    for (const file of list) {
      if (!ISSUE_FILE_TYPES.includes(file.type)) refused.push(`${file.name} is not a JPG, PNG or WEBP photo.`);
      else if (file.size > MAX_ISSUE_FILE_BYTES) refused.push(`${file.name} is larger than 10 MB.`);
      else if (next.length >= MAX_ISSUE_FILES) { refused.push(`You can attach up to ${MAX_ISSUE_FILES} files.`); break; }
      else if (!next.some((f) => f.name === file.name && f.size === file.size)) next.push(file);
    }
    setProblem(refused.join(' '));
    onChange(next);
  }

  return (
    <div>
      <button
        type="button"
        disabled={disabled || files.length >= MAX_ISSUE_FILES}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); if (!disabled) add([...e.dataTransfer.files]); }}
        className={`w-full border-2 border-dashed rounded-xl p-5 text-center transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${dragging ? 'border-blue-400 bg-blue-50' : 'border-gray-200 bg-gray-50 hover:border-blue-300 hover:bg-blue-50/40'}`}
      >
        <Upload size={20} className="text-gray-400 mx-auto mb-2" />
        <p className="text-xs font-medium text-gray-600">
          {files.length >= MAX_ISSUE_FILES ? 'Maximum number of files added' : 'Click to add photos, or drag them here'}
        </p>
        <p className="text-[11px] text-gray-400 mt-1">JPG, PNG or WEBP • up to 10 MB each • max {MAX_ISSUE_FILES} photos</p>
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ISSUE_FILE_TYPES.join(',')}
        className="hidden"
        onChange={(e) => { add([...e.target.files]); e.target.value = ''; }}
      />
      {problem && <p className="text-[11px] text-red-600 mt-1">{problem}</p>}
      {previews.length > 0 && (
        <ul className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-3">
          {previews.map(({ file, url }) => (
            <li key={`${file.name}-${file.size}`} className="relative group rounded-lg border border-gray-200 bg-white overflow-hidden">
              <img src={url} alt={file.name} className="w-full h-20 object-cover" />
              <p className="text-[10px] text-gray-500 px-1.5 py-1 truncate" title={file.name}>{sizeText(file.size)}</p>
              <button
                type="button"
                disabled={disabled}
                onClick={() => { setProblem(''); onChange(files.filter((f) => f !== file)); }}
                aria-label={`Remove ${file.name}`}
                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white flex items-center justify-center"
              >
                <X size={12} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
