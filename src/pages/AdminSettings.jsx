import AdminLayout from "@/components/admin/AdminLayout";
import SettingsHeader from "@/components/admin/settings/SettingsHeader";
import CategoriesTable from "@/components/admin/settings/CategoriesTable";
import CreateCategoryDialog from "@/components/admin/settings/CreateCategoryDialog";
import EditCategoryDialog from "@/components/admin/settings/EditCategoryDialog";
import { useAdminCategories } from "@/hooks/useAdminCategories";
import { useCategoryEditor } from "@/hooks/useCategoryEditor";

const NOTICE_CLASS = {
  success: "border-green-200 bg-green-50 text-green-700",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
};

const AdminSettings = () => {
  const list = useAdminCategories();
  const editor = useCategoryEditor({ categories: list.categories, refresh: list.refresh });

  return (
    <AdminLayout>
      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <SettingsHeader />

        <section className="rounded-2xl border border-border/60 bg-white p-5 shadow-sm ring-1 ring-black/5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1 basis-60">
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

          <div role="status">
            {editor.notice && (
              <p className={`mb-3 rounded-xl border p-3 text-sm ${NOTICE_CLASS[editor.notice.tone]}`}>
                {editor.notice.message}
              </p>
            )}
          </div>

          {list.error && (
            <p role="alert" className="mb-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {list.error}
            </p>
          )}

          <CategoriesTable categories={list.categories} loading={list.loading} onEdit={editor.startEdit} />
        </section>

        {editor.isCreateOpen && (
          <CreateCategoryDialog
            state={editor.create}
            categories={list.categories}
            onSubmit={editor.submitCreate}
            onClose={editor.closeCreate}
          />
        )}

        {editor.editing && (
          <EditCategoryDialog
            state={editor.edit}
            editing={editor.editing}
            confirmingHide={editor.confirmingHide}
            onConfirmHide={editor.confirmHide}
            onKeepShowing={editor.keepShowing}
            onSubmit={editor.submitEdit}
            onClose={editor.cancelEdit}
          />
        )}
      </main>
    </AdminLayout>
  );
};

export default AdminSettings;
