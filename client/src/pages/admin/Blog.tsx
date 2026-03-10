import AdminLayout from "./AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import ImageUpload from "@/components/admin/ImageUpload";

interface BlogForm {
  title: string; slug: string; excerpt: string; content: string;
  image: string; category: string; author: string; published: boolean; tags: string;
}

const emptyForm: BlogForm = { title: '', slug: '', excerpt: '', content: '', image: '', category: '', author: '', published: false, tags: '' };

export default function AdminBlog() {
  const utils = trpc.useUtils();
  const { data: posts, isLoading } = trpc.blog.getAll.useQuery();
  const [editing, setEditing] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<BlogForm>(emptyForm);

  const createMutation = trpc.blog.create.useMutation({
    onSuccess: () => { utils.blog.getAll.invalidate(); setShowForm(false); setForm(emptyForm); toast.success("Post created!"); },
    onError: (err) => toast.error("Failed: " + err.message),
  });
  const updateMutation = trpc.blog.update.useMutation({
    onSuccess: () => { utils.blog.getAll.invalidate(); setEditing(null); setShowForm(false); setForm(emptyForm); toast.success("Post updated!"); },
    onError: (err) => toast.error("Failed: " + err.message),
  });
  const deleteMutation = trpc.blog.delete.useMutation({
    onSuccess: () => { utils.blog.getAll.invalidate(); toast.success("Post deleted!"); },
    onError: () => toast.error("Failed to delete post"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = { ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) };
    if (editing) updateMutation.mutate({ id: editing, ...data });
    else createMutation.mutate(data);
  };

  const startEdit = (post: any) => {
    setEditing(post.id);
    setForm({
      title: post.title || '', slug: post.slug || '', excerpt: post.excerpt || '',
      content: post.content || '', image: post.image || '', category: post.category || '',
      author: post.author || '', published: post.published || false,
      tags: Array.isArray(post.tags) ? post.tags.join(', ') : (post.tags || ''),
    });
    setShowForm(true);
  };

  return (
    <AdminLayout title="Blog Posts">
      <div className="mb-6 flex justify-between items-center">
        <p className="text-gray-500">{posts?.length || 0} posts</p>
        <Button onClick={() => { setEditing(null); setForm(emptyForm); setShowForm(!showForm); }} className="rounded-none">
          <Plus className="w-4 h-4 mr-2" /> Add Post
        </Button>
      </div>

      {showForm && (
        <div className="bg-white border border-gray-200 p-6 mb-6">
          <h3 className="font-bold text-lg mb-4">{editing ? 'Edit Post' : 'New Post'}</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input type="text" value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value, slug: editing ? form.slug : e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') })}
                  className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Post title" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
                <input type="text" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="url-friendly-slug" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <input type="text" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="e.g. Photography, Branding" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Author</label>
                <input type="text" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Author name" />
              </div>
            </div>

            <ImageUpload value={form.image} onChange={(url) => setForm({ ...form, image: url })} label="Cover Image" />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Excerpt</label>
              <textarea value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                rows={2} className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="Brief summary shown in blog listing" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Content (HTML supported)</label>
              <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })}
                rows={10} className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none font-mono text-sm" placeholder="Write your blog post content here..." />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma-separated)</label>
              <input type="text" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none" placeholder="e.g. tips, branding, photography" />
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })}
                className="w-4 h-4 accent-primary" />
              <span className="text-sm">Published</span>
            </label>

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
        ) : posts && posts.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {posts.map((post: any) => (
              <div key={post.id} className="p-4 flex items-center gap-4">
                {post.image ? (
                  <img src={post.image} alt="" className="w-16 h-12 object-cover bg-gray-100 shrink-0 rounded" />
                ) : (
                  <div className="w-16 h-12 bg-gray-100 shrink-0 rounded flex items-center justify-center text-gray-300 text-xs">No img</div>
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium truncate">{post.title}</h4>
                  <p className="text-sm text-gray-500">{post.category} {post.author && `• ${post.author}`}</p>
                </div>
                <span className={`text-xs px-2 py-1 ${post.published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {post.published ? 'Published' : 'Draft'}
                </span>
                <div className="flex gap-2 shrink-0">
                  <Button variant="outline" size="sm" onClick={() => startEdit(post)}><Pencil className="w-3 h-3" /></Button>
                  <Button variant="outline" size="sm" onClick={() => { if (confirm('Delete this post?')) deleteMutation.mutate({ id: post.id }); }}><Trash2 className="w-3 h-3" /></Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-gray-500">No blog posts yet.</div>
        )}
      </div>
    </AdminLayout>
  );
}
