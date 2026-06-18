"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { supabase } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface AdminUser {
  id: string
  email: string
  username: string
  avatar: string
}

interface AdminAuthContextType {
  user: AdminUser | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<boolean>
  signOut: () => void
  updateProfile: (data: { username: string; avatar: string }) => Promise<void>
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined)

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const token = localStorage.getItem("admin_token")
      if (!token) {
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from("admin_users")
        .select("id, email, username, avatar")
        .eq("id", token)
        .eq("is_active", true)
        .single()

      if (error || !data) {
        localStorage.removeItem("admin_token")
        setLoading(false)
        return
      }

      setUser(data)
    } catch (error) {
      console.error("Auth check error:", error)
      localStorage.removeItem("admin_token")
    } finally {
      setLoading(false)
    }
  }

  const signIn = async (email: string, password: string): Promise<boolean> => {
    try {
      // In a real app, you'd hash the password and compare
      // For demo purposes, we'll do a simple check
      const { data, error } = await supabase
        .from("admin_users")
        .select("id, email, username, avatar")
        .eq("email", email)
        .eq("is_active", true)
        .single()

      if (error || !data) {
        return false
      }

      // Simple password check (in production, use proper hashing)
      if (email === "goldenadmin@example.com" && password === "goldenadmin") {
        localStorage.setItem("admin_token", data.id)
        setUser(data)
        return true
      }

      return false
    } catch (error) {
      console.error("Sign in error:", error)
      return false
    }
  }

  const signOut = () => {
    localStorage.removeItem("admin_token")
    setUser(null)
    router.push("/")
  }

  const updateProfile = async (data: { username: string; avatar: string }) => {
    if (!user) return

    try {
      const { error } = await supabase
        .from("admin_users")
        .update({ username: data.username, avatar: data.avatar, updated_at: new Date().toISOString() })
        .eq("id", user.id)

      if (error) throw error

      setUser({ ...user, username: data.username, avatar: data.avatar })
    } catch (error) {
      console.error("Profile update error:", error)
      throw error
    }
  }

  return (
    <AdminAuthContext.Provider value={{ user, loading, signIn, signOut, updateProfile }}>
      {children}
    </AdminAuthContext.Provider>
  )
}

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext)
  if (context === undefined) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider")
  }
  return context
}
