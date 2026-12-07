import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { useInventory } from "@/hooks/useInventory";
import { useCategories } from "@/hooks/useCategories";
import { useImageSelection } from "@/hooks/useImageSelection";
import CsvBulkUpload from "@/components/add-product/CsvBulkUpload";
import ProductDetailsFields from "@/components/add-product/ProductDetailsFields";
import PhotoUpload from "@/components/add-product/PhotoUpload";
import FormActions from "@/components/add-product/FormActions";
import AddProductSummary from "@/components/add-product/AddProductSummary";
import { Alert } from "@/components/ui/Alert";
import { listingsService } from "@/lib";
import {
  EMPTY_PRODUCT_FORM,
  validateProductForm,
  toNewListingPayload,
  describeCreateListingError,
} from "@/lib/newListing";
import { logger } from "@/lib/logger";

const INVENTORY_PATH = "/farmer/inventory";
const RETURN_TO_INVENTORY_DELAY_MS = 500;

const PageHeader = () => (
  <>
    <Link
      to={INVENTORY_PATH}
      className="mb-6 flex items-center gap-1 text-sm font-medium text-primary transition hover:text-primary/80"
    >
      <ChevronLeft className="h-4 w-4" />
      Back to Inventory
    </Link>
    <div className="mb-6">
      <h1 className="text-3xl font-bold text-foreground">Add New Farm Product</h1>
      <p className="mt-1 text-sm text-muted">
        Register a new harvest or product batch to your digital inventory.
      </p>
    </div>
  </>
);

const AddProduct = () => {
  const navigate = useNavigate();
  const { stats } = useInventory();
  const { categories, loading: loadingCategories } = useCategories();
  const photos = useImageSelection();

  const [form, setForm] = useState(EMPTY_PRODUCT_FORM);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isUploadingImages, setIsUploadingImages] = useState(false);

  const handleInputChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const uploadPhotos = async (listingId) => {
    setIsUploadingImages(true);
    try {
      await listingsService.uploadListingImages(listingId, photos.images);
    } catch (err) {
      logger.error("Image upload failed:", err);
    } finally {
      setIsUploadingImages(false);
    }
  };

  const submitListing = async ({ isDraft }) => {
    const validationErrors = validateProductForm(form, { isDraft });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const setBusy = isDraft ? setIsSavingDraft : setIsSubmitting;
    setBusy(true);
    try {
      const payload = toNewListingPayload(form);
      const res = isDraft
        ? await listingsService.createDraft(payload)
        : await listingsService.createListing(payload);

      const listingId = res.listing?.id;
      if (!isDraft && photos.images.length > 0 && listingId) {
        await uploadPhotos(listingId);
      }

      setTimeout(() => navigate(INVENTORY_PATH), RETURN_TO_INVENTORY_DELAY_MS);
    } catch (err) {
      setErrors({ form: describeCreateListingError(err) });
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submitListing({ isDraft: false });
  };

  return (
    <div className="min-h-screen bg-surface">
      <main className="container py-6 lg:py-8">
        <PageHeader />

        <div className="mb-6 rounded-lg bg-white p-6 shadow-sm lg:p-8">
          <CsvBulkUpload />

          <form onSubmit={handleSubmit}>
            <ProductDetailsFields
              form={form}
              errors={errors}
              categories={categories}
              loadingCategories={loadingCategories}
              onChange={handleInputChange}
            />
            <PhotoUpload selection={photos} disabled={isSubmitting || isUploadingImages} />
            {errors.form && (
              <div role="alert" className="mb-4">
                <Alert type="error">{errors.form}</Alert>
              </div>
            )}
            <FormActions
              isSubmitting={isSubmitting}
              isSavingDraft={isSavingDraft}
              isUploadingImages={isUploadingImages}
              onSaveDraft={() => submitListing({ isDraft: true })}
              onCancel={() => navigate(INVENTORY_PATH)}
            />
          </form>
        </div>

        <AddProductSummary stats={stats} />
      </main>
    </div>
  );
};

export default AddProduct;
