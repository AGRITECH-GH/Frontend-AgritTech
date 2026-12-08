import AdminSidebar from "@/components/admin/AdminSidebar";

/**
 * AdminLayout – pins the sidebar and lets only the main content scroll.
 *
 * The sidebar shows the signed-in admin itself.
 *
 * @param {{ children: React.ReactNode }} props
 */
const AdminLayout = ({ children }) => (
  <div className="flex h-screen overflow-hidden bg-surface">
    <AdminSidebar />
    <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
      {children}
    </div>
  </div>
);

export default AdminLayout;
