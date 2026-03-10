import { useState, useRef, useCallback, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Upload, X, Loader2, Image as ImageIcon, CloudUpload, CheckCircle2, Pencil } from "lucide-react";
import { toast } from "sonner";
import ImageCropEditor from "./ImageCropEditor";

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  className?: string;
  /** Set to false to skip the crop/edit step */
  enableCrop?: boolean;
}

export default function ImageUpload({ value, onChange, label = "Image", className = "", enableCrop = true }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<"idle" | "reading" | "uploading" | "done">("idle");
  const [cropFile, setCropFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  const uploadMutation = trpc.upload.uploadBase64.useMutation({
    onSuccess: (data) => {
      onChange(data.url);
      setUploadProgress("done");
      toast.success("Image uploaded!");
      setTimeout(() => {
        setUploading(false);
        setUploadProgress("idle");
      }, 800);
    },
    onError: (err) => {
      toast.error("Upload failed: " + err.message);
      setUploading(false);
      setUploadProgress("idle");
    },
  });

  const uploadBlob = useCallback((blob: Blob, filename: string) => {
    setUploading(true);
    setUploadProgress("reading");
    const reader = new FileReader();
    reader.onload = () => {
      setUploadProgress("uploading");
      const base64 = (reader.result as string).split(",")[1];
      uploadMutation.mutate({
        data: base64,
        filename,
        contentType: blob.type || "image/png",
      });
    };
    reader.readAsDataURL(blob);
  }, [uploadMutation]);

  const processFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file (PNG, JPG, GIF, WebP)");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }
    if (enableCrop) {
      setCropFile(file);
    } else {
      uploadBlob(file, file.name);
    }
  }, [enableCrop, uploadBlob]);

  const handleCropComplete = useCallback((croppedBlob: Blob, filename: string) => {
    // Delay unmounting so the pointer event doesn't fall through to the dialog overlay
    requestAnimationFrame(() => {
      setCropFile(null);
      uploadBlob(croppedBlob, filename);
    });
  }, [uploadBlob]);

  const handleCropCancel = useCallback(() => {
    // Delay unmounting so the pointer event doesn't fall through to the dialog overlay
    requestAnimationFrame(() => {
      setCropFile(null);
    });
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!uploading) setDragActive(true);
  }, [uploading]);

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

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (uploading) return;
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }, [uploading, processFile]);

  const progressLabel = {
    idle: "",
    reading: "Reading file...",
    uploading: "Uploading...",
    done: "Upload complete!",
  };

  return (
    <>
      {/* Crop editor modal */}
      {cropFile && (
        <ImageCropEditor
          file={cropFile}
          onComplete={handleCropComplete}
          onCancel={handleCropCancel}
        />
      )}

      <div className={className}>
        {/* If there's already an image, show the preview with replace/remove options */}
        {value ? (
          <>
            {label && <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>}
            <div className="rounded-lg overflow-hidden border border-gray-200 bg-gray-50">
              {/* Large centered image preview */}
              <div className="w-full bg-white">
                <img src={value} alt="" className="w-full max-h-56 object-contain" />
              </div>
              {/* Action buttons bar */}
              <div className="px-3 py-2.5 flex items-center gap-2 border-t border-gray-100 bg-gray-50">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
                >
                  {uploading ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
                  ) : (
                    <><Pencil className="w-4 h-4" /> Change Image</>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onChange("")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-red-600 bg-white border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
                >
                  <X className="w-4 h-4" /> Remove
                </button>
              </div>
              {/* URL input */}
              <div className="px-3 pb-2.5">
                <input
                  type="text"
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  className="w-full px-3 py-1.5 border border-gray-200 rounded-md focus:border-purple-400 focus:ring-1 focus:ring-purple-200 focus:outline-none text-xs text-gray-600 bg-white"
                  placeholder="Or paste image URL"
                />
              </div>
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
          </>
        ) : (
          <>
            {label && <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>}

            {/* Drop Zone */}
            <div
              ref={dropZoneRef}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => !uploading && fileInputRef.current?.click()}
              className={`
                relative cursor-pointer rounded-lg border-2 border-dashed transition-all duration-200 ease-in-out
                ${dragActive
                  ? "border-purple-400 bg-purple-50 scale-[1.01] shadow-sm"
                  : uploading
                    ? "border-gray-300 bg-gray-50 cursor-wait"
                    : "border-gray-300 bg-white hover:border-purple-300 hover:bg-purple-50/30"
                }
              `}
            >
              <div className="flex flex-col items-center justify-center py-8 px-4">
                <div className={`
                  mb-3 rounded-full p-3 transition-all duration-200
                  ${dragActive
                    ? "bg-purple-100 text-purple-600 scale-110"
                    : uploading
                      ? "bg-gray-100 text-gray-400"
                      : "bg-gray-100 text-gray-400"
                  }
                `}>
                  {uploadProgress === "done" ? (
                    <CheckCircle2 className="w-6 h-6 text-green-500" />
                  ) : uploading ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : dragActive ? (
                    <CloudUpload className="w-6 h-6 animate-bounce" />
                  ) : (
                    <ImageIcon className="w-6 h-6" />
                  )}
                </div>

                {uploading ? (
                  <div className="text-center">
                    <p className="text-sm font-medium text-gray-700">{progressLabel[uploadProgress]}</p>
                    <div className="mt-2 w-48 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          uploadProgress === "done" ? "bg-green-500 w-full" : "bg-purple-500 animate-pulse w-3/4"
                        }`}
                      />
                    </div>
                  </div>
                ) : dragActive ? (
                  <div className="text-center">
                    <p className="text-sm font-medium text-purple-600">Drop your image here</p>
                    <p className="text-xs text-purple-400 mt-1">Release to upload</p>
                  </div>
                ) : (
                  <div className="text-center">
                    <p className="text-sm text-gray-600">
                      <span className="font-medium text-purple-600 hover:text-purple-700">Click to upload</span>
                      {" "}or drag and drop
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      PNG, JPG, GIF, WebP up to 5MB
                      {enableCrop && " · Crop & edit before upload"}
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

            {/* URL input fallback */}
            <div className="mt-2 flex items-center gap-2">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-[10px] uppercase tracking-wider text-gray-400 font-medium">or</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="mt-2 w-full px-3 py-2 border border-gray-200 rounded-md focus:border-purple-400 focus:ring-1 focus:ring-purple-200 focus:outline-none text-xs text-gray-600 placeholder:text-gray-400"
              placeholder="Paste image URL here"
            />

            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
          </>
        )}
      </div>
    </>
  );
}
