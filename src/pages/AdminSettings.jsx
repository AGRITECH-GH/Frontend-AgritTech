import AdminLayout from "@/components/admin/AdminLayout";
import SettingsHeader from "@/components/admin/settings/SettingsHeader";
import CategoriesTable from "@/components/admin/settings/CategoriesTable";
import CreateCategoryDialog from "@/components/admin/settings/CreateCategoryDialog";
import EditCategoryDialog from "@/components/admin/settings/EditCategoryDialog";
import { useAdminCategories } from "@/hooks/useAdminCategories";
import { useCategoryEditor } from "@/hooks/useCategoryEditor";

const AdminSettings = () => {
  const list = useAdminCategories();
  const editor = useCategoryEditor({ refresh: list.refresh });

  return (
    <AdminLayout>
      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <SettingsHeader />

        <section className="rounded-2xl border border-border/60 bg-white p-5 shadow-sm ring-1 ring-black/5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                Categories
              </h2>
              <p className="mt-1 text-sm text-muted">
                Create and maintain product categories used across the
                marketplace.
              </p>
            </div>
            <button
              type="button"
              onClick={editor.openCreate}
              className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              Create Category
            </button>
          </div>

          {editor.success && (
            <div className="mb-3 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
              {editor.success}
            </div>
          )}

          {list.error && (
            <div className="mb-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {list.error}
            </div>
          )}

          <CategoriesTable categories={list.categories} loading={list.loading} onEdit={editor.startEdit} />
        </section>

        {editor.isCreateOpen && (
          <CreateCategoryDialog state={editor.create} onSubmit={editor.submitCreate} onClose={editor.closeCreate} />
        )}

        {editor.editingCategoryId && (
          <EditCategoryDialog state={editor.edit} onSubmit={editor.submitEdit} onClose={editor.cancelEdit} />
        )}
      </main>
    </AdminLayout>
  );
};

export default AdminSettings;
