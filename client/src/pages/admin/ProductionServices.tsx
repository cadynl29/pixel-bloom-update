import AdminLayout from "./AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, Loader2, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface ProdServiceForm {
  name: string;
  slug: string;
  associatedService: string;
  description: string;
  priceGHS: number;
  priceUSD: number;
  unit: string;
  duration: string;
  requiresTime: boolean;
  popular: boolean;
  isCustom: boolean;
  features: string;
  active: boolean;
  sortOrder: number;
}

const emptyForm: ProdServiceForm = {
  name: "", slug: "", associatedService: "Photography", description: "",
  priceGHS: 0, priceUSD: 0, unit: "", duration: "",
  requiresTime: false, popular: false, isCustom: false, features: "", active: true, sortOrder: 0,
};

const inputCls = "px-4 py-2 border border-gray-200 focus:border-primary focus:outline-none w-full text-sm";

export default function AdminProductionServices() {
  const utils = trpc.useUtils();
  const { data: services, isLoading } = trpc.productionServices.getAll.useQuery({ activeOnly: false });
  const [editing, setEditing] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ProdServiceForm>(emptyForm);

  const invalidate = () => {
    utils.productionServices.getAll.invalidate();
    utils.productionServices.getCategories.invalidate();
  };

  const createMutation = trpc.productionServices.create.useMutation({
    onSuccess: () => { invalidate(); setShowForm(false); setForm(emptyForm); toast.success("Package added"); },
    onError: (e) => toast.error(e.message || "Could not save package"),
  });
  const updateMutation = trpc.productionServices.update.useMutation({
    onSuccess: () => { invalidate(); setEditing(null); setShowForm(false); setForm(emptyForm); toast.success("Package updated"); },
    onError: (e) => toast.error(e.message || "Could not update package"),
  });
  const deleteMutation = trpc.productionServices.delete.useMutation({
    onSuccess: () => { invalidate(); toast.success("Package removed"); },
    onError: (e) => toast.error(e.message || "Could not remove package"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      slug: form.slug || undefined,
      associatedService: form.associatedService,
      description: form.description,
      priceGHS: Number(form.priceGHS) || 0,
      priceUSD: Number(form.priceUSD) || 0,
      unit: form.unit,
      duration: form.duration,
      requiresTime: form.requiresTime,
      popular: form.popular,
      isCustom: form.isCustom,
      features: form.features.split(",").map((f) => f.trim()).filter(Boolean),
      active: form.active,
      sortOrder: Number(form.sortOrder) || 0,
    };
    if (editing) updateMutation.mutate({ id: editing, ...payload });
    else createMutation.mutate(payload);
  };

  const startEdit = (s: any) => {
    setEditing(s.id);
    let feats = "";
    try {
      const parsed = JSON.parse(s.features || "[]");
      feats = Array.isArray(parsed) ? parsed.join(", ") : "";
    } catch {
      feats = s.features || "";
    }
    setForm({
      name: s.name || "",
      slug: s.slug || "",
      associatedService: s.associatedService || "Photography",
      description: s.description || "",
      priceGHS: s.priceGHS ?? 0,
      priceUSD: s.priceUSD ?? 0,
      unit: s.unit || "",
      duration: s.duration || "",
      requiresTime: !!s.requiresTime,
      popular: !!s.popular,
      isCustom: !!s.isCustom,
      features: feats,
      active: s.active !== false,
      sortOrder: s.sortOrder ?? 0,
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleActive = (s: any) => {
    updateMutation.mutate({
      id: s.id,
      name: s.name,
      associatedService: s.associatedService ?? undefined,
      description: s.description ?? undefined,
      priceGHS: s.priceGHS ?? 0,
      priceUSD: s.priceUSD ?? 0,
      unit: s.unit ?? undefined,
      duration: s.duration ?? undefined,
      requiresTime: !!s.requiresTime,
      popular: !!s.popular,
      isCustom: !!s.isCustom,
      features: (() => {
        try { const p = JSON.parse(s.features || "[]"); return Array.isArray(p) ? p : []; } catch { return []; }
      })(),
      active: !s.active,
      sortOrder: s.sortOrder ?? 0,
    });
  };

  const groups = (services ?? []).reduce<Record<string, any[]>>((acc, s: any) => {
    const key = s.associatedService || "Other";
    (acc[key] ||= []).push(s);
    return acc;
  }, {});
  const hiddenCount = (services ?? []).filter((s: any) => s.active === false).length;

  return (
    <AdminLayout title="Booking Packages">
      <div className="mb-6 flex flex-wrap justify-between items-center gap-3">
        <div>
          <p className="text-gray-700 font-medium">{services?.length || 0} packages on the Production Hub</p>
          <p className="text-sm text-gray-500">
            Everything here is what customers can book. Hide a package to remove it from the website without deleting it.
            {hiddenCount > 0 && ` ${hiddenCount} hidden.`}
          </p>
        </div>
        <Button onClick={() => { setEditing(null); setForm(emptyForm); setShowForm(!showForm); }} className="rounded-none">
          <Plus className="w-4 h-4 mr-2" /> Add Package
        </Button>
      </div>

      {showForm && (
        <div className="bg-white border border-gray-200 p-6 mb-8">
          <h3 className="font-display font-bold text-lg mb-4">{editing ? "Edit package" : "New package"}</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="text-sm">
                <span className="block text-gray-600 mb-1">Name</span>
                <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Product Photography" required />
              </label>
              <label className="text-sm">
                <span className="block text-gray-600 mb-1">Category (tab on the hub)</span>
                <input className={inputCls} list="booking-categories" value={form.associatedService} onChange={(e) => setForm({ ...form, associatedService: e.target.value })} placeholder="Photography" />
                <datalist id="booking-categories">
                  <option value="Photography" />
                  <option value="Video Production" />
                  <option value="Design" />
                  <option value="Add-Ons" />
                </datalist>
              </label>
              <label className="text-sm">
                <span className="block text-gray-600 mb-1">Price GHS</span>
                <input type="number" min={0} className={inputCls} value={form.priceGHS} onChange={(e) => setForm({ ...form, priceGHS: Number(e.target.value) })} />
              </label>
              <label className="text-sm">
                <span className="block text-gray-600 mb-1">Price USD</span>
                <input type="number" min={0} className={inputCls} value={form.priceUSD} onChange={(e) => setForm({ ...form, priceUSD: Number(e.target.value) })} />
              </label>
              <label className="text-sm">
                <span className="block text-gray-600 mb-1">Unit (e.g. per hour)</span>
                <input className={inputCls} value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="per hour" />
              </label>
              <label className="text-sm">
                <span className="block text-gray-600 mb-1">Duration note</span>
                <input className={inputCls} value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="2 hours" />
              </label>
              <label className="text-sm">
                <span className="block text-gray-600 mb-1">Web address (slug)</span>
                <input className={inputCls} value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="product-photography" />
                <span className="text-xs text-gray-400">Leave blank to generate from the name.</span>
              </label>
              <label className="text-sm">
                <span className="block text-gray-600 mb-1">Display order (lower comes first)</span>
                <input type="number" className={inputCls} value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} />
              </label>
            </div>
            <label className="text-sm block">
              <span className="block text-gray-600 mb-1">Short description</span>
              <textarea className={inputCls} rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </label>
            <label className="text-sm block">
              <span className="block text-gray-600 mb-1">What's included (comma separated)</span>
              <textarea className={inputCls} rows={2} value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} placeholder="Up to 8 products, Clean or styled shots" />
            </label>
            <div className="flex flex-wrap gap-6 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.requiresTime} onChange={(e) => setForm({ ...form, requiresTime: e.target.checked })} /> Ask for a start time</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.popular} onChange={(e) => setForm({ ...form, popular: e.target.checked })} /> Show "Most Booked" badge</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.isCustom} onChange={(e) => setForm({ ...form, isCustom: e.target.checked })} /> Custom (shows Contact Us)</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Visible on website</label>
            </div>
            <div className="flex gap-3">
              <Button type="submit" className="rounded-none" disabled={createMutation.isPending || updateMutation.isPending}>
                {editing ? "Save changes" : "Add package"}
              </Button>
              <Button type="button" variant="outline" className="rounded-none" onClick={() => { setShowForm(false); setEditing(null); setForm(emptyForm); }}>Cancel</Button>
            </div>
          </form>
        </div>
      )}

      {isLoading ? (
        <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
      ) : services && services.length > 0 ? (
        <div className="space-y-8">
          {Object.entries(groups).map(([category, items]) => (
            <div key={category}>
              <h3 className="font-display font-bold text-lg mb-3 flex items-center gap-2">
                {category} <span className="text-sm font-normal text-gray-400">({items.length})</span>
              </h3>
              <div className="bg-white border border-gray-200 divide-y divide-gray-200">
                {items.map((s: any) => (
                  <div key={s.id} className={`p-4 flex flex-wrap items-center gap-4 ${s.active === false ? "opacity-60" : ""}`}>
                    <div className="flex-1 min-w-[220px]">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-medium">{s.name}</h4>
                        {s.popular && <span className="text-[10px] uppercase tracking-wide bg-primary/10 text-primary px-2 py-0.5">Most booked</span>}
                        {s.isCustom && <span className="text-[10px] uppercase tracking-wide bg-gray-100 text-gray-600 px-2 py-0.5">Custom</span>}
                        {s.active === false && <span className="text-[10px] uppercase tracking-wide bg-red-50 text-red-600 px-2 py-0.5">Hidden</span>}
                      </div>
                      <p className="text-sm text-gray-500">
                        {s.isCustom ? "Contact Us" : `GH₵${(s.priceGHS ?? 0).toLocaleString()} · $${(s.priceUSD ?? 0).toLocaleString()}`}
                        {s.unit ? ` ${s.unit}` : ""}
                        {s.duration ? ` · ${s.duration}` : ""}
                        {s.slug ? ` · /${s.slug}` : ""}
                      </p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button variant="outline" size="sm" title={s.active === false ? "Show on website" : "Hide from website"} onClick={() => toggleActive(s)}>
                        {s.active === false ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      </Button>
                      <Button variant="outline" size="sm" title="Edit" onClick={() => startEdit(s)}><Pencil className="w-3 h-3" /></Button>
                      <Button variant="outline" size="sm" title="Delete" onClick={() => { if (confirm(`Delete "${s.name}"? This cannot be undone.`)) deleteMutation.mutate(s.id); }}><Trash2 className="w-3 h-3" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-8 text-center text-gray-500 bg-white border border-gray-200">No booking packages yet. Add one above.</div>
      )}
    </AdminLayout>
  );
}
