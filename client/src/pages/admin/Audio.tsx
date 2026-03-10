import AdminLayout from "./AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface AudioForm {
  title: string; artist: string; genre: string; audioUrl: string; coverImage: string; duration: number; album: string; description: string; releaseYear: number; sortOrder: number; isActive: boolean;
}
const emptyForm: AudioForm = { title: '', artist: '', genre: '', audioUrl: '', coverImage: '', duration: 0, album: '', description: '', releaseYear: 2024, sortOrder: 0, isActive: true };

export default function AdminAudio() {
  const utils = trpc.useUtils();
  const { data: tracks, isLoading } = trpc.audioTracks.getAll.useQuery();
  const [editing, setEditing] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<AudioForm>(emptyForm);

  const createMutation = trpc.audioTracks.create.useMutation({
    onSuccess: () => { utils.audioTracks.getAll.invalidate(); setShowForm(false); setForm(emptyForm); toast.success("Track added!"); },
  });
  const updateMutation = trpc.audioTracks.update.useMutation({
    onSuccess: () => { utils.audioTracks.getAll.invalidate(); setEditing(null); setShowForm(false); setForm(emptyForm); toast.success("Updated!"); },
  });
  const deleteMutation = trpc.audioTracks.delete.useMutation({
    onSuccess: () => { utils.audioTracks.getAll.invalidate(); toast.success("Deleted!"); },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) updateMutation.mutate({ id: editing, ...form });
    else createMutation.mutate(form);
  };

  const startEdit = (t: any) => {
    setEditing(t.id);
    setForm({ title: t.title||'', artist: t.artist||'', genre: t.genre||'', audioUrl: t.audioUrl||'', coverImage: t.coverImage||'', duration: t.duration||0, album: t.album||'', description: t.description||'', releaseYear: t.releaseYear||2024, sortOrder: t.sortOrder||0, isActive: t.isActive !== false });
    setShowForm(true);
  };

  return (
    <AdminLayout title="Audio Tracks">
      <div className="mb-6 flex justify-between items-center">
        <p className="text-gray-500">{tracks?.length || 0} tracks</p>
        <Button onClick={() => { setEditing(null); setForm(emptyForm); setShowForm(!showForm); }} className="rounded-none"><Plus className="w-4 h-4 mr-2" /> Add Track</Button>
      </div>

      {showForm && (
        <div className="bg-white border border-gray-200 p-6 mb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input type="text" value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} className="px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Track Title" required />
              <input type="text" value={form.artist} onChange={(e) => setForm({...form, artist: e.target.value})} className="px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Artist" required />
              <input type="text" value={form.genre} onChange={(e) => setForm({...form, genre: e.target.value})} className="px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Genre" />
              <input type="text" value={form.album} onChange={(e) => setForm({...form, album: e.target.value})} className="px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Album" />
              <input type="number" value={form.duration} onChange={(e) => setForm({...form, duration: Number(e.target.value)})} className="px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Duration (seconds)" />
              <input type="number" value={form.releaseYear} onChange={(e) => setForm({...form, releaseYear: Number(e.target.value)})} className="px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Release Year" />
            </div>
            <input type="text" value={form.audioUrl} onChange={(e) => setForm({...form, audioUrl: e.target.value})} className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Audio URL" required />
            <input type="text" value={form.coverImage} onChange={(e) => setForm({...form, coverImage: e.target.value})} className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Cover Image URL" />
            <textarea value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} rows={2} className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Description" />
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({...form, isActive: e.target.checked})} /><span className="text-sm">Active</span></label>
            <div className="flex gap-3">
              <Button type="submit" className="rounded-none" disabled={createMutation.isPending || updateMutation.isPending}>{editing ? 'Update' : 'Create'}</Button>
              <Button type="button" variant="outline" className="rounded-none" onClick={() => { setShowForm(false); setEditing(null); }}>Cancel</Button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white border border-gray-200">
        {isLoading ? <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div> : tracks && tracks.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {tracks.map((t: any) => (
              <div key={t.id} className="p-4 flex items-center gap-4">
                {t.coverImage && <img src={t.coverImage} alt="" className="w-12 h-12 object-cover bg-gray-100 shrink-0" />}
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium">{t.title}</h4>
                  <p className="text-sm text-gray-500">{t.artist} {t.genre && `• ${t.genre}`}</p>
                </div>
                <span className={`text-xs px-2 py-1 ${t.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{t.isActive ? 'Active' : 'Inactive'}</span>
                <div className="flex gap-2 shrink-0">
                  <Button variant="outline" size="sm" onClick={() => startEdit(t)}><Pencil className="w-3 h-3" /></Button>
                  <Button variant="outline" size="sm" onClick={() => { if (confirm('Delete?')) deleteMutation.mutate({ id: t.id }); }}><Trash2 className="w-3 h-3" /></Button>
                </div>
              </div>
            ))}
          </div>
        ) : <div className="p-8 text-center text-gray-500">No audio tracks yet.</div>}
      </div>
    </AdminLayout>
  );
}
