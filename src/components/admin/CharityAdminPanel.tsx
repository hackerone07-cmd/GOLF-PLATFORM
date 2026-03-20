'use client';
import { useState } from 'react';
import { Plus, Pencil, Trash2, Star, Loader2, X, Check } from 'lucide-react';
import type { Charity } from '@/types';

export default function CharityAdminPanel({ initialCharities }: { initialCharities: Charity[] }) {
  const [charities, setCharities] = useState(initialCharities);
  const [loading, setLoading] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', description: '', website: '', image_url: '', is_featured: false });

  async function save() {
    setLoading('save');
    try {
      const method = editingId ? 'PATCH' : 'POST';
      const url = editingId ? `/api/admin/charities/${editingId}` : '/api/admin/charities';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (editingId) {
        setCharities(c => c.map(x => x.id === editingId ? { ...x, ...data } : x));
      } else {
        setCharities(c => [data, ...c]);
      }
      resetForm();
    } finally {
      setLoading(null);
    }
  }

  async function deleteCharity(id: string) {
    if (!confirm('Delete this charity?')) return;
    setLoading(id);
    await fetch(`/api/admin/charities/${id}`, { method: 'DELETE' });
    setCharities(c => c.filter(x => x.id !== id));
    setLoading(null);
  }

  async function toggleFeatured(c: Charity) {
    setLoading(c.id + '-feat');
    const res = await fetch(`/api/admin/charities/${c.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_featured: !c.is_featured }),
    });
    const data = await res.json();
    setCharities(cs => cs.map(x => x.id === c.id ? { ...x, ...data } : x));
    setLoading(null);
  }

  function editCharity(c: Charity) {
    setEditingId(c.id);
    setForm({ name: c.name, description: c.description || '', website: c.website || '', image_url: c.image_url || '', is_featured: c.is_featured });
    setShowForm(true);
  }

  function resetForm() {
    setShowForm(false);
    setEditingId(null);
    setForm({ name: '', description: '', website: '', image_url: '', is_featured: false });
  }

  return (
    <div className="space-y-5">
      <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
        <Plus className="w-4 h-4" /> Add charity
      </button>

      {showForm && (
        <div className="glass-card p-6 border-emerald-500/20 animate-in-1">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">{editingId ? 'Edit charity' : 'New charity'}</h3>
            <button onClick={resetForm}><X className="w-4 h-4 text-zinc-500 hover:text-white" /></button>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-zinc-400 text-sm mb-1.5 block">Name *</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="input-field" required />
            </div>
            <div>
              <label className="text-zinc-400 text-sm mb-1.5 block">Website</label>
              <input value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} className="input-field" placeholder="https://" />
            </div>
            <div className="md:col-span-2">
              <label className="text-zinc-400 text-sm mb-1.5 block">Description</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                className="input-field resize-none" rows={3} />
            </div>
            <div>
              <label className="text-zinc-400 text-sm mb-1.5 block">Image URL</label>
              <input value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} className="input-field" />
            </div>
            <div className="flex items-center gap-3 pt-6">
              <input type="checkbox" id="featured" checked={form.is_featured}
                onChange={e => setForm({ ...form, is_featured: e.target.checked })} className="accent-emerald-500 w-4 h-4" />
              <label htmlFor="featured" className="text-zinc-400 text-sm">Featured charity</label>
            </div>
          </div>
          <div className="flex gap-3 mt-5">
            <button onClick={save} disabled={!form.name || loading === 'save'}
              className="btn-primary flex items-center gap-2">
              {loading === 'save' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              {editingId ? 'Save changes' : 'Create charity'}
            </button>
            <button onClick={resetForm} className="btn-secondary">Cancel</button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {charities.map(c => (
          <div key={c.id} className="glass-card p-5 flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-white font-medium text-sm">{c.name}</span>
                {c.is_featured && (
                  <span className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded-full">
                    Featured
                  </span>
                )}
                {!c.is_active && (
                  <span className="text-xs text-zinc-500 bg-zinc-500/10 px-1.5 py-0.5 rounded-full">Inactive</span>
                )}
              </div>
              {c.description && <p className="text-zinc-500 text-xs line-clamp-1">{c.description}</p>}
              {c.website && <a href={c.website} target="_blank" className="text-emerald-400 text-xs hover:underline">{c.website}</a>}
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button onClick={() => toggleFeatured(c)} disabled={loading === c.id + '-feat'}
                className={`p-2 rounded-lg transition-colors ${c.is_featured ? 'text-amber-400 bg-amber-500/10' : 'text-zinc-600 hover:text-amber-400 hover:bg-amber-500/10'}`}
                title="Toggle featured">
                {loading === c.id + '-feat' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Star className="w-3.5 h-3.5" />}
              </button>
              <button onClick={() => editCharity(c)} className="p-2 rounded-lg text-zinc-500 hover:text-white hover:bg-white/[0.06] transition-colors">
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => deleteCharity(c.id)} disabled={loading === c.id}
                className="p-2 rounded-lg text-zinc-600 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                {loading === c.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
