import AdminLayout from "./AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import ImageUpload from "@/components/admin/ImageUpload";

interface TeamForm {
  name: string; role: string; bio: string; photo: string;
  email: string; linkedin: string; twitter: string; sortOrder: number;
}

const emptyForm: TeamForm = { name: '', role: '', bio: '', photo: '', email: '', linkedin: '', twitter: '', sortOrder: 0 };

export default function AdminTeam() {
  const utils = trpc.useUtils();
  const { data: members, isLoading } = trpc.team.getAll.useQuery();
  const [editing, setEditing] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<TeamForm>(emptyForm);

  const createMutation = trpc.team.create.useMutation({
    onSuccess: () => { utils.team.getAll.invalidate(); setShowForm(false); setForm(emptyForm); toast.success("Member added!"); },
    onError: (err) => toast.error("Failed: " + err.message),
  });
  const updateMutation = trpc.team.update.useMutation({
    onSuccess: () => { utils.team.getAll.invalidate(); setEditing(null); setShowForm(false); setForm(emptyForm); toast.success("Member updated!"); },
    onError: (err) => toast.error("Failed: " + err.message),
  });
  const deleteMutation = trpc.team.delete.useMutation({
    onSuccess: () => { utils.team.getAll.invalidate(); toast.success("Member removed!"); },
    onError: () => toast.error("Failed to delete member"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) updateMutation.mutate({ id: editing, ...form });
    else createMutation.mutate(form);
  };

  const startEdit = (member: any) => {
    setEditing(member.id);
    setForm({
      name: member.name || '', role: member.role || '', bio: member.bio || '',
      photo: member.photo || '', email: member.email || '',
      linkedin: member.linkedin || '', twitter: member.twitter || '',
      sortOrder: member.sortOrder || 0,
    });
    setShowForm(true);
  };

  return (
    <AdminLayout title="Team Members">
      <div className="mb-6 flex justify-between items-center">
        <p className="text-gray-500">{members?.length || 0} members</p>
        <Button onClick={() => { setEditing(null); setForm(emptyForm); setShowForm(!showForm); }} className="rounded-none">
          <Plus className="w-4 h-4 mr-2" /> Add Member
        </Button>
      </div>

      {showForm && (
        <div className="bg-white border border-gray-200 p-6 mb-6">
          <h3 className="font-bold text-lg mb-4">{editing ? 'Edit Member' : 'New Member'}</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Full name" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role / Title</label>
                <input type="text" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="e.g. CEO, Creative Director" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Email address" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sort Order</label>
                <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
              <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })}
                rows={3} className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Short biography" />
            </div>

            <ImageUpload value={form.photo} onChange={(url) => setForm({ ...form, photo: url })} label="Profile Photo" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">LinkedIn URL</label>
                <input type="text" value={form.linkedin} onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="https://linkedin.com/in/..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Twitter URL</label>
                <input type="text" value={form.twitter} onChange={(e) => setForm({ ...form, twitter: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="https://twitter.com/..." />
              </div>
            </div>

            <div className="flex gap-3">
              <Button type="submit" className="rounded-none" disabled={createMutation.isPending || updateMutation.isPending}>
                {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                {editing ? 'Update' : 'Create'}
              </Button>
              <Button type="button" variant="outline" className="rounded-none" onClick={() => { setShowForm(false); setEditing(null); setForm(emptyForm); }}>Cancel</Button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white border border-gray-200">
        {isLoading ? (
          <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
        ) : members && members.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {members.map((member: any) => (
              <div key={member.id} className="p-4 flex items-center gap-4">
                {member.photo ? (
                  <img src={member.photo} alt="" className="w-12 h-12 rounded-full object-cover bg-gray-100 shrink-0" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-primary/10 shrink-0 flex items-center justify-center text-primary font-bold text-sm">
                    {member.name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium">{member.name}</h4>
                  <p className="text-sm text-gray-500">{member.role}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button variant="outline" size="sm" onClick={() => startEdit(member)}><Pencil className="w-3 h-3" /></Button>
                  <Button variant="outline" size="sm" onClick={() => { if (confirm('Remove this member?')) deleteMutation.mutate({ id: member.id }); }}><Trash2 className="w-3 h-3" /></Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-gray-500">No team members yet.</div>
        )}
      </div>
    </AdminLayout>
  );
}
