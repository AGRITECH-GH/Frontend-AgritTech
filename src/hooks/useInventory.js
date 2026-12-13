import { useState, useMemo, useEffect } from "react";
import { listingsService } from "@/lib";
import { useAuth } from "@/context/useAuth";
import { validateImageFiles } from "@/lib/utils";
import { getIdentifier, isOwnedByUser } from "@/lib/entities";
import {
  toInventoryProduct,
  applyProductUpdate,
} from "@/lib/inventoryProducts";
import { logger } from "@/lib/logger";

export const INVENTORY_PAGE_SIZE = 10;
const LISTINGS_FETCH_LIMIT = 100;
const MAX_IMAGES_PER_UPLOAD = 5;

const ON_SALE_STATUSES = ["active", "low"];

const ALL_TAB = "all";
const TAB_DEFINITIONS = [
  { id: ALL_TAB, label: "All Products" },
  { id: "active", label: "Active" },
  { id: "low", label: "Low Stock" },
  { id: "outofstock", label: "Out of Stock" },
  { id: "review", label: "In Review" },
  { id: "draft", label: "Drafts" },
];

const matchesTab = (product, tabId) => tabId === ALL_TAB || product.status === tabId;

const SEARCHABLE_FIELDS = ["name", "sku", "category"];

const matchesSearch = (product, query) => {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return SEARCHABLE_FIELDS.some((field) =>
    String(product[field] ?? "").toLowerCase().includes(needle),
  );
};

const countByStatus = (products, status) =>
  products.filter((p) => p.status === status).length;

/**
 * useInventory – the farmer's own listings as inventory rows, with tab
 * filtering, search by name, SKU or category, pagination, summary stats and write operations. Write
 * operations reject on failure.
 */
export const useInventory = () => {
  const { user } = useAuth();
  const currentUserId = getIdentifier(user);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tabFilter, setTabFilter] = useState(ALL_TAB);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    if (!user) return;

    const fetchListings = async () => {
      setLoading(true);
      try {
        const res = await listingsService.getListings({
          limit: LISTINGS_FETCH_LIMIT,
          ownerId: currentUserId,
          mine: true,
        });
        setProducts(
          (res.listings || [])
            .filter((listing) => isOwnedByUser(listing, currentUserId))
            .map(toInventoryProduct),
        );
      } catch (err) {
        logger.error("Failed to fetch listings:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, [user, currentUserId]);

  const filteredProducts = useMemo(
    () => products.filter((p) => matchesTab(p, tabFilter) && matchesSearch(p, searchQuery)),
    [products, tabFilter, searchQuery],
  );

  const totalPages = Math.ceil(filteredProducts.length / INVENTORY_PAGE_SIZE);
  const startIdx = (currentPage - 1) * INVENTORY_PAGE_SIZE;
  const paginatedProducts = filteredProducts.slice(startIdx, startIdx + INVENTORY_PAGE_SIZE);

  const stats = useMemo(() => {
    const totalValue = products.reduce((sum, p) => sum + p.price * p.stockLevel, 0);
    return {
      totalValue: totalValue.toFixed(2),
      lowStockCount: countByStatus(products, "low"),
      outOfStockCount: countByStatus(products, "outofstock"),
      draftCount: countByStatus(products, "draft"),
      totalItems: products.length,
    };
  }, [products]);

  const tabs = TAB_DEFINITIONS.map((tab) => ({
    ...tab,
    count: products.filter((p) => matchesTab(p, tab.id)).length,
  }));

  const selectTab = (tabId) => {
    setTabFilter(tabId);
    setCurrentPage(1);
  };

  const searchProducts = (query) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  const updateProduct = async (productId, updateData) => {
    const response = await listingsService.updateListing(productId, updateData);
    // The server decides the status: a changed listing may need another review
    const status = response?.listing?.status ?? updateData.status;
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? applyProductUpdate(p, { ...updateData, status }) : p)),
    );
  };

  const deleteProduct = async (productId) => {
    await listingsService.deleteListing(productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  const uploadProductImages = async (productId, files) => {
    if (!files || files.length === 0) {
      throw new Error("No files selected.");
    }

    const { isValid, error: validationError } = validateImageFiles(files, {
      maxFiles: MAX_IMAGES_PER_UPLOAD,
    });
    if (!isValid) {
      throw new Error(validationError);
    }

    const response = await listingsService.uploadListingImages(productId, files);
    // New photos take a listing off sale until an admin has seen them
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId && ON_SALE_STATUSES.includes(p.status) ? { ...p, status: "review" } : p,
      ),
    );
    return response.images;
  };

  const publishProduct = async (productId) => {
    const response = await listingsService.publishDraft(productId);
    const status = response?.listing?.status ?? "IN_REVIEW";
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? applyProductUpdate(p, { status }) : p)),
    );
  };

  return {
    products,
    filteredProducts,
    paginatedProducts,
    tabs,
    tabFilter,
    selectTab,
    searchQuery,
    searchProducts,
    currentPage,
    setCurrentPage,
    totalPages,
    stats,
    loading,
    error,
    updateProduct,
    deleteProduct,
    uploadProductImages,
    publishProduct,
  };
};
