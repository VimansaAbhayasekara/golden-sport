"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { supabase } from "@/lib/supabase/client"
import { Package, Users, DollarSign, ShoppingCart } from "lucide-react"
import { AdminAuthProvider } from "@/admin/contexts/admin-auth-context"
import AdminLayout from "@/admin/components/admin-layout"

interface DashboardStats {
  totalProducts: number
  totalCategories: number
  totalRevenue: number
  totalOrders: number
}

function DashboardComponent() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    totalCategories: 0,
    totalRevenue: 0,
    totalOrders: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchStats() {
      try {
        // Get total products
        const { count: productsCount } = await supabase.from("products").select("*", { count: "exact", head: true })

        // Get total categories
        const { count: categoriesCount } = await supabase.from("categories").select("*", { count: "exact", head: true })

        // In a real app, you would fetch orders and calculate revenue
        // For this demo, we'll use placeholder data

        setStats({
          totalProducts: productsCount || 0,
          totalCategories: categoriesCount || 0,
          totalRevenue: 15750.99, // Placeholder
          totalOrders: 124, // Placeholder
        })
      } catch (error) {
        console.error("Error fetching dashboard stats:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Products</p>
                <h3 className="text-2xl font-bold mt-1">{loading ? "..." : stats.totalProducts}</h3>
              </div>
              <div className="p-3 bg-primary/10 rounded-full">
                <Package className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Categories</p>
                <h3 className="text-2xl font-bold mt-1">{loading ? "..." : stats.totalCategories}</h3>
              </div>
              <div className="p-3 bg-blue-500/10 rounded-full">
                <Users className="h-6 w-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
                <h3 className="text-2xl font-bold mt-1">{loading ? "..." : `$${stats.totalRevenue.toFixed(2)}`}</h3>
              </div>
              <div className="p-3 bg-green-500/10 rounded-full">
                <DollarSign className="h-6 w-6 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Orders</p>
                <h3 className="text-2xl font-bold mt-1">{loading ? "..." : stats.totalOrders}</h3>
              </div>
              <div className="p-3 bg-purple-500/10 rounded-full">
                <ShoppingCart className="h-6 w-6 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Products</CardTitle>
            <CardDescription>Latest products added to your store</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-12 bg-muted animate-pulse rounded-md" />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {/* In a real app, you would map through actual products */}
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-muted rounded-md flex-shrink-0"></div>
                    <div>
                      <p className="font-medium">Product {i + 1}</p>
                      <p className="text-sm text-muted-foreground">${(19.99 + i * 10).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>Latest customer orders</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-12 bg-muted animate-pulse rounded-md" />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {/* In a real app, you would map through actual orders */}
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                        <Users className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">Order #{1000 + i}</p>
                        <p className="text-sm text-muted-foreground">Customer {i + 1}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">${(99.99 + i * 25).toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(Date.now() - i * 86400000).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function AdminDashboardPage() {
  return (
    <AdminAuthProvider>
      <AdminLayout>
        <DashboardComponent />
      </AdminLayout>
    </AdminAuthProvider>
  )
}
