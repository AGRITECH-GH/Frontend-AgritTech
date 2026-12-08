import { useState } from "react";
import { Upload, X } from "lucide-react";

const BYTES_PER_MB = 1024 * 1024;
const DROP_ZONE_ACTIVE = "border-primary bg-surface";

const ImagePreview = ({ file, url, index, disabled, onRemove }) => (
  <div className="relative overflow-hidden rounded-lg bg-gray-100">
    <img src={url} alt={`Preview ${index + 1}`} className="h-20 w-full object-cover" />
    <button
      type="button"
      onClick={onRemove}
      disabled={disabled}
      aria-label={`Remove image ${index + 1}`}
      className="absolute right-1 top-1 rounded bg-red-500 p-1 text-white hover:bg-red-600 disabled:opacity-50"
    >
      <X className="h-3 w-3" />
    </button>
    <p className="px-2 py-1 text-xs text-gray-600">{(file.size / BYTES_PER_MB).toFixed(2)} MB</p>
  </div>
);

/** Drop zone and previews for a new listing's photos. */
const PhotoUpload = ({ selection, disabled }) => {
  const [isDragging, setIsDragging] = useState(false);
  const { images, previewUrls, error, remaining, addImages, removeImage } = selection;

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    addImages(Array.from(event.dataTransfer.files || []));
  };

  return (
    <div className="mb-6">
      <p className="mb-2 block text-sm font-medium text-foreground">Upload Photos</p>
      <label
        htmlFor="product-photos-upload"
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`block cursor-pointer rounded-lg border-2 border-dashed border-border bg-surface/50 px-6 py-12 transition hover:border-primary hover:bg-surface ${
          isDragging ? DROP_ZONE_ACTIVE : ""
        }`}
      >
        <div className="text-center">
          <Upload className="mx-auto mb-3 h-8 w-8 text-primary" />
          <p className="text-sm font-medium text-foreground">Drag & drop images here</p>
          <p className="text-xs text-muted">or click to browse from your files</p>
          <p className="mt-2 text-xs text-muted">
            JPG, PNG or WEBP up to 5 MB each (max{" "}
            {remaining} remaining)
          </p>
        </div>
        <input
          id="product-photos-upload"
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => addImages(Array.from(event.target.files || []))}
          disabled={disabled}
          className="hidden"
        />
      </label>

      {error && <p className="mt-2 text-xs text-red-500">{error}</p>}

      {images.length > 0 && (
        <div className="mt-4">
          <p className="mb-3 text-sm font-medium text-foreground">
            {images.length} image
            {images.length !== 1 ? "s" : ""} selected
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {images.map((file, index) => (
              <ImagePreview
                key={index}
                file={file}
                url={previewUrls[index]}
                index={index}
                disabled={disabled}
                onRemove={() => removeImage(index)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PhotoUpload;
