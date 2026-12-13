import { ImagePlus, X } from "lucide-react";
import { describePhotoAllowance, photosLeft } from "@/lib/productEditor";

/** The product's photos, choosing more to add, and the list of those chosen. */
export default function ImagePicker({ existing, images, error, disabled, onChoose, onRemove, idFor }) {
  const full = photosLeft(existing.length, images.length) === 0;
  const hintId = idFor("photos-hint");
  const errorId = idFor("photos-error");

  return (
    <div>
      <p className="block text-sm font-medium text-gray-700">Photos</p>

      {existing.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2" aria-label="Current photos">
          {existing.map((url, index) => (
            <li key={url}>
              <img
                src={url}
                alt={`Current photo ${index + 1}`}
                className="h-16 w-16 rounded-lg border border-gray-200 bg-gray-100 object-cover"
              />
            </li>
          ))}
        </ul>
      )}

      <label
        className={`mt-2 flex items-center justify-center gap-2 rounded-lg border-2 border-dashed px-4 py-4 text-sm transition focus-within:border-primary focus-within:ring-1 focus-within:ring-primary ${
          full || disabled
            ? "cursor-not-allowed border-gray-200 text-gray-400"
            : "cursor-pointer border-gray-300 text-gray-600 hover:border-primary hover:bg-gray-50"
        }`}
      >
        <ImagePlus className="h-5 w-5" aria-hidden="true" />
        Choose photos to add
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={onChoose}
          className="sr-only"
          disabled={disabled || full}
          aria-describedby={error ? `${hintId} ${errorId}` : hintId}
        />
      </label>
      <p id={hintId} className="mt-1 text-xs text-gray-500">
        {describePhotoAllowance(existing.length, images.length)}
      </p>
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}

      {images.length > 0 && (
        <ul className="mt-3 space-y-2" aria-label="Photos to add">
          {images.map((file, index) => (
            <li key={`${file.name}-${index}`} className="flex items-center justify-between gap-3 rounded bg-gray-100 px-3 py-2">
              <span className="truncate text-sm text-gray-700">{file.name}</span>
              <button
                type="button"
                onClick={() => onRemove(index)}
                disabled={disabled}
                aria-label={`Remove ${file.name}`}
                className="rounded p-0.5 text-gray-500 hover:text-red-600 disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
