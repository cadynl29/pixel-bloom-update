import AdminLayout from "./AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, Loader2, Home, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import ImageUpload from "@/components/admin/ImageUpload";

const CATEGORIES = [
  "Product Photography",
  "Brand Photography",
  "Logo Design",
  "Digital Marketing",
  "Video Production",
  "Other",
];

interface PortfolioForm {
  title: string; category: string; client: string;
  description: string; image: string; tags: string;
  featured: boolean; showOnHomepage: boolean; sortOrder: number;
}

const emptyForm: PortfolioForm = {
  title: '', category: '', client: '', description: '',
  image: '', tags: '', featured: false, showOnHomepage: false, sortOrder: 0,
};

export default function AdminPortfolio() {
  const utils = trpc.useUtils();
  const { data: projects, isLoading } = trpc.portfolio.getAll.useQuery();
  const [editing, setEditing] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<PortfolioForm>(emptyForm);
  const [filter, setFilter] = useState<string>("all");

  const createMutation = trpc.portfolio.create.useMutation({
    onSuccess: () => {
      utils.portfolio.getAll.invalidate();
      setShowForm(false); setForm(emptyForm);
      toast.success("Project created!");
    },
    onError: (err) => toast.error("Failed: " + err.message),
  });

  const updateMutation = trpc.portfolio.update.useMutation({
    onSuccess: () => {
      utils.portfolio.getAll.invalidate();
      setEditing(null); setShowForm(false); setForm(emptyForm);
      toast.success("Project updated!");
    },
    onError: (err) => toast.error("Failed: " + err.message),
  });

  const deleteMutation = trpc.portfolio.delete.useMutation({
    onSuccess: () => { utils.portfolio.getAll.invalidate(); toast.success("Project deleted!"); },
    onError: () => toast.error("Failed to delete project"),
  });

  // Quick toggle showOnHomepage
  const toggleHomepage = (id: number, current: boolean) => {
    updateMutation.mutate({ id, showOnHomepage: !current });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...form,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
    };
    if (editing) {
      updateMutation.mutate({ id: editing, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const startEdit = (project: any) => {
    setEditing(project.id);
    setForm({
      title: project.title || '', category: project.category || '',
      client: project.client || '', description: project.description || '',
      image: project.image || '',
      tags: Array.isArray(project.tags) ? project.tags.join(', ') : (project.tags || ''),
      featured: project.featured || false,
      showOnHomepage: project.showOnHomepage || false,
      sortOrder: project.sortOrder || 0,
    });
    setShowForm(true);
  };

  const filtered = projects?.filter(
    (p: any) => filter === "all" || p.category === filter
  ) || [];

  const homepageCount = projects?.filter((p: any) => p.showOnHomepage).length || 0;

  return (
    <AdminLayout title="Portfolio">
      {/* Stats bar */}
      <div className="mb-4 flex flex-wrap gap-4 text-sm">
        <span className="text-gray-500">{projects?.length || 0} total projects</span>
        <span className="text-primary font-medium flex items-center gap-1">
          <Home className="w-3.5 h-3.5" /> {homepageCount} on homepage
        </span>
      </div>

      {/* Filter + Add */}
      <div className="mb-6 flex flex-wrap gap-3 items-center justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilter("all")}
            className={`px-3 py-1.5 text-xs font-medium border transition-colors ${filter === "all" ? "bg-primary text-white border-primary" : "border-gray-200 hover:border-primary/50"}`}
          >
            All
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium border transition-colors ${filter === cat ? "bg-primary text-white border-primary" : "border-gray-200 hover:border-primary/50"}`}
            >
              {cat}
            </button>
          ))}
        </div>
        <Button onClick={() => { setEditing(null); setForm(emptyForm); setShowForm(!showForm); }} className="rounded-none">
          <Plus className="w-4 h-4 mr-2" /> Add Project
        </Button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white border border-gray-200 p-6 mb-6">
          <h3 className="font-bold text-lg mb-4">{editing ? 'Edit Project' : 'New Project'}</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Project title" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none bg-white" required>
                  <option value="">Select category</option>
                  {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Client</label>
                <input type="text" value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Client name" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sort Order</label>
                <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3} className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Project description" />
            </div>

            <ImageUpload value={form.image} onChange={(url) => setForm({ ...form, image: url })} label="Project Image" />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma-separated)</label>
              <input type="text" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="e.g. branding, packaging, photography" />
            </div>

            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="w-4 h-4 accent-primary" />
                <span className="text-sm">Featured project</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.showOnHomepage} onChange={(e) => setForm({ ...form, showOnHomepage: e.target.checked })}
                  className="w-4 h-4 accent-primary" />
                <span className="text-sm flex items-center gap-1"><Home className="w-3.5 h-3.5" /> Show on Homepage</span>
              </label>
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

      {/* Projects list */}
      <div className="bg-white border border-gray-200">
        {isLoading ? (
          <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
        ) : filtered.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {filtered.map((project: any) => (
              <div key={project.id} className="p-4 flex items-center gap-4">
                {project.image ? (
                  <img src={project.image} alt="" className="w-16 h-12 object-cover bg-gray-100 shrink-0 rounded" />
                ) : (
                  <div className="w-16 h-12 bg-gray-100 shrink-0 rounded flex items-center justify-center text-gray-300 text-xs">No img</div>
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium truncate">{project.title}</h4>
                  <p className="text-sm text-gray-500">{project.category} {project.client && `• ${project.client}`}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {project.featured && <span className="text-xs bg-primary/10 text-primary px-2 py-1">Featured</span>}
                  <button
                    onClick={() => toggleHomepage(project.id, project.showOnHomepage)}
                    className={`p-1.5 rounded transition-colors ${project.showOnHomepage ? 'text-primary bg-primary/10' : 'text-gray-300 hover:text-gray-500'}`}
                    title={project.showOnHomepage ? 'Showing on homepage' : 'Not on homepage'}
                  >
                    {project.showOnHomepage ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  <Button variant="outline" size="sm" onClick={() => startEdit(project)}><Pencil className="w-3 h-3" /></Button>
                  <Button variant="outline" size="sm" onClick={() => { if (confirm('Delete this project?')) deleteMutation.mutate({ id: project.id }); }}><Trash2 className="w-3 h-3" /></Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-gray-500">
            {filter !== "all" ? `No projects in "${filter}" category.` : "No portfolio projects yet."}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
