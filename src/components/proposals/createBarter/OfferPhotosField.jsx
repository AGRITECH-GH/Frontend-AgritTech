import { LABEL_CLASS } from "./fieldStyles";

export default function OfferPhotosField({ photos, onChoose }) {
  return (
    <div>
      <label htmlFor="barter-images" className={LABEL_CLASS}>
        Offer images (optional)
      </label>
      <input
        id="barter-images"
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        multiple
        onChange={onChoose}
        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground file:mr-3 file:rounded-md file:border-0 file:bg-primary/10 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-primary"
      />
      <p className="mt-1 text-xs text-muted">Up to 3 images. JPG, JPEG, PNG, WEBP. Max 5MB each.</p>
      {photos.length > 0 && (
        <div className="mt-3 grid grid-cols-3 gap-2">
          {photos.map(({ file, url }) => (
            <div key={`${file.name}-${file.lastModified}`} className="rounded-lg border border-border/60 bg-white p-1.5">
              <img src={url} alt={file.name || "Barter image"} className="h-20 w-full rounded object-cover" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
