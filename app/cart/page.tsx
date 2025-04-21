"use client"

import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Trash2, Plus, Minus, ShoppingBag } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useCart } from "@/contexts/cart-context"
import { Separator } from "@/components/ui/separator"

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, getCartTotal } = useCart()
  const [isCheckingOut, setIsCheckingOut] = useState(false)

  const handleCheckout = () => {
    if (items.length === 0) return

    // Format the order details for WhatsApp
    const orderDetails = items
      .map((item) => {
        const price = item.sale_price || item.price
        return `${item.name} x${item.quantity} - $${(price * item.quantity).toFixed(2)}`
      })
      .join("\n")

    const total = getCartTotal().toFixed(2)

    const message = `Hello Golden Sports, I would like to place an order:\n\n${orderDetails}\n\nTotal: $${total}`

    // Encode the message for WhatsApp
    const encodedMessage = encodeURIComponent(message)

    // Open WhatsApp with the pre-filled message
    window.open(`https://wa.me/94763813687?text=${encodedMessage}`, "_blank");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-3xl font-bold mb-8">Your Cart</h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              {items.length === 0 ? (
                <Card className="rounded-lg border border-border overflow-hidden">
                  <CardContent className="p-6 text-center">
                    <ShoppingBag className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground mb-4">Your cart is empty</p>
                    <Link href="/shop">
                      <Button>Continue Shopping</Button>
                    </Link>
                  </CardContent>
                </Card>
              ) : (
                <Card className="rounded-lg border border-border overflow-hidden">
                  <CardContent className="p-0">
                    <div className="p-4 bg-muted/30">
                      <div className="grid grid-cols-12 gap-4 text-sm font-medium">
                        <div className="col-span-6">Product</div>
                        <div className="col-span-2 text-center">Price</div>
                        <div className="col-span-2 text-center">Quantity</div>
                        <div className="col-span-2 text-right">Total</div>
                      </div>
                    </div>

                    <div className="divide-y">
                      {items.map((item) => {
                        const price = item.sale_price || item.price
                        const totalPrice = price * item.quantity

                        return (
                          <div key={item.id} className="p-4">
                            <div className="grid grid-cols-12 gap-4 items-center">
                              <div className="col-span-6 flex items-center gap-4">
                                <div className="relative h-16 w-16 rounded-md overflow-hidden flex-shrink-0">
                                  <Image
                                    src={item.image || "/placeholder.svg"}
                                    alt={item.name}
                                    fill
                                    className="object-cover"
                                  />
                                </div>
                                <div>
                                  <Link href={`/product/${item.slug}`} className="font-medium hover:text-primary">
                                    {item.name}
                                  </Link>
                                </div>
                              </div>

                              <div className="col-span-2 text-center">
                                {item.sale_price ? (
                                  <div>
                                    <span className="font-medium">${item.sale_price.toFixed(2)}</span>
                                    <span className="text-sm line-through text-muted-foreground ml-1">
                                      ${item.price.toFixed(2)}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="font-medium">${item.price.toFixed(2)}</span>
                                )}
                              </div>

                              <div className="col-span-2 flex justify-center">
                                <div className="flex items-center border rounded-md">
                                  <button
                                    className="px-2 py-1 text-sm border-r"
                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                    disabled={item.quantity <= 1}
                                  >
                                    <Minus className="h-3 w-3" />
                                  </button>
                                  <span className="w-8 text-center text-sm">{item.quantity}</span>
                                  <button
                                    className="px-2 py-1 text-sm border-l"
                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                    disabled={item.quantity >= item.stock_quantity}
                                  >
                                    <Plus className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>

                              <div className="col-span-2 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <span className="font-medium">${totalPrice.toFixed(2)}</span>
                                  <button
                                    onClick={() => removeItem(item.id)}
                                    className="text-muted-foreground hover:text-destructive transition-colors"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    <div className="p-4 bg-muted/30 flex justify-between">
                      <Button variant="outline" size="sm" onClick={clearCart}>
                        Clear Cart
                      </Button>
                      <Link href="/shop">
                        <Button variant="outline" size="sm">
                          Continue Shopping
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            <div>
              <Card className="rounded-lg border border-border overflow-hidden sticky top-24">
                <CardContent className="p-6">
                  <h2 className="text-xl font-semibold mb-4">Order Summary</h2>

                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>${getCartTotal().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Shipping</span>
                      <span>Calculated at checkout</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tax</span>
                      <span>Calculated at checkout</span>
                    </div>
                  </div>

                  <Separator className="my-4" />

                  <div className="flex justify-between font-semibold text-lg mb-6">
                    <span>Total</span>
                    <span>${getCartTotal().toFixed(2)}</span>
                  </div>

                  <Button className="w-full" disabled={items.length === 0 || isCheckingOut} onClick={handleCheckout}>
                    Checkout via WhatsApp
                  </Button>

                  <p className="text-xs text-muted-foreground mt-4 text-center">
                    Proceed to WhatsApp to complete your order with Golden Sports
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}
