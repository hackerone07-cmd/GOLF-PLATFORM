'use client';
import { useState } from 'react';
import { Loader2, CheckCircle } from 'lucide-react';
import type { Profile } from '@/types';

export default function ProfileForm({ profile }: { profile: Profile }) {
  const [name, setName] = useState(profile?.full_name || '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name: name }),
    });
    setSaved(true);
    setSaving(false);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="glass-card p-6 animate-in-2">
      <h2 className="text-white font-semibold mb-5">Profile</h2>
      <form onSubmit={save} className="space-y-4">
        <div>
          <label className="text-zinc-400 text-sm mb-2 block">Full name</label>
          <input value={name} onChange={e => setName(e.target.value)}
            className="input-field" placeholder="Your name" />
        </div>
        <div>
          <label className="text-zinc-400 text-sm mb-2 block">Email</label>
          <input value={profile?.email || ''} disabled
            className="input-field opacity-50 cursor-not-allowed" />
        </div>
        <button type="submit" disabled={saving}
          className="btn-primary flex items-center gap-2 py-2.5">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <CheckCircle className="w-4 h-4" /> : null}
          {saved ? 'Saved!' : 'Save changes'}
        </button>
      </form>
    </div>
  );
}
