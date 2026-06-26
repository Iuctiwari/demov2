'use client';
import { useState, useEffect, useRef } from 'react';

function formatSize(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024)        return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function formatDate(str) {
  return new Date(str).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function MediaPage() {
  const [files, setFiles]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver]   = useState(false);
  const [selected, setSelected]   = useState(null);
  const [view, setView]           = useState('grid'); // grid | list
  const [search, setSearch]       = useState('');
  const [uploadProgress, setUploadProgress] = useState([]);
  const fileRef                   = useRef();

  const API = process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? window.location.origin.replace(/:\d+$/, ':5000') : 'http://localhost:5000/api');
  const getToken = () => localStorage.getItem('token');
  const authHeaders = () => ({ 'Authorization': 'Bearer ' + getToken() });
  const getPreviewUrl = (file) => file?.preview_url || file?.file_url || file?.file_path || '';
  const getOriginalUrl = (file) => (file?.is_missing ? getPreviewUrl(file) : (file?.file_url || getPreviewUrl(file)));

  useEffect(() => { fetchFiles(); }, []);

  async function fetchFiles() {
    try {
      const res  = await fetch(`${API}/api/media`, { headers: { ...authHeaders(), 'Content-Type': 'application/json' } });
      const data = await res.json();
      if (data.success) setFiles(data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  async function uploadFiles(fileList) {
    const filesArr = Array.from(fileList);
    if (filesArr.length === 0) return;

    setUploading(true);
    setUploadProgress(filesArr.map(f => ({ name: f.name, status: 'uploading' })));

    for (let i = 0; i < filesArr.length; i++) {
      const file = filesArr[i];
      try {
        const fd = new FormData();
        fd.append('file', file);
        fd.append('alt_text', file.name.replace(/\.[^/.]+$/, ''));
        const res  = await fetch(`${API}/api/media/upload`, { method: 'POST', headers: authHeaders(), body: fd });
        const data = await res.json();
        setUploadProgress(p => p.map((item, idx) => idx === i ? { ...item, status: data.success ? 'done' : 'error' } : item));
      } catch {
        setUploadProgress(p => p.map((item, idx) => idx === i ? { ...item, status: 'error' } : item));
      }
    }

    await fetchFiles();
    setTimeout(() => { setUploadProgress([]); setUploading(false); }, 1500);
  }

  async function handleDelete(id) {
    if (!confirm('Delete this file permanently?')) return;
    try {
      await fetch(`${API}/api/media/${id}`, { method: 'DELETE', headers: { ...authHeaders(), 'Content-Type': 'application/json' } });
      if (selected?.id === id) setSelected(null);
      fetchFiles();
    } catch (e) { alert('Error deleting'); }
  }

  function copyUrl(url) {
    navigator.clipboard.writeText(url);
    alert('URL copied to clipboard!');
  }

  const isImage = (type) => type && type.startsWith('image/');

  const filtered = files.filter(f =>
    !search || f.file_name.toLowerCase().includes(search.toLowerCase()) || (f.alt_text||'').toLowerCase().includes(search.toLowerCase())
  );

  const totalSize = files.reduce((sum, f) => sum + (f.file_size || 0), 0);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <div className="border-b border-gray-800 px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Media Library</h1>
            <p className="text-gray-400 text-sm mt-0.5">{files.length} files · {formatSize(totalSize)} total</p>
          </div>
          <div className="flex items-center gap-3">
            {/* View Toggle */}
            <div className="flex bg-gray-900 border border-gray-800 rounded-lg p-1">
              <button onClick={() => setView('grid')}
                className={`px-3 py-1.5 rounded-md text-xs transition ${view === 'grid' ? 'bg-gray-700 text-white' : 'text-gray-500 hover:text-white'}`}>
                ⊞ Grid
              </button>
              <button onClick={() => setView('list')}
                className={`px-3 py-1.5 rounded-md text-xs transition ${view === 'list' ? 'bg-gray-700 text-white' : 'text-gray-500 hover:text-white'}`}>
                ☰ List
              </button>
            </div>
            <button onClick={() => fileRef.current.click()}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition">
              <span>↑</span> Upload
            </button>
          </div>
        </div>

        {/* Search */}
        <input value={search} onChange={e => setSearch(e.target.value)}
          className="w-full max-w-sm bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:border-blue-500 outline-none"
          placeholder="Search files..." />
      </div>

      <div className="flex h-[calc(100vh-140px)]">
        {/* Main Area */}
        <div className="flex-1 overflow-y-auto p-6">

          {/* Upload Progress */}
          {uploadProgress.length > 0 && (
            <div className="mb-4 bg-gray-900 border border-gray-800 rounded-xl p-4 space-y-2">
              <p className="text-sm font-medium text-gray-300 mb-2">Uploading files...</p>
              {uploadProgress.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${item.status === 'done' ? 'bg-green-500' : item.status === 'error' ? 'bg-red-500' : 'bg-blue-500 animate-pulse'}`} />
                  <span className="text-xs text-gray-400 truncate flex-1">{item.name}</span>
                  <span className={`text-xs ${item.status === 'done' ? 'text-green-400' : item.status === 'error' ? 'text-red-400' : 'text-blue-400'}`}>
                    {item.status === 'done' ? '✓ Done' : item.status === 'error' ? '✕ Failed' : 'Uploading...'}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Drop Zone (when empty or drag over) */}
          <div
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); uploadFiles(e.dataTransfer.files); }}
            className={`mb-5 border-2 border-dashed rounded-xl p-6 text-center transition cursor-pointer ${dragOver ? 'border-blue-500 bg-blue-950/20' : 'border-gray-800 hover:border-gray-600'}`}
            onClick={() => fileRef.current.click()}>
            <p className="text-2xl mb-1">📁</p>
            <p className="text-gray-400 text-sm">{uploading ? 'Uploading...' : 'Drop files here or click to upload'}</p>
            <p className="text-gray-600 text-xs mt-1">JPG, PNG, WEBP, GIF, SVG, PDF up to 5MB each</p>
          </div>

          <input ref={fileRef} type="file" multiple accept="image/*,application/pdf" className="hidden"
            onChange={e => uploadFiles(e.target.files)} />

          {/* Files */}
          {loading ? (
            <div className={view === 'grid' ? 'grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3' : 'space-y-2'}>
              {[...Array(12)].map((_, i) => (
                <div key={i} className={`bg-gray-800 rounded-xl animate-pulse ${view === 'grid' ? 'aspect-square' : 'h-14'}`} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-gray-600">
              <p className="text-3xl mb-3">📂</p>
              <p>{search ? 'No files match your search' : 'No files uploaded yet'}</p>
            </div>
          ) : view === 'grid' ? (
            /* GRID VIEW */
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
              {filtered.map(file => (
                <div key={file.id} onClick={() => setSelected(file)}
                  className={`group relative aspect-square bg-gray-800 rounded-xl overflow-hidden cursor-pointer transition ${selected?.id === file.id ? 'ring-2 ring-blue-500' : 'hover:ring-1 hover:ring-gray-600'}`}>
                  {isImage(file.file_type) ? (
                    <img src={getPreviewUrl(file)} alt={file.alt_text||file.file_name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-500">
                      <span className="text-3xl">📄</span>
                      <span className="text-xs mt-1 px-2 text-center truncate w-full">{file.file_name}</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition" />
                </div>
              ))}
            </div>
          ) : (
            /* LIST VIEW */
            <div className="space-y-1">
              <div className="grid grid-cols-12 text-xs text-gray-500 px-3 py-2 border-b border-gray-800">
                <div className="col-span-5">File</div>
                <div className="col-span-2">Type</div>
                <div className="col-span-2">Size</div>
                <div className="col-span-2">Date</div>
                <div className="col-span-1"></div>
              </div>
              {filtered.map(file => (
                <div key={file.id} onClick={() => setSelected(file)}
                  className={`grid grid-cols-12 items-center px-3 py-2.5 rounded-lg cursor-pointer transition text-sm ${selected?.id === file.id ? 'bg-blue-950/40 border border-blue-800' : 'hover:bg-gray-800/50'}`}>
                  <div className="col-span-5 flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 bg-gray-700 rounded-lg overflow-hidden flex-shrink-0">
                      {isImage(file.file_type) ? (
                        <img src={getPreviewUrl(file)} alt={file.file_name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-lg">📄</div>
                      )}
                    </div>
                    <span className="text-white truncate">{file.file_name}</span>
                  </div>
                  <div className="col-span-2 text-gray-500 text-xs">{file.file_type?.split('/')[1]?.toUpperCase() || '—'}</div>
                  <div className="col-span-2 text-gray-500 text-xs">{formatSize(file.file_size)}</div>
                  <div className="col-span-2 text-gray-500 text-xs">{formatDate(file.created_at)}</div>
                  <div className="col-span-1 text-right">
                    <button onClick={e => { e.stopPropagation(); handleDelete(file.id); }}
                      className="text-gray-600 hover:text-red-400 text-xs transition">✕</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Sidebar: File Detail */}
        {selected && (
          <div className="w-72 border-l border-gray-800 overflow-y-auto flex-shrink-0 bg-gray-900">
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-sm text-white">File Details</h3>
                <button onClick={() => setSelected(null)} className="text-gray-500 hover:text-white text-lg">✕</button>
              </div>

              {/* Preview */}
              <div className="w-full h-48 bg-gray-800 rounded-xl overflow-hidden mb-4 flex items-center justify-center">
                {isImage(selected.file_type) ? (
                  <img src={getPreviewUrl(selected)} alt={selected.file_name} className="w-full h-full object-contain" />
                ) : (
                  <div className="text-center text-gray-500">
                    <p className="text-4xl mb-2">📄</p>
                    <p className="text-xs">PDF Document</p>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="space-y-3 mb-4">
                {[
                  { label: 'File name', value: selected.file_name },
                  { label: 'Type', value: selected.file_type || '—' },
                  { label: 'Size', value: formatSize(selected.file_size) },
                  { label: 'Uploaded', value: formatDate(selected.created_at) },
                  { label: 'Alt text', value: selected.alt_text || '—' },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="text-xs text-gray-500 mb-0.5">{label}</p>
                    <p className="text-xs text-gray-200 break-all">{value}</p>
                  </div>
                ))}
              </div>

              {/* URL */}
              <div className="mb-4">
                <p className="text-xs text-gray-500 mb-1.5">URL</p>
                <div className="bg-gray-800 rounded-lg px-3 py-2 flex items-center gap-2">
                  <p className="text-xs text-gray-300 truncate flex-1">{getOriginalUrl(selected)}</p>
                  <button onClick={() => copyUrl(getOriginalUrl(selected))}
                    className="text-blue-400 hover:text-blue-300 text-xs flex-shrink-0 transition">Copy</button>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2">
                <a href={getOriginalUrl(selected)} target="_blank" rel="noreferrer"
                  className="block w-full text-center bg-gray-800 hover:bg-gray-700 text-white text-sm py-2 rounded-lg transition">
                  Open File ↗
                </a>
                <button onClick={() => handleDelete(selected.id)}
                  className="block w-full text-center bg-red-950 hover:bg-red-900 text-red-400 text-sm py-2 rounded-lg transition">
                  Delete Permanently
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
