import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Download, FileText, Trash2, UploadCloud } from 'lucide-react';
import { api, errMsg, downloadFile } from '../lib/api';
import { fileSize, fmtDateTime } from '../lib/utils';
import { Spinner } from './ui';

export function DocumentList({ docs, downloadBase, uploader = 'Uploaded by partner', onDelete }) {
  if (!docs?.length) return <p className="py-4 text-sm text-slate-400">No documents uploaded yet.</p>;
  const get = (d) => downloadFile(`${downloadBase}/${d.id}`, d.original_name).catch((e) => toast.error(errMsg(e)));
  return (
    <ul className="divide-y divide-slate-100">
      {docs.map((d) => (
        <li key={d.id} className="flex items-center gap-3 py-3">
          <FileText className="h-5 w-5 shrink-0 text-brand-600" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-900">{d.original_name}</p>
            <p className="text-xs text-slate-400">
              {fileSize(d.size)} · {fmtDateTime(d.created_at)} · {d.uploaded_by === 'admin' ? 'From RegisterNow' : uploader}
            </p>
          </div>
          <button onClick={() => get(d)} className="btn-ghost btn-sm" aria-label={`Download ${d.original_name}`}><Download className="h-4 w-4" /></button>
          {onDelete && d.uploaded_by !== 'admin' && <button onClick={() => onDelete(d)} className="btn-ghost btn-sm text-red-600" aria-label={`Delete ${d.original_name}`}><Trash2 className="h-4 w-4" /></button>}
        </li>
      ))}
    </ul>
  );
}

export function UploadBox({ url, onDone, label = 'Upload documents' }) {
  const ref = useRef();
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);

  const upload = async () => {
    if (!files.length) return;
    const fd = new FormData();
    files.forEach((f) => fd.append('documents', f));
    setBusy(true);
    try {
      const { data } = await api.post(url, fd);
      toast.success(data.message);
      setFiles([]);
      ref.current.value = '';
      onDone?.();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border-2 border-dashed border-slate-200 p-5 text-center">
      <UploadCloud className="mx-auto h-8 w-8 text-slate-400" />
      <p className="mt-2 text-sm font-medium text-slate-700">{label}</p>
      <p className="text-xs text-slate-400">PDF, JPG, PNG, Word, Excel, ZIP · max 10 MB each, 10 files at a time</p>
      <input ref={ref} type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.csv,.zip" aria-label={label} className="mx-auto mt-3 block w-full max-w-xs text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-brand-700"
        onChange={(e) => setFiles(Array.from(e.target.files))} />
      {files.length > 0 && (
        <button onClick={upload} className="btn-primary btn-sm mt-3" disabled={busy}>{busy && <Spinner className="h-4 w-4" />} Upload {files.length} file(s)</button>
      )}
    </div>
  );
}
