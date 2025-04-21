"use client"

import { useState, useEffect, use } from "react"
import { CardContent } from "@/components/ui/card"
import { Card } from "@/components/ui/card"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { supabase } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { ShoppingCart, Heart, Share2, Plus, Minus } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { notFound, useRouter } from "next/navigation"
import { useCart } from "@/contexts/cart-context"
import { ShareButton } from "@/components/share-button"
import { ZoomIn } from "lucide-react";


interface ProductPageProps {
  params: {
    slug: string
  }
}

interface Product {
  id: string
  name: string
  slug: string
  description: string
  price: number
  sale_price: number | null
  category_id: string
  stock_quantity: number
  category?: {
    name: string
    slug: string
  }
  images: {
    id: string
    url: string
    alt_text: string
    is_primary: boolean
    display_order: number
  }[]
}

interface RelatedProduct {
  id: string
  name: string
  slug: string
  price: number
  sale_price: number | null
  images: {
    url: string
    alt_text: string
  }[]
}

export default function ProductPage({ params }: ProductPageProps) {
  const { slug } = use<{ slug: string }>(params)
  const [product, setProduct] = useState<Product | null>(null)
  const [relatedProducts, setRelatedProducts] = useState<RelatedProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [activeImage, setActiveImage] = useState<string | null>(null)
  const { addItem } = useCart()
  const router = useRouter()

  useEffect(() => {
    async function fetchProduct() {
      try {
        const { data: productData, error: productError } = await supabase
          .from("products")
          .select("id, name, slug, description, price, sale_price, category_id, stock_quantity")
          .eq("slug", slug)
          .single()

        if (productError || !productData) {
          notFound()
          return
        }

        // Get category
        const { data: categoryData } = await supabase
          .from("categories")
          .select("name, slug")
          .eq("id", productData.category_id)
          .single()

        // Get images
        const { data: imagesData } = await supabase
          .from("product_images")
          .select("id, url, alt_text, is_primary, display_order")
          .eq("product_id", productData.id)
          .order("is_primary", { ascending: false })
          .order("display_order", { ascending: true })

        const fullProduct = {
          ...productData,
          category: categoryData || undefined,
          images: imagesData || [],
        }

        setProduct(fullProduct)

        // Set active image to primary image
        if (imagesData && imagesData.length > 0) {
          const primaryImage = imagesData.find((img) => img.is_primary)
          setActiveImage(primaryImage ? primaryImage.url : imagesData[0].url)
        }

        // Fetch related products
        if (productData.category_id) {
          const { data: relatedProductsData } = await supabase
            .from("products")
            .select("id, name, slug, price, sale_price")
            .eq("category_id", productData.category_id)
            .neq("id", productData.id)
            .limit(4)

          if (relatedProductsData) {
            // Get images for each product
            const productsWithImages = await Promise.all(
              relatedProductsData.map(async (product) => {
                const { data: images } = await supabase
                  .from("product_images")
                  .select("url, alt_text")
                  .eq("product_id", product.id)
                  .eq("is_primary", true)
                  .limit(1)

                return { ...product, images: images || [] }
              }),
            )

            setRelatedProducts(productsWithImages)
          }
        }
      } catch (error) {
        console.error("Error fetching product:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [slug])

  const handleQuantityChange = (amount: number) => {
    const newQuantity = quantity + amount
    if (newQuantity >= 1 && (!product || newQuantity <= product.stock_quantity)) {
      setQuantity(newQuantity)
    }
  }

  const handleAddToCart = () => {
    if (!product) return

    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      sale_price: product.sale_price,
      quantity: quantity,
      image: product.images[0]?.url || "/placeholder.svg",
      slug: product.slug,
      stock_quantity: product.stock_quantity,
    })
  }

  if (loading) {
    return (
      <main className="min-h-screen">
        <Navbar />
        <div className="pt-24 pb-16">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="animate-pulse">
                <div className="aspect-square bg-muted rounded-lg mb-4"></div>
                <div className="grid grid-cols-4 gap-2">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="aspect-square bg-muted rounded-lg"></div>
                  ))}
                </div>
              </div>
              <div className="animate-pulse">
                <div className="h-8 bg-muted rounded-md w-3/4 mb-4"></div>
                <div className="h-6 bg-muted rounded-md w-1/4 mb-6"></div>
                <div className="h-4 bg-muted rounded-md w-full mb-2"></div>
                <div className="h-4 bg-muted rounded-md w-full mb-2"></div>
                <div className="h-4 bg-muted rounded-md w-3/4 mb-6"></div>
                <div className="h-10 bg-muted rounded-md w-full mb-4"></div>
                <div className="h-10 bg-muted rounded-md w-full"></div>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </main>
    )
  }

  if (!product) {
    return notFound()
  }

  return (
    <main className="min-h-screen">
      <Navbar />

      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Breadcrumbs */}
          <div className="mb-8 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-primary">
              Home
            </Link>
            <span className="mx-2">/</span>
            <Link href="/shop" className="hover:text-primary">
              Shop
            </Link>
            {product.category && (
              <>
                <span className="mx-2">/</span>
                <Link href={`/category/${product.category.slug}`} className="hover:text-primary">
                  {product.category.name}
                </Link>
              </>
            )}
            <span className="mx-2">/</span>
            <span className="text-foreground">{product.name}</span>
          </div>

          {/* Product Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
            {/* Product Images */}
            <div>
            <div className="image-zoom-container group h-[400px] md:h-[500px] w-full bg-muted rounded-lg overflow-hidden mb-4 relative">
              {activeImage ? (
                <Image 
                  src={activeImage || "/placeholder.svg"} 
                  alt={product.name} 
                  fill 
                  className="image-zoom object-contain"
                  style={{
                    transformOrigin: 'center center',
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-muted">
                  <span className="text-muted-foreground">No image</span>
                </div>
              )}
              <div className="absolute bottom-4 right-4 bg-background/80 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="h-5 w-5 text-foreground" />
              </div>
            </div>

              {product.images && product.images.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {product.images.slice(0, 4).map((image) => (
                    <div
                      key={image.id}
                      className={`relative h-24 bg-muted rounded-md overflow-hidden cursor-pointer border-2 ${
                        activeImage === image.url ? "border-primary" : "border-transparent"
                      }`}
                      onClick={() => setActiveImage(image.url)}
                    >
                      <Image
                        src={image.url || "/placeholder.svg"}
                        alt={image.alt_text || product.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div>
              <h1 className="text-3xl font-bold mb-2">{product.name}</h1>

              <div className="mb-4">
                {product.sale_price ? (
                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-bold text-primary">${product.sale_price.toFixed(2)}</span>
                    <span className="text-lg line-through text-muted-foreground">${product.price.toFixed(2)}</span>
                    <span className="bg-primary/10 text-primary px-2 py-1 rounded-md text-sm font-medium">
                      Save ${(product.price - product.sale_price).toFixed(2)}
                    </span>
                  </div>
                ) : (
                  <span className="text-2xl font-bold text-primary">${product.price.toFixed(2)}</span>
                )}
              </div>

              <div className="mb-6">
                <p className="text-muted-foreground">{product.description}</p>
              </div>

              <div className="mb-6">
                <div className="flex items-center mb-2">
                  <span className="w-24 text-sm text-muted-foreground">Availability:</span>
                  {product.stock_quantity > 0 ? (
                    <span className="text-green-500 font-medium">In Stock ({product.stock_quantity} available)</span>
                  ) : (
                    <span className="text-destructive font-medium">Out of Stock</span>
                  )}
                </div>

                {product.category && (
                  <div className="flex items-center">
                    <span className="w-24 text-sm text-muted-foreground">Category:</span>
                    <Link href={`/category/${product.category.slug}`} className="text-primary hover:underline">
                      {product.category.name}
                    </Link>
                  </div>
                )}
              </div>

              <div className="mb-8">
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center border rounded-md">
                    <button
                      className="px-3 py-2 text-lg border-r disabled:opacity-50"
                      onClick={() => handleQuantityChange(-1)}
                      disabled={quantity <= 1}
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-16 px-3 py-2 text-center">{quantity}</span>
                    <button
                      className="px-3 py-2 text-lg border-l disabled:opacity-50"
                      onClick={() => handleQuantityChange(1)}
                      disabled={quantity >= product.stock_quantity}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <Button
                    size="lg"
                    className="flex-1 rounded-full"
                    onClick={handleAddToCart}
                    disabled={product.stock_quantity <= 0}
                  >
                    <ShoppingCart className="h-5 w-5 mr-2" />
                    Add to Cart
                  </Button>
                </div>

                <div className="flex items-center gap-4">
                  <Button variant="outline" size="sm" className="rounded-full">
                    <Heart className="h-4 w-4 mr-2" />
                    Add to Wishlist
                  </Button>
                  <ShareButton product={{
                    name: product.name,
                    description: product.description,
                    price: product.price,
                    sale_price: product.sale_price,
                    imageUrl: product.images?.[0]?.url || '/placeholder.svg'
                  }} />
                </div>
              </div>
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Related Products</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedProducts.map((relatedProduct) => (
                  <Link key={relatedProduct.id} href={`/product/${relatedProduct.slug}`}>
                    <Card className="product-card overflow-hidden h-full">
                      <CardContent className="p-0">
                        <div className="relative h-48 w-full bg-muted">
                          {relatedProduct.images && relatedProduct.images[0] ? (
                            <Image
                              src={relatedProduct.images[0].url || "/placeholder.svg"}
                              alt={relatedProduct.images[0].alt_text || relatedProduct.name}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-muted">
                              <span className="text-muted-foreground">No image</span>
                            </div>
                          )}
                        </div>
                        <div className="p-4">
                          <h3 className="font-semibold text-lg mb-1">{relatedProduct.name}</h3>
                          <div>
                            {relatedProduct.sale_price ? (
                              <div className="flex items-center gap-2">
                                <span className="text-lg font-bold text-primary">
                                  ${relatedProduct.sale_price.toFixed(2)}
                                </span>
                                <span className="text-sm line-through text-muted-foreground">
                                  ${relatedProduct.price.toFixed(2)}
                                </span>
                              </div>
                            ) : (
                              <span className="text-lg font-bold text-primary">${relatedProduct.price.toFixed(2)}</span>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </main>
  )
}
