"use client"
import { AdminAuthProvider } from "@/admin/contexts/admin-auth-context"
import AdminLogin from "@/admin/pages/login"

export default function AdminLoginPage() {
  return (
    <AdminAuthProvider>
      <AdminLogin />
    </AdminAuthProvider>
  )
}
