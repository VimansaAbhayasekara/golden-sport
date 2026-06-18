"use client"

import type React from "react"

import { useEffect } from "react"
import { useAdminAuth } from "@/admin/contexts/admin-auth-context"
import { useRouter, usePathname } from "next/navigation"
import { Loader2, LayoutDashboard, Package, User, LogOut, Home } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface AdminLayoutProps {
  children: React.ReactNode
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const { user, loading } = useAdminAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (!loading && !user && pathname !== "/admin/login") {
      router.push("/admin/login")
    }
  }, [loading, user, router, pathname])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!user && pathname !== "/admin/login") {
    return null
  }

  if (pathname === "/admin/login") {
    return <>{children}</>
  }

  const navItems = [
    { name: "Dashboard", href: "/admin/dashboard", icon: <LayoutDashboard className="h-5 w-5" /> },
    { name: "Products", href: "/admin/products", icon: <Package className="h-5 w-5" /> },
    { name: "Profile", href: "/admin/profile", icon: <User className="h-5 w-5" /> },
  ]

  return (
    <div className="min-h-screen bg-muted/30 flex">
      {/* Sidebar */}
      <div className="w-64 bg-card border-r border-border hidden md:block">
        <div className="p-6">
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-xl font-bold text-primary">GOLDEN</span>
            <span className="text-xl font-bold text-blue-600">ADMIN</span>
          </Link>
        </div>

        <nav className="mt-6 px-3 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                pathname === item.href
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {item.icon}
              <span className="ml-3">{item.name}</span>
            </Link>
          ))}
        </nav>

        <div className="absolute bottom-0 w-64 p-4 border-t border-border">
          <AdminUserProfile />
        </div>
      </div>

      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-background z-10 border-b border-border p-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-xl font-bold text-primary">GOLDEN</span>
            <span className="text-xl font-bold text-blue-600">ADMIN</span>
          </Link>

          <div className="flex items-center space-x-2">
            <ThemeToggle />
            <AdminUserProfile mobile />
          </div>
        </div>

        <nav className="mt-4 flex overflow-x-auto pb-2 space-x-2">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center px-3 py-2 rounded-md text-sm font-medium whitespace-nowrap transition-colors ${
                pathname === item.href
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {item.icon}
              <span className="ml-2">{item.name}</span>
            </Link>
          ))}
        </nav>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        <main className="flex-1 p-6 md:p-8 md:pt-6 md:pb-8 md:mt-0 mt-32">{children}</main>
      </div>
    </div>
  )
}

function AdminUserProfile({ mobile = false }: { mobile?: boolean }) {
  const { user, signOut } = useAdminAuth()

  if (!user) return null

  if (mobile) {
    return (
      <Button variant="ghost" size="icon" onClick={signOut}>
        <LogOut className="h-5 w-5" />
      </Button>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-3">
        <Avatar className="h-10 w-10">
          <AvatarImage src={`/avatars/${user.avatar}`} alt={user.username} />
          <AvatarFallback>{user.username.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{user.username}</p>
          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <Link href="/">
          <Button variant="outline" size="sm">
            <Home className="h-4 w-4 mr-2" />
            Main Site
          </Button>
        </Link>
        <div className="flex items-center space-x-2">
          <ThemeToggle />
          <Button variant="ghost" size="icon" onClick={signOut}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
