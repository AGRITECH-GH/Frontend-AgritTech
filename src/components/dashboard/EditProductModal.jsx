import { useId } from "react";
import EditorActions from "@/components/dashboard/editProduct/EditorActions";
import ImagePicker from "@/components/dashboard/editProduct/ImagePicker";
import NegotiableField from "@/components/dashboard/editProduct/NegotiableField";
import PublishedSwitch from "@/components/dashboard/editProduct/PublishedSwitch";
import QuantityFields from "@/components/dashboard/editProduct/QuantityFields";
import TextFields from "@/components/dashboard/editProduct/TextFields";
import UnitField from "@/components/dashboard/editProduct/UnitField";
import ModalDialog from "@/components/ui/ModalDialog";
import { useProductEditor } from "@/hooks/useProductEditor";
import { pluralUnitLabel, unitLabel } from "@/lib/productEditor";

/**
 * Editing a product's details and adding photos. It closes itself once
 * everything is saved. Mount only while editing, with key={product.id}.
 */
const EditProductModal = ({ onClose, product, onSave, onUploadImages }) => {
  const fieldId = useId();
  const idFor = (name) => `${fieldId}-${name}`;
  const editor = useProductEditor({
    product,
    onSave,
    onUploadImages,
    onClose,
    onInvalid: (name) => document.getElementById(idFor(name))?.focus(),
  });

  return (
    <ModalDialog
      id={idFor("editor")}
      title="Edit product"
      description="Changes show on the marketplace as soon as you save."
      size="lg"
      onDismiss={editor.busy ? undefined : onClose}
    >
      <form onSubmit={editor.submit} noValidate className="mt-5 space-y-4">
        <TextFields values={editor.values} errors={editor.fieldErrors} onChange={editor.changeField} idFor={idFor} />
        <UnitField value={editor.values.unit} onChange={editor.changeField} idFor={idFor} />
        <QuantityFields
          values={editor.values}
          errors={editor.fieldErrors}
          unit={unitLabel(editor.values.unit)}
          units={pluralUnitLabel(editor.values.unit)}
          onChange={editor.changeField}
          idFor={idFor}
        />
        <NegotiableField checked={editor.values.negotiable} onChange={editor.changeField} idFor={idFor} />
        <PublishedSwitch isPublished={editor.isPublished} onToggle={editor.togglePublished} idFor={idFor} />
        <ImagePicker
          existing={editor.existingPhotos}
          images={editor.images}
          error={editor.photoError}
          disabled={editor.busy}
          onChoose={editor.chooseImages}
          onRemove={editor.removeImage}
          idFor={idFor}
        />
        <EditorActions
          stage={editor.stage}
          detailsSaved={editor.detailsSaved}
          error={editor.error}
          onCancel={onClose}
        />
      </form>
    </ModalDialog>
  );
};

export default EditProductModal;
