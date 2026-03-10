import { useState, useRef, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import {
  CloudUpload,
  X,
  Loader2,
  CheckCircle2,
  Images,
  Pencil,
  AlertCircle,
  GripVertical,
} from "lucide-react";
import { toast } from "sonner";
import ImageCropEditor from "./ImageCropEditor";

interface QueueItem {
  id: string;
  file: File;
  preview: string;
  status: "pending" | "editing" | "uploading" | "done" | "error";
  url?: string;
  caption?: string;
  error?: string;
}

interface MultiImageUploadProps {
  onImagesUploaded: (images: { url: string; caption?: string }[]) => void;
  maxFiles?: number;
  className?: string;
}

let queueIdCounter = 0;

export default function MultiImageUpload({
  onImagesUploaded,
  maxFiles = 20,
  className = "",
}: MultiImageUploadProps) {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [editingItem, setEditingItem] = useState<QueueItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  const uploadMutation = trpc.upload.uploadBase64.useMutation();

  const addFiles = useCallback(
    (files: FileList | File[]) => {
      const validFiles: File[] = [];
      Array.from(files).forEach((file) => {
        if (!file.type.startsWith("image/")) {
          toast.error(`${file.name} is not an image`);
          return;
        }
        if (file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name} exceeds 5MB limit`);
          return;
        }
        validFiles.push(file);
      });

      if (queue.length + validFiles.length > maxFiles) {
        toast.error(`Maximum ${maxFiles} images allowed`);
        validFiles.splice(maxFiles - queue.length);
      }

      const newItems: QueueItem[] = validFiles.map((file) => ({
        id: `img_${++queueIdCounter}`,
        file,
        preview: URL.createObjectURL(file),
        status: "pending" as const,
        caption: "",
      }));

      setQueue((prev) => [...prev, ...newItems]);
    },
    [queue.length, maxFiles]
  );

  const removeFromQueue = useCallback((id: string) => {
    setQueue((prev) => {
      const item = prev.find((i) => i.id === id);
      if (item) URL.revokeObjectURL(item.preview);
      return prev.filter((i) => i.id !== id);
    });
  }, []);

  const updateCaption = useCallback((id: string, caption: string) => {
    setQueue((prev) => prev.map((i) => (i.id === id ? { ...i, caption } : i)));
  }, []);

  const openEditor = useCallback((item: QueueItem) => {
    setEditingItem(item);
  }, []);

  const handleCropComplete = useCallback(
    (croppedBlob: Blob, filename: string) => {
      if (!editingItem) return;
      const newFile = new File([croppedBlob], filename, { type: croppedBlob.type });
      const newPreview = URL.createObjectURL(newFile);
      // Delay unmounting so the pointer event doesn't fall through to the dialog overlay
      requestAnimationFrame(() => {
        setQueue((prev) =>
          prev.map((i) => {
            if (i.id === editingItem.id) {
              URL.revokeObjectURL(i.preview);
              return { ...i, file: newFile, preview: newPreview };
            }
            return i;
          })
        );
        setEditingItem(null);
      });
    },
    [editingItem]
  );

  const handleCropCancel = useCallback(() => {
    // Delay unmounting so the pointer event doesn't fall through to the dialog overlay
    requestAnimationFrame(() => {
      setEditingItem(null);
    });
  }, []);

  const uploadAll = useCallback(async () => {
    const pendingItems = queue.filter((i) => i.status === "pending");
    if (pendingItems.length === 0) {
      toast.error("No images to upload");
      return;
    }

    const results: { url: string; caption?: string }[] = [];

    for (const item of pendingItems) {
      setQueue((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, status: "uploading" as const } : i))
      );

      try {
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve((reader.result as string).split(",")[1]);
          reader.onerror = reject;
          reader.readAsDataURL(item.file);
        });

        const result = await uploadMutation.mutateAsync({
          data: base64,
          filename: item.file.name,
          contentType: item.file.type,
        });

        setQueue((prev) =>
          prev.map((i) =>
            i.id === item.id ? { ...i, status: "done" as const, url: result.url } : i
          )
        );

        results.push({ url: result.url, caption: item.caption || undefined });
      } catch (err: any) {
        setQueue((prev) =>
          prev.map((i) =>
            i.id === item.id
              ? { ...i, status: "error" as const, error: err.message || "Upload failed" }
              : i
          )
        );
      }
    }

    if (results.length > 0) {
      onImagesUploaded(results);
      toast.success(`${results.length} image${results.length > 1 ? "s" : ""} uploaded successfully`);
    }

    const failedCount = pendingItems.length - results.length;
    if (failedCount > 0) {
      toast.error(`${failedCount} image${failedCount > 1 ? "s" : ""} failed to upload`);
    }
  }, [queue, uploadMutation, onImagesUploaded]);

  const clearCompleted = useCallback(() => {
    setQueue((prev) => {
      prev.filter((i) => i.status === "done").forEach((i) => URL.revokeObjectURL(i.preview));
      return prev.filter((i) => i.status !== "done");
    });
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) addFiles(e.target.files);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDragEnter = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(true);
    },
    []
  );

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (dropZoneRef.current && !dropZoneRef.current.contains(e.relatedTarget as Node)) {
      setDragActive(false);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      if (e.dataTransfer.files) addFiles(e.dataTransfer.files);
    },
    [addFiles]
  );

  const pendingCount = queue.filter((i) => i.status === "pending").length;
  const doneCount = queue.filter((i) => i.status === "done").length;
  const uploadingCount = queue.filter((i) => i.status === "uploading").length;
  const isUploading = uploadingCount > 0;

  return (
    <>
      {/* Crop editor modal */}
      {editingItem && (
        <ImageCropEditor
          file={editingItem.file}
          onComplete={handleCropComplete}
          onCancel={handleCropCancel}
        />
      )}

      <div className={className}>
        {/* Drop zone */}
        <div
          ref={dropZoneRef}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => !isUploading && fileInputRef.current?.click()}
          className={`
            relative cursor-pointer rounded-lg border-2 border-dashed transition-all duration-200
            ${dragActive
              ? "border-purple-400 bg-purple-50 scale-[1.01] shadow-sm"
              : isUploading
                ? "border-gray-300 bg-gray-50 cursor-wait"
                : "border-gray-300 bg-white hover:border-purple-300 hover:bg-purple-50/30"
            }
          `}
        >
          <div className="flex flex-col items-center justify-center py-6 px-4">
            <div
              className={`mb-2 rounded-full p-3 transition-all duration-200 ${
                dragActive ? "bg-purple-100 text-purple-600 scale-110" : "bg-gray-100 text-gray-400"
              }`}
            >
              {dragActive ? (
                <CloudUpload className="w-6 h-6 animate-bounce" />
              ) : (
                <Images className="w-6 h-6" />
              )}
            </div>
            {dragActive ? (
              <p className="text-sm font-medium text-purple-600">Drop images here</p>
            ) : (
              <div className="text-center">
                <p className="text-sm text-gray-600">
                  <span className="font-medium text-purple-600">Click to select</span> or drag and
                  drop multiple images
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  PNG, JPG, GIF, WebP up to 5MB each · Max {maxFiles} images
                </p>
              </div>
            )}
          </div>

          {dragActive && (
            <div className="absolute inset-0 rounded-lg pointer-events-none">
              <div className="absolute inset-0 rounded-lg border-2 border-purple-400 animate-pulse" />
            </div>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileSelect}
          className="hidden"
        />

        {/* Queue */}
        {queue.length > 0 && (
          <div className="mt-4 space-y-3">
            {/* Queue header */}
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-700">
                {queue.length} image{queue.length > 1 ? "s" : ""} selected
                {doneCount > 0 && (
                  <span className="text-green-600 ml-1">· {doneCount} uploaded</span>
                )}
              </p>
              <div className="flex gap-2">
                {doneCount > 0 && (
                  <button
                    onClick={clearCompleted}
                    className="text-xs text-gray-500 hover:text-gray-700 underline"
                  >
                    Clear completed
                  </button>
                )}
              </div>
            </div>

            {/* Image grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {queue.map((item) => (
                <div
                  key={item.id}
                  className={`relative group rounded-lg overflow-hidden border transition-all ${
                    item.status === "done"
                      ? "border-green-300 bg-green-50"
                      : item.status === "error"
                        ? "border-red-300 bg-red-50"
                        : item.status === "uploading"
                          ? "border-purple-300 bg-purple-50"
                          : "border-gray-200 bg-white"
                  }`}
                >
                  {/* Thumbnail */}
                  <div className="aspect-square relative">
                    <img
                      src={item.preview}
                      alt=""
                      className="w-full h-full object-cover"
                    />

                    {/* Status overlay */}
                    {item.status === "uploading" && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <Loader2 className="w-6 h-6 text-white animate-spin" />
                      </div>
                    )}
                    {item.status === "done" && (
                      <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
                        <CheckCircle2 className="w-6 h-6 text-green-600" />
                      </div>
                    )}
                    {item.status === "error" && (
                      <div className="absolute inset-0 bg-red-500/20 flex items-center justify-center">
                        <AlertCircle className="w-6 h-6 text-red-600" />
                      </div>
                    )}

                    {/* Action buttons (visible on hover for pending items) */}
                    {item.status === "pending" && (
                      <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditor(item);
                          }}
                          className="bg-white/90 backdrop-blur-sm p-1.5 rounded-md shadow hover:bg-white"
                          title="Edit / Crop"
                        >
                          <Pencil className="w-3 h-3 text-gray-700" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFromQueue(item.id);
                          }}
                          className="bg-white/90 backdrop-blur-sm p-1.5 rounded-md shadow hover:bg-red-50"
                          title="Remove"
                        >
                          <X className="w-3 h-3 text-red-500" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Caption input (only for pending items) */}
                  {item.status === "pending" && (
                    <div className="p-2">
                      <input
                        type="text"
                        value={item.caption || ""}
                        onChange={(e) => updateCaption(item.id, e.target.value)}
                        placeholder="Caption (optional)"
                        className="w-full px-2 py-1 text-xs border border-gray-200 rounded focus:border-purple-400 focus:ring-1 focus:ring-purple-200 focus:outline-none"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  )}

                  {/* Error message */}
                  {item.status === "error" && (
                    <div className="p-2">
                      <p className="text-xs text-red-500 truncate">{item.error}</p>
                    </div>
                  )}

                  {/* File name for done items */}
                  {item.status === "done" && (
                    <div className="p-2">
                      <p className="text-xs text-green-600 truncate">Uploaded</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Upload button */}
            {pendingCount > 0 && (
              <button
                onClick={uploadAll}
                disabled={isUploading}
                className="w-full py-2.5 px-4 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-wait transition-colors flex items-center justify-center gap-2"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Uploading {uploadingCount} of {pendingCount}...
                  </>
                ) : (
                  <>
                    <CloudUpload className="w-4 h-4" />
                    Upload {pendingCount} Image{pendingCount > 1 ? "s" : ""} to Gallery
                  </>
                )}
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
}
