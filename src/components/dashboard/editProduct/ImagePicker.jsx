import { Upload, X } from "lucide-react";

/** Choosing new images to add, and the list of those chosen. */
export default function ImagePicker({ images, error, disabled, onChoose, onRemove }) {
  return (
    <div>
      <p className="block text-sm font-medium text-gray-700">Upload Images</p>
      <div className="mt-2">
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 px-4 py-6 transition hover:border-primary hover:bg-gray-50 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
          <Upload className="h-5 w-5 text-gray-600" />
          <span className="text-sm text-gray-600">Click to upload images or drag and drop</span>
          <input type="file" multiple accept="image/*" onChange={onChoose} className="sr-only" disabled={disabled} />
        </label>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </div>

      {images.length > 0 && (
        <div className="mt-3 space-y-2">
          {images.map((file, index) => (
            <div key={index} className="flex items-center justify-between rounded bg-gray-100 px-3 py-2">
              <span className="truncate text-sm text-gray-700">{file.name}</span>
              <button
                type="button"
                onClick={() => onRemove(index)}
                disabled={disabled}
                className="text-gray-500 hover:text-red-600 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
