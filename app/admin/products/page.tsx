"use client"
import { AdminAuthProvider } from "@/admin/contexts/admin-auth-context"
import AdminLayout from "@/admin/components/admin-layout"
import AdminProducts from "@/admin/pages/products"

interface Product {
  id: string
  name: string
  price: number
  sale_price: number | null
  stock_quantity: number
  category: {
    name: string
  } | null
  images: {
    url: string
  }[]
}

export default function AdminProductsPage() {
  return (
    <AdminAuthProvider>
      <AdminLayout>
        <AdminProducts />
      </AdminLayout>
    </AdminAuthProvider>
  )
}

// AdminProducts component can be defined here if needed
// const AdminProducts = () => {
//   const [products, setProducts] = useState<Product[]>([])
//   const [loading, setLoading] = useState(true)
//   const [searchQuery, setSearchQuery] = useState("")
//   const [deletingId, setDeletingId] = useState<string | null>(null)
//   const { toast } = useToast()

//   useEffect(() => {
//     fetchProducts()
//   }, [])

//   async function fetchProducts() {
//     try {
//       setLoading(true)

//       const { data, error } = await supabase
//         .from("products")
//         .select(`
//           id,
//           name,
//           price,
//           sale_price,
//           stock_quantity,
//           category:category_id (name),
//           images:product_images (url)
//         `)
//         .order("name")

//       if (error) throw error

//       setProducts(data || [])
//     } catch (error) {
//       console.error("Error fetching products:", error)
//       toast({
//         title: "Error",
//         description: "Failed to load products. Please try again.",
//         variant: "destructive",
//       })
//     } finally {
//       setLoading(false)
//     }
//   }

//   async function deleteProduct(id: string) {
//     try {
//       setDeletingId(id)

//       // Delete product images first (foreign key constraint)
//       const { error: imagesError } = await supabase.from("product_images").delete().eq("product_id", id)

//       if (imagesError) throw imagesError

//       // Then delete the product
//       const { error } = await supabase.from("products").delete().eq("id", id)

//       if (error) throw error

//       // Update local state
//       setProducts(products.filter((product) => product.id !== id))

//       toast({
//         title: "Product deleted",
//         description: "The product has been deleted successfully.",
//       })
//     } catch (error) {
//       console.error("Error deleting product:", error)
//       toast({
//         title: "Error",
//         description: "Failed to delete product. Please try again.",
//         variant: "destructive",
//       })
//     } finally {
//       setDeletingId(null)
//     }
//   }

//   // Filter products based on search query
//   const filteredProducts = products.filter((product) => product.name.toLowerCase().includes(searchQuery.toLowerCase()))

//   return (
//     <div>
//       <div className="flex justify-between items-center mb-6">
//         <h1 className="text-3xl font-bold">Products</h1>
//         <Link href="/admin/products/new">
//           <Button>
//             <Plus className="h-4 w-4 mr-2" />
//             Add Product
//           </Button>
//         </Link>
//       </div>

//       <Card className="mb-8">
//         <CardContent className="p-6">
//           <div className="relative">
//             <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//             <Input
//               placeholder="Search products..."
//               className="pl-10"
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//             />
//           </div>
//         </CardContent>
//       </Card>

//       <Card>
//         <CardHeader>
//           <CardTitle>All Products</CardTitle>
//         </CardHeader>
//         <CardContent>
//           {loading ? (
//             <div className="flex justify-center items-center py-8">
//               <Loader2 className="h-8 w-8 animate-spin text-primary" />
//             </div>
//           ) : filteredProducts.length === 0 ? (
//             <div className="text-center py-8 text-muted-foreground">
//               {searchQuery ? "No products match your search" : "No products found"}
//             </div>
//           ) : (
//             <div className="overflow-x-auto">
//               <Table>
//                 <TableHeader>
//                   <TableRow>
//                     <TableHead>Image</TableHead>
//                     <TableHead>Name</TableHead>
//                     <TableHead>Category</TableHead>
//                     <TableHead>Price</TableHead>
//                     <TableHead>Stock</TableHead>
//                     <TableHead className="text-right">Actions</TableHead>
//                   </TableRow>
//                 </TableHeader>
//                 <TableBody>
//                   {filteredProducts.map((product) => (
//                     <TableRow key={product.id}>
//                       <TableCell>
//                         <div className="relative h-10 w-10 rounded-md overflow-hidden">
//                           {product.images && product.images[0] ? (
//                             <Image
//                               src={product.images[0].url || "/placeholder.svg"}
//                               alt={product.name}
//                               fill
//                               className="object-cover"
//                             />
//                           ) : (
//                             <div className="h-full w-full bg-muted flex items-center justify-center">
//                               <span className="text-xs text-muted-foreground">No image</span>
//                             </div>
//                           )}
//                         </div>
//                       </TableCell>
//                       <TableCell className="font-medium">{product.name}</TableCell>
//                       <TableCell>{product.category?.name || "Uncategorized"}</TableCell>
//                       <TableCell>
//                         {product.sale_price ? (
//                           <div>
//                             <span className="font-medium">${product.sale_price.toFixed(2)}</span>
//                             <span className="text-sm line-through text-muted-foreground ml-1">
//                               ${product.price.toFixed(2)}
//                             </span>
//                           </div>
//                         ) : (
//                           <span>${product.price.toFixed(2)}</span>
//                         )}
//                       </TableCell>
//                       <TableCell>
//                         <span className={product.stock_quantity <= 5 ? "text-destructive" : ""}>
//                           {product.stock_quantity}
//                         </span>
//                       </TableCell>
//                       <TableCell className="text-right">
//                         <div className="flex justify-end gap-2">
//                           <Link href={`/admin/products/edit/${product.id}`}>
//                             <Button variant="outline" size="icon">
//                               <Edit className="h-4 w-4" />
//                               <span className="sr-only">Edit</span>
//                             </Button>
//                           </Link>
//                           <Button
//                             variant="outline"
//                             size="icon"
//                             onClick={() => deleteProduct(product.id)}
//                             disabled={deletingId === product.id}
//                           >
//                             {deletingId === product.id ? (
//                               <Loader2 className="h-4 w-4 animate-spin" />
//                             ) : (
//                               <Trash2 className="h-4 w-4 text-destructive" />
//                             )}
//                             <span className="sr-only">Delete</span>
//                           </Button>
//                         </div>
//                       </TableCell>
//                     </TableRow>
//                   ))}
//                 </TableBody>
//               </Table>
//             </div>
//           )}
//         </CardContent>
//       </Card>
//     </div>
//   )
// }
