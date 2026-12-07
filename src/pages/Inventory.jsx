import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { useInventory, INVENTORY_PAGE_SIZE } from "@/hooks/useInventory";
import { useAuth } from "@/context/useAuth";
import { useToast } from "@/context/useToast";
import DashboardNavbar from "@/components/dashboard/DashboardNavbar";
import EditProductModal from "@/components/dashboard/EditProductModal";
import InventorySkeleton from "@/components/inventory/InventorySkeleton";
import InventoryTabs from "@/components/inventory/InventoryTabs";
import InventorySearch from "@/components/inventory/InventorySearch";
import InventoryTable from "@/components/inventory/InventoryTable";
import InventoryPagination from "@/components/inventory/InventoryPagination";
import InventorySummary from "@/components/inventory/InventorySummary";
import { listingsService } from "@/lib";
import { extractListing, toEditableProduct, toListingUpdate } from "@/lib/inventoryProducts";
import { logger } from "@/lib/logger";

const ADD_PRODUCT_PATH = "/farmer/inventory/add-product";

const toNavbarUser = (user) => ({
  name: user?.name || user?.fullName || "Farmer",
  avatarUrl: user?.profilePhotoUrl || user?.avatarUrl || null,
});

const PageHeader = () => (
  <div className="mb-6 flex flex-col gap-2">
    <h1 className="text-3xl font-bold text-foreground">Product Inventory</h1>
    <p className="text-sm text-muted">Real-time tracking of your harvest and stock levels.</p>
  </div>
);

const AddProductButton = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex items-center gap-2 rounded-full bg-green-600 px-6 py-2 text-sm font-medium text-white transition hover:bg-green-700"
  >
    <Plus className="h-4 w-4" />
    Add Product
  </button>
);

const Inventory = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();
  const inventory = useInventory();

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [editingProductId, setEditingProductId] = useState("");
  const [publishingProductId, setPublishingProductId] = useState("");
  const navbarUser = toNavbarUser(user);

  if (inventory.loading) {
    return (
      <div className="min-h-screen bg-surface">
        <DashboardNavbar user={navbarUser} showSearch={false} />
        <InventorySkeleton />
      </div>
    );
  }

  const closeEditModal = () => setSelectedProduct(null);

  const handleEdit = async (product) => {
    if (!product?.id) return;

    setEditingProductId(product.id);
    try {
      const response = await listingsService.getListingById(product.id);
      setSelectedProduct(toEditableProduct(extractListing(response), product));
    } catch (error) {
      logger.error("Failed to fetch latest listing details:", error);
      // Fall back to the table row so the farmer can still edit.
      setSelectedProduct(toEditableProduct(null, product));
    } finally {
      setEditingProductId("");
    }
  };

  const handleDelete = async (productId) => {
    setIsSaving(true);
    try {
      await inventory.deleteProduct(productId);
      closeEditModal();
    } catch (error) {
      logger.error("Error deleting product:", error);
      toast.error("Failed to delete product. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveProduct = async (formValues) => {
    setIsSaving(true);
    try {
      await inventory.updateProduct(selectedProduct.id, toListingUpdate(formValues));
      closeEditModal();
    } catch (error) {
      logger.error("Error updating product:", error);
      throw error;
    } finally {
      setIsSaving(false);
    }
  };

  const handleUploadImages = async (files) => {
    try {
      await inventory.uploadProductImages(selectedProduct.id, files);
    } catch (error) {
      logger.error("Error uploading images:", error);
      throw error;
    }
  };

  const handlePublishDraft = async (productId) => {
    setPublishingProductId(productId);
    try {
      await inventory.publishProduct(productId);
    } catch (error) {
      logger.error("Failed to publish draft:", error);
      toast.error(error?.message || "Failed to publish draft. Please try again.");
    } finally {
      setPublishingProductId("");
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <DashboardNavbar user={navbarUser} showSearch={false} />

      <main className="container py-6 lg:py-8">
        <PageHeader />

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <InventoryTabs
            tabs={inventory.tabs}
            activeTab={inventory.tabFilter}
            onSelect={inventory.selectTab}
          />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <InventorySearch value={inventory.searchQuery} onChange={inventory.searchProducts} />
            <AddProductButton onClick={() => navigate(ADD_PRODUCT_PATH)} />
          </div>
        </div>

        <InventoryTable
          products={inventory.paginatedProducts}
          emptyMessage={
            inventory.searchQuery.trim()
              ? `No products match "${inventory.searchQuery.trim()}"`
              : "No products found"
          }
          editingProductId={editingProductId}
          publishingProductId={publishingProductId}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onPublish={handlePublishDraft}
        />

        <InventoryPagination
          currentPage={inventory.currentPage}
          totalPages={inventory.totalPages}
          pageSize={INVENTORY_PAGE_SIZE}
          shownCount={inventory.paginatedProducts.length}
          totalCount={inventory.filteredProducts.length}
          onPageChange={inventory.setCurrentPage}
        />

        <InventorySummary stats={inventory.stats} />

        {selectedProduct && (
          <EditProductModal
            key={selectedProduct.id}
            onClose={closeEditModal}
            product={selectedProduct}
            onSave={handleSaveProduct}
            onUploadImages={handleUploadImages}
            isSaving={isSaving}
          />
        )}
      </main>
    </div>
  );
};

export default Inventory;
