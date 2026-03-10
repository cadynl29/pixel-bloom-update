import { useState } from "react";
import AdminLayout from "./AdminLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import ImageUpload from "@/components/admin/ImageUpload";
import MultiImageUpload from "@/components/admin/MultiImageUpload";
import { Plus, Pencil, Trash2, Images, X, GripVertical, Save } from "lucide-react";

interface ModelForm {
  name: string;
  gender: "female" | "male";
  height: string;
  weight: string;
  eyeColor: string;
  bustChest: string;
  waist: string;
  shoe: string;
  hairColor: string;
  profileImage: string;
  bio: string;
}

const emptyForm: ModelForm = {
  name: "",
  gender: "female",
  height: "",
  weight: "",
  eyeColor: "",
  bustChest: "",
  waist: "",
  shoe: "",
  hairColor: "",
  profileImage: "",
  bio: "",
};

export default function AdminModels() {
  const { data: models, isLoading } = trpc.models.getAll.useQuery();
  const createMutation = trpc.models.create.useMutation();
  const updateMutation = trpc.models.update.useMutation();
  const deleteMutation = trpc.models.delete.useMutation();
  const addGalleryMutation = trpc.models.addGalleryImage.useMutation();
  const removeGalleryMutation = trpc.models.removeGalleryImage.useMutation();
  const reorderGalleryMutation = trpc.models.reorderGallery.useMutation();
  const utils = trpc.useUtils();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [galleryDialogOpen, setGalleryDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ModelForm>(emptyForm);
  const [galleryModelId, setGalleryModelId] = useState<number | null>(null);
  const [newGalleryUrl, setNewGalleryUrl] = useState("");
  const [newGalleryCaption, setNewGalleryCaption] = useState("");
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [localGalleryOrder, setLocalGalleryOrder] = useState<any[] | null>(null);
  const [hasReordered, setHasReordered] = useState(false);

  const galleryModel = models?.find((m) => m.id === galleryModelId);
  const { data: galleryModelDetail } = trpc.models.getById.useQuery(
    { id: galleryModelId! },
    { enabled: !!galleryModelId }
  );

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (model: any) => {
    setEditingId(model.id);
    setForm({
      name: model.name || "",
      gender: model.gender || "female",
      height: model.height || "",
      weight: model.weight || "",
      eyeColor: model.eyeColor || "",
      bustChest: model.bustChest || "",
      waist: model.waist || "",
      shoe: model.shoe || "",
      hairColor: model.hairColor || "",
      profileImage: model.profileImage || "",
      bio: model.bio || "",
    });
    setDialogOpen(true);
  };

  const openGallery = (modelId: number) => {
    setGalleryModelId(modelId);
    setNewGalleryUrl("");
    setNewGalleryCaption("");
    setLocalGalleryOrder(null);
    setHasReordered(false);
    setDraggedIndex(null);
    setDragOverIndex(null);
    setGalleryDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      toast.error("Name is required");
      return;
    }
    try {
      if (editingId) {
        await updateMutation.mutateAsync({ id: editingId, ...form });
        toast.success("Model updated");
      } else {
        await createMutation.mutateAsync(form);
        toast.success("Model created");
      }
      utils.models.getAll.invalidate();
      setDialogOpen(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to save model");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this model? This will also remove all gallery images.")) return;
    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("Model deleted");
      utils.models.getAll.invalidate();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete");
    }
  };

  const handleAddGalleryImage = async () => {
    if (!galleryModelId || !newGalleryUrl.trim()) return;
    try {
      await addGalleryMutation.mutateAsync({
        modelId: galleryModelId,
        imageUrl: newGalleryUrl,
        caption: newGalleryCaption || undefined,
      });
      toast.success("Gallery image added");
      setNewGalleryUrl("");
      setNewGalleryCaption("");
      utils.models.getById.invalidate({ id: galleryModelId });
    } catch (err: any) {
      toast.error(err.message || "Failed to add image");
    }
  };

  const handleBatchGalleryUpload = async (images: { url: string; caption?: string }[]) => {
    if (!galleryModelId) return;
    for (const img of images) {
      try {
        await addGalleryMutation.mutateAsync({
          modelId: galleryModelId,
          imageUrl: img.url,
          caption: img.caption,
        });
      } catch (err: any) {
        toast.error(`Failed to add image: ${err.message}`);
      }
    }
    utils.models.getById.invalidate({ id: galleryModelId });
  };

  const handleRemoveGalleryImage = async (imageId: number) => {
    if (!galleryModelId) return;
    try {
      await removeGalleryMutation.mutateAsync({ id: imageId });
      toast.success("Gallery image removed");
      // Also remove from local order if reordering
      if (localGalleryOrder) {
        setLocalGalleryOrder(prev => prev?.filter(img => img.id !== imageId) || null);
      }
      utils.models.getById.invalidate({ id: galleryModelId });
    } catch (err: any) {
      toast.error(err.message || "Failed to remove image");
    }
  };

  // Gallery currently displayed (local reorder state or server state)
  const displayGallery = localGalleryOrder || galleryModelDetail?.gallery || [];

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    setDragOverIndex(index);
  };

  const handleDragEnd = () => {
    if (draggedIndex === null || dragOverIndex === null || draggedIndex === dragOverIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }
    const items = [...displayGallery];
    const [removed] = items.splice(draggedIndex, 1);
    items.splice(dragOverIndex, 0, removed);
    setLocalGalleryOrder(items);
    setHasReordered(true);
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleSaveOrder = async () => {
    if (!galleryModelId || !localGalleryOrder) return;
    try {
      await reorderGalleryMutation.mutateAsync({
        orderedIds: localGalleryOrder.map((img: any) => img.id),
      });
      toast.success("Gallery order saved");
      setHasReordered(false);
      setLocalGalleryOrder(null);
      utils.models.getById.invalidate({ id: galleryModelId });
    } catch (err: any) {
      toast.error(err.message || "Failed to save order");
    }
  };

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Models</h1>
          <p className="text-sm text-neutral-500">Manage your model roster and their galleries</p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="w-4 h-4" /> Add Model
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] bg-neutral-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : !models?.length ? (
        <div className="text-center py-20 bg-neutral-50 rounded-xl">
          <p className="text-neutral-500 mb-4">No models yet</p>
          <Button onClick={openCreate}>Add Your First Model</Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {models.map((model) => (
            <div key={model.id} className="group relative bg-white rounded-xl border overflow-hidden">
              <div className="aspect-[3/4] bg-neutral-100">
                {model.profileImage ? (
                  <img
                    src={model.profileImage}
                    alt={model.name}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-neutral-400">
                    No Photo
                  </div>
                )}
              </div>
              <div className="p-3">
                <h3 className="font-semibold text-sm truncate">{model.name}</h3>
                <p className="text-xs text-neutral-500 capitalize">{model.gender} &middot; {model.height || "N/A"}</p>
              </div>
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => openGallery(model.id)}
                  className="bg-white/90 backdrop-blur-sm p-1.5 rounded-lg shadow hover:bg-white"
                  title="Manage Gallery"
                >
                  <Images className="w-4 h-4" />
                </button>
                <button
                  onClick={() => openEdit(model)}
                  className="bg-white/90 backdrop-blur-sm p-1.5 rounded-lg shadow hover:bg-white"
                  title="Edit"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(model.id)}
                  className="bg-white/90 backdrop-blur-sm p-1.5 rounded-lg shadow hover:bg-red-50 text-red-500"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto" onInteractOutside={(e) => { if (document.querySelector('[data-crop-editor]')) e.preventDefault(); }} onPointerDownOutside={(e) => { if (document.querySelector('[data-crop-editor]')) e.preventDefault(); }}>
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Model" : "Add Model"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">Name *</label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Gender</label>
              <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v as "female" | "male" })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="male">Male</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Profile Image</label>
              <ImageUpload value={form.profileImage} onChange={(url) => setForm({ ...form, profileImage: url })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium mb-1 block">Height</label>
                <Input value={form.height} onChange={(e) => setForm({ ...form, height: e.target.value })} placeholder="e.g. 5'7" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Weight</label>
                <Input value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} placeholder="e.g. 58KG" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium mb-1 block">Eye Color</label>
                <Input value={form.eyeColor} onChange={(e) => setForm({ ...form, eyeColor: e.target.value })} placeholder="e.g. Black" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Hair Color</label>
                <Input value={form.hairColor} onChange={(e) => setForm({ ...form, hairColor: e.target.value })} placeholder="e.g. Black" />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-sm font-medium mb-1 block">Bust/Chest</label>
                <Input value={form.bustChest} onChange={(e) => setForm({ ...form, bustChest: e.target.value })} placeholder="e.g. 32" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Waist</label>
                <Input value={form.waist} onChange={(e) => setForm({ ...form, waist: e.target.value })} placeholder="e.g. 26" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Shoe</label>
                <Input value={form.shoe} onChange={(e) => setForm({ ...form, shoe: e.target.value })} placeholder="e.g. 39/40" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Bio</label>
              <Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Short bio (optional)" rows={3} />
            </div>
            <Button onClick={handleSubmit} className="w-full" disabled={createMutation.isPending || updateMutation.isPending}>
              {editingId ? "Update Model" : "Create Model"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Gallery Management Dialog */}
      <Dialog open={galleryDialogOpen} onOpenChange={setGalleryDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" onInteractOutside={(e) => { if (document.querySelector('[data-crop-editor]')) e.preventDefault(); }} onPointerDownOutside={(e) => { if (document.querySelector('[data-crop-editor]')) e.preventDefault(); }}>
          <DialogHeader>
            <DialogTitle>Gallery - {galleryModel?.name}</DialogTitle>
          </DialogHeader>

          {/* Batch upload section */}
          <div className="border rounded-lg p-4">
            <p className="text-sm font-medium mb-3">Add Gallery Images</p>
            <MultiImageUpload
              onImagesUploaded={handleBatchGalleryUpload}
              maxFiles={20}
            />
          </div>

          {/* Existing gallery images with drag-to-reorder */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium">
                Current Gallery ({displayGallery.length} images)
              </p>
              <div className="flex items-center gap-2">
                {displayGallery.length > 1 && (
                  <span className="text-xs text-gray-400">Drag to reorder</span>
                )}
                {hasReordered && (
                  <Button
                    size="sm"
                    onClick={handleSaveOrder}
                    disabled={reorderGalleryMutation.isPending}
                    className="gap-1.5 bg-purple-600 hover:bg-purple-700"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {reorderGalleryMutation.isPending ? "Saving..." : "Save Order"}
                  </Button>
                )}
              </div>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {displayGallery.map((img: any, index: number) => (
                <div
                  key={img.id}
                  draggable
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDragEnd={handleDragEnd}
                  className={`relative group rounded-lg overflow-hidden border-2 transition-all cursor-grab active:cursor-grabbing ${
                    draggedIndex === index
                      ? "opacity-40 border-purple-400 scale-95"
                      : dragOverIndex === index
                        ? "border-purple-400 shadow-lg scale-105"
                        : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <img src={img.imageUrl} alt={img.caption || ""} className="w-full aspect-square object-cover pointer-events-none" />
                  
                  {/* Drag handle indicator */}
                  <div className="absolute top-1 left-1 bg-white/80 backdrop-blur-sm p-1 rounded-md shadow opacity-0 group-hover:opacity-100 transition-opacity">
                    <GripVertical className="w-3 h-3 text-gray-500" />
                  </div>

                  {/* Position badge */}
                  <div className="absolute bottom-1 left-1 bg-black/60 text-white text-[10px] font-medium px-1.5 py-0.5 rounded">
                    {index + 1}
                  </div>

                  {/* Remove button */}
                  <button
                    onClick={(e) => { e.stopPropagation(); handleRemoveGalleryImage(img.id); }}
                    className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3" />
                  </button>

                  {img.caption && (
                    <p className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs p-1 pl-7 truncate">
                      {img.caption}
                    </p>
                  )}
                </div>
              ))}
              {displayGallery.length === 0 && (
                <p className="col-span-full text-center text-neutral-400 py-8">No gallery images yet. Drag and drop images above to get started.</p>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
