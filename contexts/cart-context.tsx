"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { useToast } from "@/components/ui/use-toast"

export interface CartItem {
  id: string
  name: string
  price: number
  sale_price: number | null
  quantity: number
  image: string
  slug: string
  stock_quantity: number
}

interface CartContextType {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearCart: () => void
  getCartTotal: () => number
  getCartCount: () => number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const { toast } = useToast()

  // Load cart from localStorage on initial render
  useEffect(() => {
    const savedCart = localStorage.getItem("cart")
    if (savedCart) {
      try {
        setItems(JSON.parse(savedCart))
      } catch (error) {
        console.error("Failed to parse cart from localStorage:", error)
      }
    }
  }, [])

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(items))
  }, [items])

  const addItem = (item: CartItem) => {
    setItems((prevItems) => {
      const existingItem = prevItems.find((i) => i.id === item.id)

      if (existingItem) {
        // Check if adding more would exceed stock
        const newQuantity = existingItem.quantity + item.quantity
        if (newQuantity > item.stock_quantity) {
          toast({
            title: "Cannot add more",
            description: `Only ${item.stock_quantity} items available in stock.`,
            variant: "destructive",
          })
          return prevItems
        }

        // Update existing item
        const updatedItems = prevItems.map((i) => (i.id === item.id ? { ...i, quantity: newQuantity } : i))

        toast({
          title: "Cart updated",
          description: `${item.name} quantity updated to ${newQuantity}.`,
        })

        return updatedItems
      } else {
        // Add new item
        toast({
          title: "Added to cart",
          description: `${item.name} added to your cart.`,
        })

        return [...prevItems, item]
      }
    })
  }

  const removeItem = (id: string) => {
    setItems((prevItems) => {
      const itemToRemove = prevItems.find((item) => item.id === id)
      if (itemToRemove) {
        toast({
          title: "Removed from cart",
          description: `${itemToRemove.name} removed from your cart.`,
        })
      }
      return prevItems.filter((item) => item.id !== id)
    })
  }

  const updateQuantity = (id: string, quantity: number) => {
    setItems((prevItems) => {
      const itemToUpdate = prevItems.find((item) => item.id === id)

      if (!itemToUpdate) return prevItems

      // Check if quantity exceeds stock
      if (quantity > itemToUpdate.stock_quantity) {
        toast({
          title: "Cannot update quantity",
          description: `Only ${itemToUpdate.stock_quantity} items available in stock.`,
          variant: "destructive",
        })
        return prevItems
      }

      // Remove item if quantity is 0
      if (quantity <= 0) {
        toast({
          title: "Removed from cart",
          description: `${itemToUpdate.name} removed from your cart.`,
        })
        return prevItems.filter((item) => item.id !== id)
      }

      // Update quantity
      return prevItems.map((item) => (item.id === id ? { ...item, quantity } : item))
    })
  }

  const clearCart = () => {
    setItems([])
    toast({
      title: "Cart cleared",
      description: "All items have been removed from your cart.",
    })
  }

  const getCartTotal = () => {
    return items.reduce((total, item) => {
      const price = item.sale_price || item.price
      return total + price * item.quantity
    }, 0)
  }

  const getCartCount = () => {
    return items.reduce((count, item) => count + item.quantity, 0)
  }

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        getCartTotal,
        getCartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const context = useContext(CartContext)
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
