import { describeCategoryOption, flattenCategories, getCategoryId } from "@/lib/categories";
import { PRODUCT_UNITS } from "@/lib/inventoryProducts";
import FormField from "./FormField";
import { inputClassName, errorProps } from "./fieldStyles";

const ProductDetailsFields = ({ form, errors, categories, loadingCategories, onChange }) => (
  <>
    <div className="mb-6">
      <FormField id="product-name" label="Product Name" error={errors.productName}>
        <input
          id="product-name"
          type="text"
          name="productName"
          value={form.productName}
          onChange={onChange}
          placeholder="e.g. Organic Red Tomatoes"
          className={inputClassName(errors.productName)}
          {...errorProps("product-name", errors.productName)}
        />
      </FormField>
    </div>

    <div className="mb-6">
      <FormField id="product-description" label="Description (optional)">
        <textarea
          id="product-description"
          name="description"
          value={form.description}
          onChange={onChange}
          rows={3}
          placeholder="e.g. Variety, grade, how it was grown or stored"
          className={inputClassName(false)}
        />
      </FormField>
    </div>

    <div className="mb-6 grid gap-6 md:grid-cols-2">
      <FormField id="product-category" label="Category" error={errors.category}>
        <select
          id="product-category"
          name="category"
          value={form.category}
          onChange={onChange}
          disabled={loadingCategories}
          className={inputClassName(errors.category)}
          {...errorProps("product-category", errors.category)}
        >
          <option value="">{loadingCategories ? "Loading..." : "Select a category"}</option>
          {flattenCategories(categories).map((entry) => (
            <option key={getCategoryId(entry.category)} value={getCategoryId(entry.category)}>
              {describeCategoryOption(entry)}
            </option>
          ))}
        </select>
      </FormField>

      <FormField id="product-price" label="Price per Unit (GHC)" error={errors.pricePerUnit}>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted">GHC</span>
          <input
            id="product-price"
            type="number"
            name="pricePerUnit"
            value={form.pricePerUnit}
            onChange={onChange}
            placeholder="0.00"
            step="0.01"
            min="0"
            className={inputClassName(errors.pricePerUnit, "pl-12")}
            {...errorProps("product-price", errors.pricePerUnit)}
          />
        </div>
      </FormField>
    </div>

    <div className="mb-6 grid gap-6 md:grid-cols-3">
      <FormField id="product-quantity" label="Quantity" error={errors.quantity}>
        <input
          id="product-quantity"
          type="number"
          name="quantity"
          value={form.quantity}
          onChange={onChange}
          placeholder="0.00"
          step="0.1"
          min="0"
          className={inputClassName(errors.quantity)}
          {...errorProps("product-quantity", errors.quantity)}
        />
      </FormField>

      <FormField id="product-unit" label="Unit" error={errors.unit}>
        <select
          id="product-unit"
          name="unit"
          value={form.unit}
          onChange={onChange}
          className={inputClassName(errors.unit)}
          {...errorProps("product-unit", errors.unit)}
        >
          {PRODUCT_UNITS.map((unit) => (
            <option key={unit} value={unit}>
              {unit}
            </option>
          ))}
        </select>
      </FormField>

      <FormField id="product-storage" label="Storage Location" error={errors.storageLocation}>
        <input
          id="product-storage"
          type="text"
          name="storageLocation"
          value={form.storageLocation}
          onChange={onChange}
          placeholder="e.g. North Warehouse, Bin 4"
          className={inputClassName(errors.storageLocation)}
          {...errorProps("product-storage", errors.storageLocation)}
        />
      </FormField>
    </div>

    <div className="mb-6 grid gap-6 md:grid-cols-3">
      <FormField id="product-moq" label="Minimum Order Quantity">
        <input
          id="product-moq"
          type="number"
          name="minimumOrderQty"
          value={form.minimumOrderQty}
          onChange={onChange}
          placeholder="Optional"
          step="0.1"
          min="0"
          className={inputClassName(false)}
        />
      </FormField>

      <FormField id="product-harvest-date" label="Harvest Date">
        <input
          id="product-harvest-date"
          type="date"
          name="harvestDate"
          value={form.harvestDate}
          onChange={onChange}
          className={inputClassName(false)}
        />
      </FormField>

      <div>
        <p className="mb-2 block text-sm font-medium text-foreground">Price Negotiable</p>
        <label className="mt-1 inline-flex items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            name="negotiable"
            checked={Boolean(form.negotiable)}
            onChange={onChange}
            className="h-4 w-4 rounded border-border"
          />
          Allow negotiation requests
        </label>
      </div>
    </div>
  </>
);

export default ProductDetailsFields;
