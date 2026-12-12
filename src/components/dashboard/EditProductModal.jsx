import { useId } from "react";
import { AlertCircle, X } from "lucide-react";
import EditorActions from "@/components/dashboard/editProduct/EditorActions";
import ImagePicker from "@/components/dashboard/editProduct/ImagePicker";
import NegotiableField from "@/components/dashboard/editProduct/NegotiableField";
import PublishedSwitch from "@/components/dashboard/editProduct/PublishedSwitch";
import QuantityFields from "@/components/dashboard/editProduct/QuantityFields";
import TextFields from "@/components/dashboard/editProduct/TextFields";
import UnitField from "@/components/dashboard/editProduct/UnitField";
import { useProductEditor } from "@/hooks/useProductEditor";

/** Mount only while editing; pass key={product.id} so each product gets fresh state. */
const EditProductModal = ({ onClose, product, onSave, onUploadImages, isSaving }) => {
  const editor = useProductEditor({ product, onSave, onUploadImages, onClose });
  const fieldId = useId();
  const idFor = (name) => `${fieldId}-${name}`;
  const busy = isSaving || editor.isUploading;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={idFor("heading")}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl"
      >
        <div className="mb-6 flex items-center justify-between border-b pb-4">
          <h2 id={idFor("heading")} className="text-xl font-semibold text-gray-900">
            Edit Product
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {editor.error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            {editor.error}
          </div>
        )}

        <form onSubmit={editor.submit} className="space-y-4">
          <TextFields values={editor.values} onChange={editor.changeField} idFor={idFor} />
          <QuantityFields values={editor.values} onChange={editor.changeField} idFor={idFor} />
          <NegotiableField checked={editor.values.negotiable} onChange={editor.changeField} idFor={idFor} />
          <UnitField value={editor.values.unit} onChange={editor.changeField} idFor={idFor} />
          <PublishedSwitch isPublished={editor.isPublished} onToggle={editor.togglePublished} idFor={idFor} />
          <ImagePicker
            images={editor.images}
            error={editor.uploadError}
            disabled={editor.isUploading}
            onChoose={editor.chooseImages}
            onRemove={editor.removeImage}
          />
          <EditorActions busy={busy} onCancel={onClose} />
        </form>
      </div>
    </div>
  );
};

export default EditProductModal;
