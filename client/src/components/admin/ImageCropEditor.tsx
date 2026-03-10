import { useState, useRef, useCallback, useEffect } from "react";
import ReactCrop, { type Crop, type PixelCrop, centerCrop, makeAspectCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { createPortal } from "react-dom";
import {
  Crop as CropIcon,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  Sun,
  Contrast,
  Undo2,
  Check,
  X,
  ZoomIn,
  ZoomOut,
  RectangleHorizontal,
  Square,
  RectangleVertical,
} from "lucide-react";

interface ImageCropEditorProps {
  file: File;
  onComplete: (croppedBlob: Blob, filename: string) => void;
  onCancel: () => void;
}

type AspectOption = { label: string; value: number | undefined; icon: React.ReactNode };

const ASPECT_OPTIONS: AspectOption[] = [
  { label: "Free", value: undefined, icon: <CropIcon className="w-3.5 h-3.5" /> },
  { label: "1:1", value: 1, icon: <Square className="w-3.5 h-3.5" /> },
  { label: "16:9", value: 16 / 9, icon: <RectangleHorizontal className="w-3.5 h-3.5" /> },
  { label: "4:3", value: 4 / 3, icon: <RectangleHorizontal className="w-3.5 h-3.5" /> },
  { label: "3:4", value: 3 / 4, icon: <RectangleVertical className="w-3.5 h-3.5" /> },
  { label: "9:16", value: 9 / 16, icon: <RectangleVertical className="w-3.5 h-3.5" /> },
];

export default function ImageCropEditor({ file, onComplete, onCancel }: ImageCropEditorProps) {
  const [imgSrc, setImgSrc] = useState("");
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [aspect, setAspect] = useState<number | undefined>(undefined);
  const [zoom, setZoom] = useState(1);
  const [activeTab, setActiveTab] = useState<"crop" | "adjust">("crop");
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Load file into data URL
  useEffect(() => {
    const reader = new FileReader();
    reader.onload = () => setImgSrc(reader.result as string);
    reader.readAsDataURL(file);
  }, [file]);

  // Disable pointer events on Radix dialog overlays while crop editor is open
  // This prevents the dialog from closing when interacting with the crop editor
  useEffect(() => {
    const overlays = document.querySelectorAll<HTMLElement>('[data-radix-dialog-overlay], [role="dialog"]');
    const originals: { el: HTMLElement; pe: string }[] = [];
    overlays.forEach((el) => {
      originals.push({ el, pe: el.style.pointerEvents });
      el.style.pointerEvents = 'none';
    });
    return () => {
      originals.forEach(({ el, pe }) => {
        el.style.pointerEvents = pe;
      });
    };
  }, []);

  const onImageLoad = useCallback(
    (e: React.SyntheticEvent<HTMLImageElement>) => {
      const { width, height } = e.currentTarget;
      const initialCrop = centerCrop(
        makeAspectCrop({ unit: "%", width: 80 }, aspect || width / height, width, height),
        width,
        height
      );
      setCrop(initialCrop);
    },
    [aspect]
  );

  const handleRotate = () => setRotation((r) => (r + 90) % 360);
  const handleFlipH = () => setFlipH((f) => !f);
  const handleFlipV = () => setFlipV((f) => !f);

  const handleReset = () => {
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
    setBrightness(100);
    setContrast(100);
    setZoom(1);
    setAspect(undefined);
    setCrop(undefined);
    setCompletedCrop(undefined);
  };

  const handleApply = useCallback(async () => {
    const image = imgRef.current;
    if (!image) return;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    let sx: number, sy: number, sw: number, sh: number;
    if (completedCrop && completedCrop.width > 0 && completedCrop.height > 0) {
      sx = completedCrop.x * scaleX;
      sy = completedCrop.y * scaleY;
      sw = completedCrop.width * scaleX;
      sh = completedCrop.height * scaleY;
    } else {
      sx = 0;
      sy = 0;
      sw = image.naturalWidth;
      sh = image.naturalHeight;
    }

    const isRotated = rotation === 90 || rotation === 270;
    canvas.width = isRotated ? sh : sw;
    canvas.height = isRotated ? sw : sh;

    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
    ctx.drawImage(image, sx, sy, sw, sh, -sw / 2, -sh / 2, sw, sh);
    ctx.restore();

    canvas.toBlob(
      (blob) => {
        if (blob) {
          const ext = file.name.split(".").pop() || "png";
          const name = file.name.replace(/\.[^.]+$/, "") + "_edited." + ext;
          onComplete(blob, name);
        }
      },
      file.type || "image/png",
      0.92
    );
  }, [completedCrop, rotation, flipH, flipV, brightness, contrast, file, onComplete]);

  // Block ALL event propagation so parent dialogs don't close
  const stopAll = useCallback((e: React.MouseEvent | React.PointerEvent) => {
    e.stopPropagation();
  }, []);

  const content = (
    <div
      data-crop-editor
      className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={stopAll}
      onMouseDown={stopAll}
      onPointerDown={stopAll}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-4xl flex flex-col"
        style={{ maxHeight: "calc(100vh - 2rem)" }}
        onClick={stopAll}
        onMouseDown={stopAll}
        onPointerDown={stopAll}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b bg-gray-50 shrink-0 rounded-t-xl">
          <h3 className="font-semibold text-gray-800">Edit Image</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            >
              <Undo2 className="w-3.5 h-3.5" /> Reset
            </button>
            <button
              onClick={onCancel}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            >
              <X className="w-3.5 h-3.5" /> Cancel
            </button>
            <button
              onClick={handleApply}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium text-white bg-purple-600 rounded-md hover:bg-purple-700 transition-colors"
            >
              <Check className="w-3.5 h-3.5" /> Apply & Upload
            </button>
          </div>
        </div>

        {/* Canvas area - takes up most of the space */}
        <div className="flex-1 overflow-auto bg-neutral-900 flex items-center justify-center p-6 min-h-0">
          {!imgSrc ? (
            <div className="text-center">
              <div className="animate-spin w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full mx-auto" />
              <p className="text-sm text-gray-400 mt-3">Loading image...</p>
            </div>
          ) : (
            <div
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: "center center",
                transition: "transform 0.2s ease",
              }}
            >
              <ReactCrop
                crop={crop}
                onChange={(c) => setCrop(c)}
                onComplete={(c) => setCompletedCrop(c)}
                aspect={aspect}
              >
                <img
                  ref={imgRef}
                  src={imgSrc}
                  alt="Edit"
                  onLoad={onImageLoad}
                  style={{
                    maxHeight: "60vh",
                    maxWidth: "100%",
                    display: "block",
                    transform: `rotate(${rotation}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`,
                    filter: `brightness(${brightness}%) contrast(${contrast}%)`,
                    transition: "transform 0.3s ease, filter 0.2s ease",
                  }}
                />
              </ReactCrop>
            </div>
          )}
        </div>

        {/* Compact Toolbar */}
        <div className="border-t bg-gray-50 shrink-0 rounded-b-xl">
          {/* Tab switcher */}
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab("crop")}
              className={`flex-1 py-2 text-xs font-medium transition-colors ${
                activeTab === "crop"
                  ? "text-purple-600 border-b-2 border-purple-600 bg-white"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Crop & Transform
            </button>
            <button
              onClick={() => setActiveTab("adjust")}
              className={`flex-1 py-2 text-xs font-medium transition-colors ${
                activeTab === "adjust"
                  ? "text-purple-600 border-b-2 border-purple-600 bg-white"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Adjustments
            </button>
          </div>

          <div className="px-5 py-3">
            {activeTab === "crop" ? (
              <div className="space-y-3">
                {/* Aspect ratio options */}
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-gray-400 font-medium mb-2">Aspect Ratio</p>
                  <div className="flex gap-1.5 flex-wrap">
                    {ASPECT_OPTIONS.map((opt) => (
                      <button
                        key={opt.label}
                        onClick={() => {
                          setAspect(opt.value);
                          setCrop(undefined);
                        }}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-md border transition-colors ${
                          aspect === opt.value
                            ? "bg-purple-100 border-purple-300 text-purple-700"
                            : "bg-white border-gray-200 text-gray-600 hover:border-purple-200"
                        }`}
                      >
                        {opt.icon} {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Transform buttons */}
                <div className="flex items-center gap-3">
                  <p className="text-[10px] uppercase tracking-wider text-gray-400 font-medium">Transform</p>
                  <div className="flex gap-1.5">
                    <button
                      onClick={handleRotate}
                      className="p-2 rounded-md bg-white border border-gray-200 text-gray-600 hover:border-purple-200 hover:text-purple-600 transition-colors"
                      title="Rotate 90°"
                    >
                      <RotateCw className="w-4 h-4" />
                    </button>
                    <button
                      onClick={handleFlipH}
                      className={`p-2 rounded-md border transition-colors ${
                        flipH
                          ? "bg-purple-100 border-purple-300 text-purple-700"
                          : "bg-white border-gray-200 text-gray-600 hover:border-purple-200 hover:text-purple-600"
                      }`}
                      title="Flip Horizontal"
                    >
                      <FlipHorizontal className="w-4 h-4" />
                    </button>
                    <button
                      onClick={handleFlipV}
                      className={`p-2 rounded-md border transition-colors ${
                        flipV
                          ? "bg-purple-100 border-purple-300 text-purple-700"
                          : "bg-white border-gray-200 text-gray-600 hover:border-purple-200 hover:text-purple-600"
                      }`}
                      title="Flip Vertical"
                    >
                      <FlipVertical className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="ml-auto flex items-center gap-1.5">
                    <p className="text-[10px] uppercase tracking-wider text-gray-400 font-medium">Zoom</p>
                    <button
                      onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}
                      className="p-1.5 rounded-md bg-white border border-gray-200 text-gray-600 hover:border-purple-200 transition-colors"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs text-gray-500 w-10 text-center">{Math.round(zoom * 100)}%</span>
                    <button
                      onClick={() => setZoom((z) => Math.min(3, z + 0.1))}
                      className="p-1.5 rounded-md bg-white border border-gray-200 text-gray-600 hover:border-purple-200 transition-colors"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Brightness */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 w-24 shrink-0">
                    <Sun className="w-4 h-4 text-gray-500" />
                    <span className="text-xs text-gray-600">Brightness</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={150}
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="flex-1 h-1.5 bg-gray-200 rounded-full appearance-none cursor-pointer accent-purple-600"
                  />
                  <span className="text-xs text-gray-500 w-10 text-right">{brightness}%</span>
                </div>

                {/* Contrast */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 w-24 shrink-0">
                    <Contrast className="w-4 h-4 text-gray-500" />
                    <span className="text-xs text-gray-600">Contrast</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={150}
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="flex-1 h-1.5 bg-gray-200 rounded-full appearance-none cursor-pointer accent-purple-600"
                  />
                  <span className="text-xs text-gray-500 w-10 text-right">{contrast}%</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );

  // Render via portal to document.body so it sits above ALL dialogs
  return createPortal(content, document.body);
}
