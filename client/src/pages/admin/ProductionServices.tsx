import AdminLayout from "./AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface ProdServiceForm {
  name: string; category: string; description: string; priceGHS: number; priceUSD: number;
  duration: string; features: string; image: string; isActive: boolean; sortOrder: number;
}
const emptyForm: ProdServiceForm = { name: '', category: '', description: '', priceGHS: 0, priceUSD: 0, duration: '', features: '', image: '', isActive: true, sortOrder: 0 };

export default function AdminProductionServices() {
  const utils = trpc.useUtils();
  const { data: services, isLoading } = trpc.productionServices.getAll.useQuery();
  const [editing, setEditing] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ProdServiceForm>(emptyForm);

  const createMutation = trpc.productionServices.create.useMutation({
    onSuccess: () => { utils.productionServices.getAll.invalidate(); setShowForm(false); setForm(emptyForm); toast.success("Created!"); },
  });
  const updateMutation = trpc.productionServices.update.useMutation({
    onSuccess: () => { utils.productionServices.getAll.invalidate(); setEditing(null); setShowForm(false); setForm(emptyForm); toast.success("Updated!"); },
  });
  const deleteMutation = trpc.productionServices.delete.useMutation({
    onSuccess: () => { utils.productionServices.getAll.invalidate(); toast.success("Deleted!"); },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { ...form, features: form.features.split(',').map(f => f.trim()).filter(Boolean) };
    if (editing) updateMutation.mutate({ id: editing, ...data });
    else createMutation.mutate(data);
  };

  const startEdit = (s: any) => {
    setEditing(s.id);
    const feats = Array.isArray(s.features) ? s.features.join(', ') : (s.features || '');
    setForm({ name: s.name||'', category: s.category||'', description: s.description||'', priceGHS: s.priceGHS||0, priceUSD: s.priceUSD||0, duration: s.duration||'', features: feats, image: s.image||'', isActive: s.isActive !== false, sortOrder: s.sortOrder||0 });
    setShowForm(true);
  };

  return (
    <AdminLayout title="Production Services">
      <div className="mb-6 flex justify-between items-center">
        <p className="text-gray-500">{services?.length || 0} services</p>
        <Button onClick={() => { setEditing(null); setForm(emptyForm); setShowForm(!showForm); }} className="rounded-none"><Plus className="w-4 h-4 mr-2" /> Add</Button>
      </div>

      {showForm && (
        <div className="bg-white border border-gray-200 p-6 mb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input type="text" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Service Name" required />
              <input type="text" value={form.category} onChange={(e) => setForm({...form, category: e.target.value})} className="px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Category" />
              <input type="number" value={form.priceGHS} onChange={(e) => setForm({...form, priceGHS: Number(e.target.value)})} className="px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Price GHS" />
              <input type="number" value={form.priceUSD} onChange={(e) => setForm({...form, priceUSD: Number(e.target.value)})} className="px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Price USD" />
              <input type="text" value={form.duration} onChange={(e) => setForm({...form, duration: e.target.value})} className="px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Duration" />
              <input type="text" value={form.image} onChange={(e) => setForm({...form, image: e.target.value})} className="px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Image URL" />
            </div>
            <textarea value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} rows={2} className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Description" />
            <textarea value={form.features} onChange={(e) => setForm({...form, features: e.target.value})} rows={2} className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Features (comma-separated)" />
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({...form, isActive: e.target.checked})} /><span className="text-sm">Active</span></label>
            <div className="flex gap-3">
              <Button type="submit" className="rounded-none" disabled={createMutation.isPending || updateMutation.isPending}>{editing ? 'Update' : 'Create'}</Button>
              <Button type="button" variant="outline" className="rounded-none" onClick={() => { setShowForm(false); setEditing(null); }}>Cancel</Button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white border border-gray-200">
        {isLoading ? <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div> : services && services.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {services.map((s: any) => (
              <div key={s.id} className="p-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium">{s.name}</h4>
                  <p className="text-sm text-gray-500">{s.category} • GH₵{s.priceGHS} / ${s.priceUSD}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button variant="outline" size="sm" onClick={() => startEdit(s)}><Pencil className="w-3 h-3" /></Button>
                  <Button variant="outline" size="sm" onClick={() => { if (confirm('Delete?')) deleteMutation.mutate(s.id); }}><Trash2 className="w-3 h-3" /></Button>
                </div>
              </div>
            ))}
          </div>
        ) : <div className="p-8 text-center text-gray-500">No production services yet.</div>}
      </div>
    </AdminLayout>
  );
}
