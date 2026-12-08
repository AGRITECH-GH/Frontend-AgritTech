import { useCallback, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import AdminLayout from "@/components/admin/AdminLayout";
import AdminUsersSkeleton from "@/components/admin/AdminUsersSkeleton";
import UsersPageHeader from "@/components/admin/users/UsersPageHeader";
import UserFilters from "@/components/admin/users/UserFilters";
import UserNotices from "@/components/admin/users/UserNotices";
import UsersTable from "@/components/admin/users/UsersTable";
import UsersPagination from "@/components/admin/users/UsersPagination";
import EditUserModal from "@/components/admin/users/EditUserModal";
import { useAdminUsers } from "@/hooks/useAdminUsers";
import { useAdminUserActions } from "@/hooks/useAdminUserActions";

const AdminUsers = () => {
  const [searchParams] = useSearchParams();
  const { user: currentUser } = useAuth();
  const list = useAdminUsers({
    initialSearch: searchParams.get("q") || searchParams.get("sellerId") || "",
  });
  const actions = useAdminUserActions(list);
  const [editingUser, setEditingUser] = useState(null);
  const closeEditModal = useCallback(() => setEditingUser(null), []);

  // Only the first load replaces the page; later loads dim the table instead,
  // so the filters keep their focus and values.
  if (!list.hasLoaded) {
    return (
      <AdminLayout>
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <UsersPageHeader />
          <AdminUsersSkeleton />
        </main>
      </AdminLayout>
    );
  }

  const openEditModal = (user) => {
    actions.clearMessages();
    setEditingUser(user);
  };

  return (
    <AdminLayout>
      <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <UsersPageHeader />

        <UserFilters
          filters={list.filters}
          onFilterChange={list.setFilter}
          limit={list.limit}
          onPageSizeChange={list.changePageSize}
          onClear={list.clearFilters}
        />

        <UserNotices loadError={list.error} error={actions.error} success={actions.success} />

        <UsersTable
          users={list.users}
          currentUserId={currentUser?.id}
          loading={list.loading}
          updatingUserId={actions.updatingUserId}
          deletingUserId={actions.deletingUserId}
          onEdit={openEditModal}
          onToggleActive={actions.toggleActive}
          onDelete={actions.deleteUser}
        />

        <UsersPagination
          pagination={list.pagination}
          disabled={list.loading}
          onPrevious={list.previousPage}
          onNext={list.nextPage}
        />

        {editingUser && (
          <EditUserModal
            key={editingUser.id}
            user={editingUser}
            isSelf={editingUser.id === currentUser?.id}
            isSaving={actions.updatingUserId === editingUser.id}
            onSave={(form) => actions.saveUser(editingUser, form)}
            onClose={closeEditModal}
          />
        )}
      </main>
    </AdminLayout>
  );
};

export default AdminUsers;
