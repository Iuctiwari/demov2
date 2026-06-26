'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Copy, Grid2x2, Image as ImageIcon, List, Search, Trash2, UploadCloud } from 'lucide-react';

function formatSize(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(str) {
  return new Date(str).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function isImage(type) {
  return type && type.startsWith('image/');
}

function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] px-4 py-3">
      <p className="text-[11px] uppercase tracking-wider text-gray-500">{label}</p>
      <p className="text-lg font-bold text-white mt-1">{value}</p>
      {hint ? <p className="text-xs text-gray-500 mt-1">{hint}</p> : null}
    </div>
  );
}

export default function CommerceMediaPage() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState('grid');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [uploadProgress, setUploadProgress] = useState([]);
  const fileRef = useRef(null);

  const API = process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined'
    ? window.location.origin.replace(/:\d+$/, ':5000')
    : 'http://localhost:5000/api');

  const getToken = () => localStorage.getItem('token');
  const authHeaders = () => ({ Authorization: `Bearer ${getToken()}` });

  async function fetchFiles() {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/media`, { headers: { ...authHeaders(), 'Content-Type': 'application/json' } });
      const data = await res.json();
      if (data.success) setFiles(data.data || []);
    } catch (_) {
      setFiles([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchFiles();
  }, []);

  async function uploadFiles(fileList) {
    const filesArr = Array.from(fileList || []);
    if (!filesArr.length) return;

    setUploading(true);
    setUploadProgress(filesArr.map((file) => ({ name: file.name, status: 'uploading' })));

    for (let index = 0; index < filesArr.length; index += 1) {
      const file = filesArr[index];
      try {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('alt_text', file.name.replace(/\.[^/.]+$/, ''));
        const res = await fetch(`${API}/api/media/upload`, { method: 'POST', headers: authHeaders(), body: fd });
        const data = await res.json();
        setUploadProgress((previous) => previous.map((item, currentIndex) => (
          currentIndex === index ? { ...item, status: data.success ? 'done' : 'error' } : item
        )));
      } catch (_) {
        setUploadProgress((previous) => previous.map((item, currentIndex) => (
          currentIndex === index ? { ...item, status: 'error' } : item
        )));
      }
    }

    await fetchFiles();
    setTimeout(() => {
      setUploadProgress([]);
      setUploading(false);
    }, 1200);
  }

  async function handleDelete(id) {
    if (!confirm('Delete this file permanently?')) return;
    try {
      await fetch(`${API}/api/media/${id}`, {
        method: 'DELETE',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' }
      });
      if (selected?.id === id) setSelected(null);
      await fetchFiles();
    } catch (_) {
      alert('Error deleting file.');
    }
  }

  const filtered = useMemo(() => files.filter((file) => {
    const haystack = `${file.file_name || ''} ${file.alt_text || ''}`.toLowerCase();
    const matchesSearch = !search || haystack.includes(search.toLowerCase());
    const matchesType = !typeFilter || (typeFilter === 'image' ? isImage(file.file_type) : !isImage(file.file_type));
    return matchesSearch && matchesType;
  }), [files, search, typeFilter]);

  const totalSize = useMemo(
    () => files.reduce((sum, item) => sum + (item.file_size || 0), 0),
    [files]
  );

  const imageCount = useMemo(
    () => files.filter((item) => isImage(item.file_type)).length,
    [files]
  );

  const documentCount = files.length - imageCount;

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Commerce Media</h2>
          <p className="text-sm text-gray-500 mt-1">
            Dedicated media library for commerce assets, gallery images, spec visuals and popup thumbnails.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={fetchFiles}
            className="rounded-xl border border-white/10 px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/[0.04] transition"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-sm font-medium text-white transition"
          >
            <UploadCloud size={15} /> Upload Media
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <StatCard label="All Files" value={files.length} hint="Combined media items in the library" />
        <StatCard label="Images" value={imageCount} hint="Usable for product gallery and cards" />
        <StatCard label="Documents" value={documentCount} hint="PDF and non-image assets" />
        <StatCard label="Storage" value={formatSize(totalSize)} hint="Approximate library footprint" />
      </div>

      <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] p-4 space-y-4">
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_180px_200px] gap-3">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by file name or alt text..."
              className="w-full rounded-xl bg-[#11151f] border border-white/[0.08] pl-9 pr-3 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl bg-[#11151f] border border-white/[0.08] px-3 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
          >
            <option value="">All file types</option>
            <option value="image">Images only</option>
            <option value="document">Documents only</option>
          </select>
          <div className="flex rounded-xl border border-white/[0.08] bg-[#11151f] p-1">
            <button
              type="button"
              onClick={() => setView('grid')}
              className={`flex-1 inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm transition ${view === 'grid' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              <Grid2x2 size={15} /> Grid
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              className={`flex-1 inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm transition ${view === 'list' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              <List size={15} /> List
            </button>
          </div>
        </div>

        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragOver(false);
            uploadFiles(event.dataTransfer.files);
          }}
          onClick={() => fileRef.current?.click()}
          className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition ${
            dragOver ? 'border-blue-500 bg-blue-500/10' : 'border-white/[0.08] bg-[#11151f] hover:border-white/[0.16]'
          }`}
        >
          <p className="text-sm font-medium text-gray-200">{uploading ? 'Uploading media files...' : 'Drop files here or click to upload'}</p>
          <p className="text-xs text-gray-500 mt-2">Images for product gallery, popup cards, category visuals and supporting documents.</p>
        </div>

        {uploadProgress.length ? (
          <div className="rounded-2xl border border-white/[0.06] bg-[#11151f] p-4 space-y-2">
            {uploadProgress.map((item) => (
              <div key={item.name} className="flex items-center justify-between gap-3 text-sm">
                <span className="text-gray-300 truncate">{item.name}</span>
                <span className={item.status === 'done' ? 'text-emerald-400' : item.status === 'error' ? 'text-red-400' : 'text-blue-400'}>
                  {item.status === 'done' ? 'Done' : item.status === 'error' ? 'Failed' : 'Uploading'}
                </span>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-1 2xl:grid-cols-[1fr_310px] gap-5">
        <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] p-4">
          {loading ? (
            <div className="py-24 text-center text-sm text-gray-500">Loading media...</div>
          ) : filtered.length === 0 ? (
            <div className="py-24 text-center">
              <ImageIcon size={36} className="text-gray-700 mx-auto mb-3" />
              <p className="text-gray-300 font-medium">No media found</p>
              <p className="text-sm text-gray-500 mt-1">Upload files or adjust the search filter.</p>
            </div>
          ) : view === 'grid' ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
              {filtered.map((file) => (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => setSelected(file)}
                  className={`group overflow-hidden rounded-2xl border text-left transition ${
                    selected?.id === file.id
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-white/[0.06] bg-[#11151f] hover:border-white/[0.14]'
                  }`}
                >
                  <div className="aspect-square bg-black/20 flex items-center justify-center overflow-hidden">
                    {isImage(file.file_type) ? (
                      <img src={file.file_url} alt={file.alt_text || file.file_name} className="h-full w-full object-cover transition group-hover:scale-[1.02]" />
                    ) : (
                      <div className="text-center">
                        <div className="text-3xl text-gray-500">PDF</div>
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-medium text-gray-200 truncate">{file.file_name}</p>
                    <p className="text-xs text-gray-500 mt-1">{formatSize(file.file_size)} · {formatDate(file.created_at)}</p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-12 border-b border-white/[0.06] px-3 py-2 text-xs uppercase tracking-wider text-gray-500">
                <div className="col-span-6">File</div>
                <div className="col-span-2">Type</div>
                <div className="col-span-2">Size</div>
                <div className="col-span-2">Date</div>
              </div>
              {filtered.map((file) => (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => setSelected(file)}
                  className={`grid w-full grid-cols-12 items-center rounded-xl px-3 py-3 text-left transition ${
                    selected?.id === file.id ? 'bg-blue-500/10 border border-blue-500/20' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="col-span-6 flex items-center gap-3 min-w-0">
                    <div className="h-11 w-11 overflow-hidden rounded-xl bg-black/20 border border-white/10 flex items-center justify-center">
                      {isImage(file.file_type) ? (
                        <img src={file.file_url} alt={file.file_name} className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-xs text-gray-500">PDF</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-gray-200 truncate">{file.file_name}</p>
                      <p className="text-xs text-gray-500 truncate">{file.alt_text || 'No alt text'}</p>
                    </div>
                  </div>
                  <div className="col-span-2 text-xs text-gray-500">{file.file_type || '-'}</div>
                  <div className="col-span-2 text-xs text-gray-500">{formatSize(file.file_size)}</div>
                  <div className="col-span-2 text-xs text-gray-500">{formatDate(file.created_at)}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] p-4">
            <h3 className="text-sm font-semibold text-white">Asset Usage Guidance</h3>
            <p className="text-xs text-gray-500 mt-1">Use optimized images for product gallery, quote popup and callback card blocks.</p>
            <div className="mt-4 space-y-3 text-sm text-gray-400">
              <div className="rounded-xl border border-white/[0.06] bg-[#11151f] px-3 py-3">Keep product gallery images clean and square-friendly for thumbnail strips.</div>
              <div className="rounded-xl border border-white/[0.06] bg-[#11151f] px-3 py-3">Use descriptive alt text to improve accessibility and SEO payload quality.</div>
              <div className="rounded-xl border border-white/[0.06] bg-[#11151f] px-3 py-3">Prefer lightweight formats for commerce cards and popup product previews.</div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] p-4">
            <h3 className="text-sm font-semibold text-white">Selected File</h3>
            {!selected ? (
              <p className="mt-4 text-sm text-gray-500">Select a media item to inspect, copy URL or delete it.</p>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#11151f]">
                  <div className="aspect-[4/3] flex items-center justify-center bg-black/20">
                    {isImage(selected.file_type) ? (
                      <img src={selected.file_url} alt={selected.file_name} className="h-full w-full object-contain" />
                    ) : (
                      <span className="text-gray-500">Document Preview</span>
                    )}
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-gray-500">File Name</p>
                    <p className="mt-1 text-gray-200 break-all">{selected.file_name}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-gray-500">Alt Text</p>
                    <p className="mt-1 text-gray-200 break-all">{selected.alt_text || 'No alt text'}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-gray-500">URL</p>
                    <p className="mt-1 text-gray-200 break-all">{selected.file_url}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(selected.file_url)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/[0.04] transition"
                  >
                    <Copy size={14} /> Copy URL
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(selected.id)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/20 px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <input
        ref={fileRef}
        type="file"
        multiple
        accept="image/*,application/pdf"
        className="hidden"
        onChange={(e) => uploadFiles(e.target.files)}
      />
    </div>
  );
}
