"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase/client"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/components/ui/use-toast"
import { Loader2, Upload, X } from "lucide-react"
import Image from "next/image"

interface Product {
  id: string
  name: string
  slug: string
  description: string
  price: number
  sale_price: number | null
  stock_quantity: number
  featured: boolean
  category: {
    id: string
    name: string
  } | null
  images: {
    id: string
    url: string
    alt_text: string
    is_primary: boolean
  }[]
}

interface Category {
  id: string
  name: string
}

interface ProductFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product?: Product | null
  categories: Category[]
  onSaved: () => void
}

interface ProductImage {
  id?: string
  url: string
  alt_text: string
  is_primary: boolean
  file?: File
}

export function ProductFormDialog({ open, onOpenChange, product, categories, onSaved }: ProductFormDialogProps) {
  const [loading, setLoading] = useState(false)
  const [images, setImages] = useState<ProductImage[]>([])
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    sale_price: "",
    category_id: null, // Updated default value to be a non-empty string
    stock_quantity: "0",
    featured: false,
    slug: "",
  })

  const { toast } = useToast()
  const isEditing = !!product

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        description: product.description || "",
        price: product.price.toString(),
        sale_price: product.sale_price?.toString() || "",
        category_id: product.category?.id || null, // Updated default value to be a non-empty string
        stock_quantity: product.stock_quantity.toString(),
        featured: product.featured,
        slug: product.slug,
      })
      setImages(product.images || [])
    } else {
      setFormData({
        name: "",
        description: "",
        price: "",
        sale_price: "",
        category_id: null, // Updated default value to be a non-empty string
        stock_quantity: "0",
        featured: false,
        slug: "",
      })
      setImages([])
    }
  }, [product])

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })

    if (name === "name" && !isEditing) {
      setFormData((prev) => ({ ...prev, slug: generateSlug(value) }))
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return

    const file = e.target.files[0]
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 5MB.",
        variant: "destructive",
      })
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      if (event.target?.result) {
        const newImage: ProductImage = {
          url: event.target.result as string,
          alt_text: formData.name || "Product image",
          is_primary: images.length === 0,
          file,
        }
        setImages([...images, newImage])
      }
    }
    reader.readAsDataURL(file)
  }

  const removeImage = (index: number) => {
    const newImages = [...images]
    newImages.splice(index, 1)

    // If we removed the primary image, make the first remaining image primary
    if (newImages.length > 0 && !newImages.some((img) => img.is_primary)) {
      newImages[0].is_primary = true
    }

    setImages(newImages)
  }

  const setPrimaryImage = (index: number) => {
    const newImages = images.map((img, idx) => ({
      ...img,
      is_primary: idx === index,
    }))
    setImages(newImages)
  }

  const uploadImage = async (file: File): Promise<string> => {
    const fileName = `${Date.now()}-${file.name}`
    const { error: uploadError } = await supabase.storage.from("products").upload(fileName, file)

    if (uploadError) throw uploadError

    const { data: urlData } = supabase.storage.from("products").getPublicUrl(fileName)
    return urlData.publicUrl
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Validate form
      if (!formData.name || !formData.price || !formData.slug) {
        toast({
          title: "Validation Error",
          description: "Please fill in all required fields.",
          variant: "destructive",
        })
        return
      }

      // Check slug uniqueness
      const { data: existingProduct } = await supabase
        .from("products")
        .select("id")
        .eq("slug", formData.slug)
        .neq("id", product?.id || "")
        .single()

      if (existingProduct) {
        toast({
          title: "Slug already exists",
          description: "Please choose a different slug.",
          variant: "destructive",
        })
        return
      }

      // Prepare product data
      const productData = {
        name: formData.name,
        description: formData.description,
        price: Number.parseFloat(formData.price),
        sale_price: formData.sale_price ? Number.parseFloat(formData.sale_price) : null,
        category_id: formData.category_id || null,
        stock_quantity: Number.parseInt(formData.stock_quantity),
        featured: formData.featured,
        slug: formData.slug,
        updated_at: new Date().toISOString(),
      }

      let productId = product?.id

      // Create or update product
      if (isEditing) {
        const { error } = await supabase.from("products").update(productData).eq("id", product!.id)
        if (error) throw error
      } else {
        const { data, error } = await supabase
          .from("products")
          .insert({ ...productData, created_at: new Date().toISOString() })
          .select("id")
          .single()
        if (error) throw error
        productId = data.id
      }

      // Handle images
      if (productId) {
        // Upload new images
        const uploadPromises = images
          .filter((img) => img.file)
          .map(async (img) => {
            const url = await uploadImage(img.file!)
            return {
              product_id: productId,
              url,
              alt_text: img.alt_text,
              is_primary: img.is_primary,
              display_order: images.indexOf(img),
            }
          })

        const uploadedImages = await Promise.all(uploadPromises)

        // Insert new images
        if (uploadedImages.length > 0) {
          const { error } = await supabase.from("product_images").insert(uploadedImages)
          if (error) throw error
        }

        // Update existing images
        const updatePromises = images
          .filter((img) => img.id && !img.file)
          .map((img) =>
            supabase
              .from("product_images")
              .update({
                alt_text: img.alt_text,
                is_primary: img.is_primary,
                display_order: images.indexOf(img),
              })
              .eq("id", img.id!),
          )

        await Promise.all(updatePromises)
      }

      toast({
        title: isEditing ? "Product updated" : "Product created",
        description: isEditing
          ? "The product has been updated successfully."
          : "The product has been created successfully.",
      })

      onSaved()
    } catch (error) {
      console.error("Error saving product:", error)
      toast({
        title: "Error",
        description: "Failed to save product. Please try again.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Product" : "Add New Product"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Update the product information below." : "Fill in the details to create a new product."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Product Name *</Label>
                <Input id="name" name="name" value={formData.name} onChange={handleInputChange} required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">Slug *</Label>
                <Input id="slug" name="slug" value={formData.slug} onChange={handleInputChange} required />
                <p className="text-xs text-muted-foreground">Used for the product URL</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Price ($) *</Label>
                  <Input
                    id="price"
                    name="price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sale_price">Sale Price ($)</Label>
                  <Input
                    id="sale_price"
                    name="sale_price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.sale_price}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="stock_quantity">Stock Quantity *</Label>
                  <Input
                    id="stock_quantity"
                    name="stock_quantity"
                    type="number"
                    min="0"
                    value={formData.stock_quantity}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={formData.category_id}
                    onValueChange={(value) => setFormData({ ...formData, category_id: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">No category</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="featured"
                  checked={formData.featured}
                  onCheckedChange={(checked) => setFormData({ ...formData, featured: !!checked })}
                />
                <Label htmlFor="featured">Featured Product</Label>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Product Images</Label>
                <div className="grid grid-cols-2 gap-4">
                  {images.map((image, index) => (
                    <div key={index} className="relative group">
                      <div
                        className={`aspect-square rounded-md overflow-hidden border-2 ${
                          image.is_primary ? "border-primary" : "border-border"
                        }`}
                      >
                        <Image
                          src={image.url || "/placeholder.svg?height=200&width=200"}
                          alt={image.alt_text}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="h-6 w-6 rounded-full"
                          onClick={() => removeImage(index)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                      {!image.is_primary && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="absolute bottom-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity text-xs bg-transparent"
                          onClick={() => setPrimaryImage(index)}
                        >
                          Set Primary
                        </Button>
                      )}
                      {image.is_primary && (
                        <div className="absolute bottom-2 left-2 bg-primary text-primary-foreground px-2 py-1 rounded text-xs">
                          Primary
                        </div>
                      )}
                    </div>
                  ))}

                  <label className="aspect-square rounded-md border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer hover:bg-muted/50 transition-colors">
                    <Upload className="h-6 w-6 mb-2 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Upload Image</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                </div>
                <p className="text-xs text-muted-foreground">
                  Upload product images. The first image will be used as the primary image.
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEditing ? "Updating..." : "Creating..."}
                </>
              ) : (
                <>{isEditing ? "Update Product" : "Create Product"}</>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
