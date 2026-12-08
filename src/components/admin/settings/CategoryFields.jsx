const INPUT_CLASS =
  "w-full rounded-xl border border-border px-3 py-2 text-sm text-foreground focus:outline-none";

/** Name, description, icon URL and parent: the fields both dialogs share. */
export default function CategoryFields({ form, onChange, parentPlaceholder }) {
  const field = (name, type, placeholder) => (
    <input
      type={type}
      value={form[name]}
      onChange={(e) => onChange(name, e.target.value)}
      placeholder={placeholder}
      className={INPUT_CLASS}
    />
  );

  return (
    <>
      {field("name", "text", "Name")}
      {field("description", "text", "Description")}
      {field("iconUrl", "url", "Icon URL")}
      {field("parentId", "text", parentPlaceholder)}
    </>
  );
}
