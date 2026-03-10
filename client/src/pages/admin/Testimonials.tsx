import AdminLayout from "./AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, Loader2, Star } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import ImageUpload from "@/components/admin/ImageUpload";

interface TestimonialForm {
  name: string; role: string; company: string; content: string; image: string; rating: number; featured: boolean;
}
const emptyForm: TestimonialForm = { name: '', role: '', company: '', content: '', image: '', rating: 5, featured: false };

export default function AdminTestimonials() {
  const utils = trpc.useUtils();
  const { data: testimonials, isLoading } = trpc.testimonials.getAll.useQuery();
  const [editing, setEditing] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<TestimonialForm>(emptyForm);

  const createMutation = trpc.testimonials.create.useMutation({
    onSuccess: () => { utils.testimonials.getAll.invalidate(); setShowForm(false); setForm(emptyForm); toast.success("Testimonial added!"); },
    onError: (err) => toast.error("Failed: " + err.message),
  });
  const updateMutation = trpc.testimonials.update.useMutation({
    onSuccess: () => { utils.testimonials.getAll.invalidate(); setEditing(null); setShowForm(false); setForm(emptyForm); toast.success("Updated!"); },
    onError: (err) => toast.error("Failed: " + err.message),
  });
  const deleteMutation = trpc.testimonials.delete.useMutation({
    onSuccess: () => { utils.testimonials.getAll.invalidate(); toast.success("Deleted!"); },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) updateMutation.mutate({ id: editing, ...form });
    else createMutation.mutate(form);
  };

  const startEdit = (t: any) => {
    setEditing(t.id);
    setForm({ name: t.name||'', role: t.role||'', company: t.company||'', content: t.content||'', image: t.image||'', rating: t.rating||5, featured: t.featured||false });
    setShowForm(true);
  };

  return (
    <AdminLayout title="Testimonials">
      <div className="mb-6 flex justify-between items-center">
        <p className="text-gray-500">{testimonials?.length || 0} testimonials</p>
        <Button onClick={() => { setEditing(null); setForm(emptyForm); setShowForm(!showForm); }} className="rounded-none"><Plus className="w-4 h-4 mr-2" /> Add</Button>
      </div>

      {showForm && (
        <div className="bg-white border border-gray-200 p-6 mb-6">
          <h3 className="font-bold text-lg mb-4">{editing ? 'Edit' : 'New'} Testimonial</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input type="text" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Client name" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <input type="text" value={form.role} onChange={(e) => setForm({...form, role: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Their role/title" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                <input type="text" value={form.company} onChange={(e) => setForm({...form, company: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Company name" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Testimonial Content</label>
              <textarea value={form.content} onChange={(e) => setForm({...form, content: e.target.value})}
                rows={3} className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="What they said about Pixel Bloom..." required />
            </div>

            <ImageUpload value={form.image} onChange={(url) => setForm({...form, image: url})} label="Profile Photo" />

            <div className="flex flex-wrap gap-6 items-center">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                <div className="flex gap-1">
                  {[1,2,3,4,5].map((n) => (
                    <button key={n} type="button" onClick={() => setForm({...form, rating: n})}
                      className={`p-1 ${n <= form.rating ? 'text-yellow-400' : 'text-gray-200'}`}>
                      <Star className="w-5 h-5 fill-current" />
                    </button>
                  ))}
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer mt-5">
                <input type="checkbox" checked={form.featured} onChange={(e) => setForm({...form, featured: e.target.checked})}
                  className="w-4 h-4 accent-primary" />
                <span className="text-sm">Featured</span>
              </label>
            </div>

            <div className="flex gap-3">
              <Button type="submit" className="rounded-none" disabled={createMutation.isPending || updateMutation.isPending}>
                {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                {editing ? 'Update' : 'Create'}
              </Button>
              <Button type="button" variant="outline" className="rounded-none" onClick={() => { setShowForm(false); setEditing(null); }}>Cancel</Button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white border border-gray-200">
        {isLoading ? <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div> : testimonials && testimonials.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {testimonials.map((t: any) => (
              <div key={t.id} className="p-4 flex items-center gap-4">
                {t.image ? (
                  <img src={t.image} alt="" className="w-10 h-10 rounded-full object-cover bg-gray-100 shrink-0" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-primary/10 shrink-0 flex items-center justify-center text-primary font-bold text-xs">
                    {t.name?.charAt(0)}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium">{t.name}</h4>
                  <p className="text-sm text-gray-500">{t.role} {t.company && `at ${t.company}`}</p>
                  <p className="text-sm text-gray-400 truncate mt-1">"{t.content}"</p>
                </div>
                <div className="flex items-center gap-1 text-yellow-400 shrink-0">
                  {Array.from({length: t.rating || 0}).map((_, i) => <Star key={i} className="w-3 h-3 fill-current" />)}
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button variant="outline" size="sm" onClick={() => startEdit(t)}><Pencil className="w-3 h-3" /></Button>
                  <Button variant="outline" size="sm" onClick={() => { if (confirm('Delete?')) deleteMutation.mutate({ id: t.id }); }}><Trash2 className="w-3 h-3" /></Button>
                </div>
              </div>
            ))}
          </div>
        ) : <div className="p-8 text-center text-gray-500">No testimonials yet.</div>}
      </div>
    </AdminLayout>
  );
}
