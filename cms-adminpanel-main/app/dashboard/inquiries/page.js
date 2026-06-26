'use client';
import { useState, useEffect } from 'react';
import { Mail, Phone, Tag, Trash2, Clock, Inbox, ChevronRight, Save, Building2, User } from 'lucide-react';

const STATUS_COLORS = {
  new:     'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800',
  read:    'bg-gray-50 text-gray-600 border-gray-100 dark:bg-white/5 dark:text-gray-400 dark:border-white/10',
  replied: 'bg-green-50 text-green-700 border-green-100 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800',
  closed:  'bg-red-50 text-red-700 border-red-100 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800',
};

const TYPE_COLORS = {
  general: 'bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-400',
  product: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  quote:   'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  support: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
};

export default function InquiriesPage() {
  const [inquiries, setInquiries]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [selected, setSelected]     = useState(null);
  const [filter, setFilter]         = useState('all');
  const [notes, setNotes]           = useState('');
  const [status, setStatus]         = useState('');
  const [saving, setSaving]         = useState(false);

  const API = process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? window.location.origin.replace(/:\d+$/, ':5000') : 'http://localhost:5000/api');
  const getToken = () => localStorage.getItem('token');
  const authHeaders = () => ({ 'Authorization': 'Bearer ' + getToken(), 'Content-Type': 'application/json' });

  useEffect(() => { fetchInquiries(); }, []);

  async function fetchInquiries() {
    try {
      const res  = await fetch(`${API}/api/inquiries`, { headers: authHeaders() });
      const data = await res.json();
      if (data.success) setInquiries(data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  async function openInquiry(inq) {
    setSelected(inq);
    setNotes(inq.admin_notes || '');
    setStatus(inq.status);
    if (inq.status === 'new') {
      await fetch(`${API}/api/inquiries/${inq.id}`, { headers: authHeaders() });
      fetchInquiries();
    }
  }

  async function saveUpdate() {
    if (!selected) return;
    setSaving(true);
    try {
      await fetch(`${API}/api/inquiries/${selected.id}`, {
        method: 'PUT', headers: authHeaders(),
        body: JSON.stringify({ status, admin_notes: notes }),
      });
      setSelected(s => ({ ...s, status, admin_notes: notes }));
      fetchInquiries();
    } catch (e) { alert('Error saving'); }
    finally { setSaving(false); }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this inquiry?')) return;
    try {
      await fetch(`${API}/api/inquiries/${id}`, { method: 'DELETE', headers: authHeaders() });
      if (selected?.id === id) setSelected(null);
      fetchInquiries();
    } catch (e) { alert('Error'); }
  }

  const filtered   = filter === 'all' ? inquiries : inquiries.filter(i => i.status === filter);
  const newCount   = inquiries.filter(i => i.status === 'new').length;

  function timeAgo(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60)   return mins + 'm ago';
    const hrs = Math.floor(mins / 60);
    if (hrs < 24)    return hrs + 'h ago';
    return Math.floor(hrs / 24) + 'd ago';
  }

  return (
    <div className="flex flex-col h-[calc(100vh-120px)]">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold t-primary">Inquiries</h1>
          {newCount > 0 && (
            <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-tighter">
              {newCount} New
            </span>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1 bg-gray-100 dark:bg-white/5 p-1 rounded-xl border t-border">
          {['all','new','read','replied','closed'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${filter === f ? 'bg-white dark:bg-white/10 t-primary shadow-sm' : 't-secondary hover:t-primary'}`}>
              {f}
              {f !== 'all' && (
                <span className="ml-1 opacity-50">
                   {inquiries.filter(i => i.status === f).length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content: Split Pane */}
      <div className="flex flex-1 overflow-hidden t-card border rounded-2xl shadow-sm">
        
        {/* Left Sidebar: Inbox List */}
        <div className="w-80 md:w-96 border-r t-border flex flex-col bg-gray-50/30 dark:bg-transparent">
          <div className="overflow-y-auto flex-1 divide-y t-border">
            {loading ? (
              <div className="p-4 space-y-3">
                {[...Array(6)].map((_, i) => <div key={i} className="h-20 bg-gray-200 dark:bg-white/5 rounded-xl animate-pulse" />)}
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20 t-muted">
                <Inbox size={32} className="mx-auto mb-2 opacity-20" />
                <p className="text-xs">No inquiries found</p>
              </div>
            ) : (
              filtered.map(inq => (
                <div key={inq.id} onClick={() => openInquiry(inq)}
                  className={`p-4 cursor-pointer transition-all relative group ${selected?.id === inq.id ? 'bg-white dark:bg-white/5' : 'hover:bg-white dark:hover:bg-white/5'}`}>
                  {selected?.id === inq.id && <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600" />}
                  
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 min-w-0">
                      {inq.status === 'new' && <div className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0" />}
                      <span className={`text-sm truncate font-semibold ${inq.status === 'new' ? 't-primary' : 't-secondary'}`}>
                        {inq.name}
                      </span>
                    </div>
                    <span className="text-[10px] t-muted flex items-center gap-1"><Clock size={10} /> {timeAgo(inq.created_at)}</span>
                  </div>
                  
                  <p className="text-xs t-secondary truncate font-medium mb-2">{inq.subject || '(No Subject)'}</p>
                  
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold uppercase border ${STATUS_COLORS[inq.status]}`}>
                      {inq.status}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-md font-medium capitalize ${TYPE_COLORS[inq.inquiry_type] || TYPE_COLORS.general}`}>
                      {inq.inquiry_type}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Pane: Reading Area */}
        <div className="flex-1 bg-white dark:bg-transparent overflow-y-auto">
          {selected ? (
            <div className="p-6 md:p-8 space-y-8">
              {/* Header */}
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-xl font-bold t-primary">{selected.subject || 'Inquiry Details'}</h2>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs t-secondary">
                    <span className="flex items-center gap-1"><User size={12}/> {selected.name}</span>
                    {selected.company && <span className="flex items-center gap-1"><Building2 size={12}/> {selected.company}</span>}
                    <span className="flex items-center gap-1 opacity-60"><Clock size={12}/> {new Date(selected.created_at).toLocaleString()}</span>
                  </div>
                </div>
                <button onClick={() => handleDelete(selected.id)}
                  className="flex items-center gap-2 text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg text-xs font-medium transition dark:hover:bg-red-900/20">
                  <Trash2 size={14} /> Delete
                </button>
              </div>

              {/* Quick Contact Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <a href={`mailto:${selected.email}`} className="t-card border p-3 rounded-xl hover:border-blue-500 transition group">
                  <p className="text-[10px] uppercase font-bold t-muted mb-1 flex items-center gap-1"><Mail size={10} /> Email</p>
                  <p className="text-xs font-medium t-primary truncate group-hover:text-blue-600">{selected.email}</p>
                </a>
                <div className="t-card border p-3 rounded-xl">
                  <p className="text-[10px] uppercase font-bold t-muted mb-1 flex items-center gap-1"><Phone size={10} /> Phone</p>
                  <p className="text-xs font-medium t-primary">{selected.phone || 'N/A'}</p>
                </div>
                <div className="t-card border p-3 rounded-xl">
                  <p className="text-[10px] uppercase font-bold t-muted mb-1 flex items-center gap-1"><Tag size={10} /> Category</p>
                  <p className="text-xs font-medium t-primary capitalize">{selected.inquiry_type}</p>
                </div>
              </div>

              {/* Message Content */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase t-muted tracking-widest">Message Body</h3>
                <div className="t-card border p-6 rounded-2xl bg-gray-50/50 dark:bg-white/5">
                  <p className="t-primary text-sm leading-relaxed whitespace-pre-wrap">{selected.message}</p>
                </div>
              </div>

              {/* Admin Actions Panel */}
              <div className="space-y-4 pt-6 border-t t-border">
                <h3 className="text-xs font-bold uppercase t-muted tracking-widest">Admin Actions & Notes</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Status Update */}
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold t-secondary uppercase tracking-widest">Mark Status As</label>
                    <div className="flex flex-wrap gap-2">
                      {['new','read','replied','closed'].map(s => (
                        <button key={s} onClick={() => setStatus(s)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize border transition-all ${status === s ? STATUS_COLORS[s] : 't-border t-secondary hover:t-primary bg-white dark:bg-transparent'}`}>
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Private Notes */}
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold t-secondary uppercase tracking-widest">Internal Admin Notes</label>
                    <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3}
                      className="t-input-field resize-none text-sm"
                      placeholder="Type private notes here..." />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button onClick={saveUpdate} disabled={saving}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition shadow-md shadow-blue-500/20">
                    <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center t-muted space-y-3">
              <div className="w-16 h-16 bg-gray-50 dark:bg-white/5 rounded-full flex items-center justify-center">
                <ChevronRight size={24} className="opacity-20" />
              </div>
              <p className="text-sm font-medium">Select an inquiry from the inbox</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
