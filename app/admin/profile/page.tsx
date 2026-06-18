import { AdminAuthProvider } from "@/admin/contexts/admin-auth-context"
import AdminLayout from "@/admin/components/admin-layout"
import AdminProfile from "@/admin/pages/profile"

export default function AdminProfilePage() {
  return (
    <AdminAuthProvider>
      <AdminLayout>
        <AdminProfile />
      </AdminLayout>
    </AdminAuthProvider>
  )
}
