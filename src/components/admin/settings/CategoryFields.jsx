import CategoryIcon from "@/components/categories/CategoryIcon";
import { ICON_HOST, describeIconUrlProblem, getCategoryId, sortCategoriesByName } from "@/lib/categories";
import { NAME_MAX_LENGTH } from "@/lib/adminCategories";

const INPUT_CLASS =
  "w-full rounded-xl border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-1";

const Field = ({ id, label, hint, children }) => (
  <div>
    <label htmlFor={id} className="mb-1 block text-sm font-medium text-foreground">
      {label}
    </label>
    {children}
    {hint && (
      <p id={`${id}-hint`} className="mt-1 text-xs text-muted">
        {hint}
      </p>
    )}
  </div>
);

/**
 * The fields both dialogs share: name, description and icon, with a
 * preview of the icon. The parent is chosen on create and only shown on
 * edit, because the server can't move a category yet.
 */
export default function CategoryFields({ idPrefix, form, onChange, categories, parentName }) {
  const id = (field) => `${idPrefix}-${field}`;
  const text = (field) => ({
    id: id(field),
    value: form[field],
    onChange: (event) => onChange(field, event.target.value),
    className: INPUT_CLASS,
  });

  return (
    <div className="space-y-3">
      <Field id={id("name")} label="Name">
        <input {...text("name")} type="text" maxLength={NAME_MAX_LENGTH} autoFocus autoComplete="off" />
      </Field>

      <Field id={id("description")} label="Description (optional)">
        <input {...text("description")} type="text" />
      </Field>

      <Field
        id={id("icon")}
        label="Icon URL (optional)"
        hint={`An image uploaded to Cloudinary (https://${ICON_HOST}/…). Icons show beside the name in the marketplace.`}
      >
        <div className="flex items-center gap-2">
          <input
            {...text("iconUrl")}
            id={id("icon")}
            type="url"
            inputMode="url"
            placeholder={`https://${ICON_HOST}/…`}
            aria-describedby={`${id("icon")}-hint`}
          />
          {/* Only preview addresses the site would load, so typing never fetches from elsewhere. */}
          {!describeIconUrlProblem(form.iconUrl) && (
            <CategoryIcon category={{ iconUrl: form.iconUrl }} className="h-8 w-8" />
          )}
        </div>
      </Field>

      {categories ? (
        <Field id={id("parent")} label="Parent category">
          <select {...text("parentId")} id={id("parent")}>
            <option value="">None: a top-level category</option>
            {sortCategoriesByName(categories).map((category) => (
              <option key={getCategoryId(category)} value={getCategoryId(category)}>
                {category.name}
              </option>
            ))}
          </select>
        </Field>
      ) : (
        <div>
          <p className="text-sm font-medium text-foreground">Parent category</p>
          <p className="mt-1 text-sm text-foreground/80">{parentName || "None: a top-level category"}</p>
          <p className="mt-1 text-xs text-muted">Moving a category under another parent isn't possible yet.</p>
        </div>
      )}
    </div>
  );
}
