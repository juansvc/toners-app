// src/services/cartService.ts
import AsyncStorage from '@react-native-async-storage/async-storage'
import type { Product } from './api'

export interface CartItem {
  product: Product
  quantity: number
  addedAt: string
  maxQuantity: number // Stock disponible
}

export interface CartSummary {
  items: CartItem[]
  totalItems: number
  subtotal: number
  discount: number
  shipping: number
  total: number
}

const CART_STORAGE_KEY = '@toners_cart'
const FAVORITES_STORAGE_KEY = '@toners_favorites'

class CartService {
  private cartItems: CartItem[] = []
  private favorites: string[] = []
  private listeners: Array<(cart: CartItem[], favorites: string[]) => void> = []

  addListener(callback: (cart: CartItem[], favorites: string[]) => void): void {
    this.listeners.push(callback)
  }

  removeListener(
    callback: (cart: CartItem[], favorites: string[]) => void,
  ): void {
    this.listeners = this.listeners.filter(listener => listener !== callback)
  }

  // Inicializar carrito desde AsyncStorage
  async initializeCart(): Promise<void> {
    try {
      const cartData = await AsyncStorage.getItem(CART_STORAGE_KEY)
      const favoritesData = await AsyncStorage.getItem(FAVORITES_STORAGE_KEY)

      if (cartData) {
        this.cartItems = JSON.parse(cartData)
        console.log(`🛒 Cart loaded: ${this.cartItems.length} items`)
      }

      if (favoritesData) {
        this.favorites = JSON.parse(favoritesData)
        console.log(`❤️ Favorites loaded: ${this.favorites.length} items`)
      }

      this.notifyListeners()
    } catch (error) {
      console.error('❌ Error loading cart from storage:', error)
      this.cartItems = []
      this.favorites = []
    }
  }

  // Guardar carrito en AsyncStorage
  private async saveCart(): Promise<void> {
    try {
      await AsyncStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify(this.cartItems),
      )
      console.log('💾 Cart saved to storage')
    } catch (error) {
      console.error('❌ Error saving cart to storage:', error)
    }
  }

  // Guardar favoritos en AsyncStorage
  private async saveFavorites(): Promise<void> {
    try {
      await AsyncStorage.setItem(
        FAVORITES_STORAGE_KEY,
        JSON.stringify(this.favorites),
      )
      console.log('💾 Favorites saved to storage')
    } catch (error) {
      console.error('❌ Error saving favorites to storage:', error)
    }
  }

  // Notificar a los listeners sobre cambios en el carrito y favoritos
  private notifyListeners(): void {
    this.listeners.forEach(listener =>
      listener([...this.cartItems], [...this.favorites]),
    )
  }

  // Suscribirse a cambios
  subscribe(
    listener: (cart: CartItem[], favorites: string[]) => void,
  ): () => void {
    this.listeners.push(listener)
    // Notificar inmediatamente al nuevo suscriptor
    listener([...this.cartItems], [...this.favorites])

    return () => {
      this.listeners = this.listeners.filter(l => l !== listener)
    }
  }

  // Obtener stock disponible de un producto
  private getAvailableStock(product: Product): number {
    return (
      product.stocks?.reduce((total, stock) => {
        if (typeof stock.actual_qty === 'number') {
          return total + stock.actual_qty
        }
        if (
          typeof stock.actual_qty === 'string' &&
          stock.actual_qty.toLowerCase().includes('mayor')
        ) {
          return total + 20
        }
        return total
      }, 0) || 0
    )
  }

  // Verificar si hay stock suficiente
  private hasEnoughStock(product: Product, requestedQuantity: number): boolean {
    const availableStock = this.getAvailableStock(product)
    const currentInCart = this.getItemQuantity(product.name)
    return currentInCart + requestedQuantity <= availableStock
  }

  // Agregar producto al carrito
  async addToCart(
    product: Product,
    quantity: number = 1,
  ): Promise<{ success: boolean; message: string; item?: CartItem }> {
    try {
      if (quantity <= 0) {
        return { success: false, message: 'La cantidad debe ser mayor a 0' }
      }

      const availableStock = this.getAvailableStock(product)
      if (availableStock <= 0) {
        return { success: false, message: 'Producto agotado' }
      }

      if (!this.hasEnoughStock(product, quantity)) {
        const currentInCart = this.getItemQuantity(product.name)
        const maxCanAdd = availableStock - currentInCart
        return {
          success: false,
          message:
            maxCanAdd > 0
              ? `Solo puedes agregar ${maxCanAdd} unidades más (stock: ${availableStock})`
              : `No hay más stock disponible (stock: ${availableStock})`,
        }
      }

      const existingItemIndex = this.cartItems.findIndex(
        item => item.product.name === product.name,
      )

      if (existingItemIndex >= 0) {
        this.cartItems[existingItemIndex].quantity += quantity
      } else {
        const newItem: CartItem = {
          product,
          quantity,
          addedAt: new Date().toISOString(),
          maxQuantity: availableStock,
        }
        this.cartItems.push(newItem)
      }

      await this.saveCart()
      this.notifyListeners()

      const item = this.cartItems.find(
        item => item.product.name === product.name,
      )
      console.log(`✅ Added to cart: ${product.item_name} (${quantity})`)

      return {
        success: true,
        message: `${product.item_name} agregado al carrito`,
        item,
      }
    } catch (error) {
      console.error('❌ Error adding to cart:', error)
      return { success: false, message: 'Error al agregar al carrito' }
    }
  }

  // Remover producto del carrito
  async removeFromCart(
    productSku: string,
  ): Promise<{ success: boolean; message: string }> {
    try {
      const initialLength = this.cartItems.length
      this.cartItems = this.cartItems.filter(
        item => item.product.name !== productSku,
      )

      if (this.cartItems.length < initialLength) {
        await this.saveCart()
        this.notifyListeners()
        console.log(`🗑️ Removed from cart: ${productSku}`)
        return { success: true, message: 'Producto eliminado del carrito' }
      }

      return { success: false, message: 'Producto no encontrado en el carrito' }
    } catch (error) {
      console.error('❌ Error removing from cart:', error)
      return { success: false, message: 'Error al eliminar del carrito' }
    }
  }

  // Actualizar cantidad de un producto en el carrito
  async updateQuantity(
    productSku: string,
    newQuantity: number,
  ): Promise<{ success: boolean; message: string }> {
    try {
      if (newQuantity <= 0) {
        return this.removeFromCart(productSku)
      }

      const itemIndex = this.cartItems.findIndex(
        item => item.product.name === productSku,
      )
      if (itemIndex === -1) {
        return {
          success: false,
          message: 'Producto no encontrado en el carrito',
        }
      }

      const item = this.cartItems[itemIndex]
      const availableStock = this.getAvailableStock(item.product)

      if (newQuantity > availableStock) {
        return {
          success: false,
          message: `Stock insuficiente. Disponible: ${availableStock}`,
        }
      }

      this.cartItems[itemIndex].quantity = newQuantity
      this.cartItems[itemIndex].maxQuantity = availableStock

      await this.saveCart()
      this.notifyListeners()

      console.log(`📝 Updated quantity: ${productSku} = ${newQuantity}`)
      return { success: true, message: 'Cantidad actualizada' }
    } catch (error) {
      console.error('❌ Error updating quantity:', error)
      return { success: false, message: 'Error al actualizar cantidad' }
    }
  }

  // Obtener todos los items del carrito
  getCartItems(): CartItem[] {
    return [...this.cartItems]
  }

  // Obtener cantidad de un producto específico en el carrito
  getItemQuantity(productSku: string): number {
    const item = this.cartItems.find(item => item.product.name === productSku)
    return item?.quantity || 0
  }

  // Verificar si un producto está en el carrito
  isInCart(productSku: string): boolean {
    return this.cartItems.some(item => item.product.name === productSku)
  }

  // Obtener resumen del carrito
  getCartSummary(): CartSummary {
    const subtotal = this.cartItems.reduce((sum, item) => {
      const price = item.product.precios.precio_venta || 0
      return sum + price * item.quantity
    }, 0)

    const totalItems = this.cartItems.reduce(
      (sum, item) => sum + item.quantity,
      0,
    )

    const discount = 0 // Por ahora sin descuentos automáticos
    const shipping = subtotal > 300 ? 0 : 3 // Envío gratis por compras > $300
    const total = subtotal - discount + shipping

    return {
      items: [...this.cartItems],
      totalItems,
      subtotal,
      discount,
      shipping,
      total,
    }
  }

  // FUNCIONES PARA FAVORITOS
  async addToFavorites(
    productSku: string,
  ): Promise<{ success: boolean; message: string }> {
    try {
      if (!this.favorites.includes(productSku)) {
        this.favorites.push(productSku)
        await this.saveFavorites()
        this.notifyListeners()
        console.log(`❤️ Added to favorites: ${productSku}`)
        return { success: true, message: 'Agregado a favoritos' }
      }
      return { success: false, message: 'Ya está en favoritos' }
    } catch (error) {
      console.error('❌ Error adding to favorites:', error)
      return { success: false, message: 'Error al agregar a favoritos' }
    }
  }

  async removeFromFavorites(
    productSku: string,
  ): Promise<{ success: boolean; message: string }> {
    try {
      const initialLength = this.favorites.length
      this.favorites = this.favorites.filter(sku => sku !== productSku)

      if (this.favorites.length < initialLength) {
        await this.saveFavorites()
        this.notifyListeners()
        console.log(`💔 Removed from favorites: ${productSku}`)
        return { success: true, message: 'Eliminado de favoritos' }
      }

      return { success: false, message: 'No estaba en favoritos' }
    } catch (error) {
      console.error('❌ Error removing from favorites:', error)
      return { success: false, message: 'Error al eliminar de favoritos' }
    }
  }

  // Remover múltiples productos de favoritos (batch)
  async removeMultipleFromFavorites(
    skus: string[],
  ): Promise<{ success: boolean; message: string }> {
    try {
      if (!skus || skus.length === 0) {
        return { success: true, message: 'Nada que eliminar' }
      }

      const initialLength = this.favorites.length
      this.favorites = this.favorites.filter(sku => !skus.includes(sku))

      if (this.favorites.length < initialLength) {
        await this.saveFavorites()
        this.notifyListeners()
        console.log(
          `💔 Removed ${initialLength - this.favorites.length} items from favorites`,
        )
        return { success: true, message: 'Favoritos actualizados' }
      }

      return { success: false, message: 'No se encontraron los productos' }
    } catch (error) {
      console.error('❌ Error removing multiple from favorites:', error)
      return { success: false, message: 'Error al actualizar favoritos' }
    }
  }

  // Limpiar todo el carrito
  async clearCart(): Promise<void> {
    try {
      this.cartItems = []
      await this.saveCart()
      this.notifyListeners()
      console.log('🗑️ Cart cleared')
    } catch (error) {
      console.error('❌ Error clearing cart:', error)
    }
  }

  isFavorite(productSku: string): boolean {
    return this.favorites.includes(productSku)
  }

  getFavorites(): string[] {
    return [...this.favorites]
  }

  async clearFavorites(): Promise<void> {
    try {
      this.favorites = []
      await this.saveFavorites()
      this.notifyListeners()
      console.log('🧹 Favorites cleared')
    } catch (error) {
      console.error('❌ Error clearing favorites:', error)
    }
  }

  // MÉTODOS DE UTILIDAD

  // Obtener el precio formateado de un item
  getFormattedPrice(item: CartItem): string {
    const price = item.product.precios.precio_venta || 0
    return `$${price.toFixed(2)}`
  }

  // Obtener el total formateado de un item
  getFormattedItemTotal(item: CartItem): string {
    const price = item.product.precios.precio_venta || 0
    const total = price * item.quantity
    return `$${total.toFixed(2)}`
  }

  // Validar stock antes del checkout
  async validateCartStock(): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = []

    for (const item of this.cartItems) {
      const currentStock = this.getAvailableStock(item.product)
      if (item.quantity > currentStock) {
        errors.push(
          `${item.product.item_name}: Solo hay ${currentStock} disponibles (tienes ${item.quantity} en el carrito)`,
        )
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    }
  }

  // Refrescar información de stock de productos en el carrito
  async refreshCartStock(
    getProductFunction: (sku: string) => Promise<Product>,
  ): Promise<void> {
    try {
      console.log('🔄 Refreshing cart stock...')

      const updates = await Promise.all(
        this.cartItems.map(async (item, index) => {
          try {
            const updatedProduct = await getProductFunction(item.product.name)
            return { index, product: updatedProduct }
          } catch (_error) {
            console.warn(`⚠️ Could not refresh stock for ${item.product.name}`)
            return { index, product: item.product }
          }
        }),
      )

      updates.forEach(({ index, product }) => {
        this.cartItems[index].product = product
        this.cartItems[index].maxQuantity = this.getAvailableStock(product)

        // Si la cantidad en carrito excede el stock, ajustar
        const availableStock = this.getAvailableStock(product)
        if (this.cartItems[index].quantity > availableStock) {
          this.cartItems[index].quantity = Math.max(0, availableStock)
        }
      })

      // Remover items sin stock
      this.cartItems = this.cartItems.filter(item => {
        const hasStock =
          this.getAvailableStock(item.product) > 0 && item.quantity > 0
        if (!hasStock) {
          console.log(
            `🗑️ Removing ${item.product.item_name} from cart (no stock)`,
          )
        }
        return hasStock
      })

      await this.saveCart()
      this.notifyListeners()

      console.log('✅ Cart stock refreshed')
    } catch (error) {
      console.error('❌ Error refreshing cart stock:', error)
    }
  }
}

// Instancia singleton del servicio de carrito
export const cartService = new CartService()

// Hook personalizado para usar el carrito en componentes React
export const useCart = () => {
  const [cartItems, setCartItems] = React.useState<CartItem[]>([])
  const [favorites, setFavorites] = React.useState<string[]>([])

  React.useEffect(() => {
    // Inicializar carrito
    cartService.initializeCart()

    // Obtener estado inicial
    setCartItems(cartService.getCartItems())
    setFavorites(cartService.getFavorites())

    // Suscribirse a cambios
    const unsubscribe = cartService.subscribe((cart, favs) => {
      setCartItems(cart)
      setFavorites(favs)
    })

    return unsubscribe
  }, [])

  return {
    items: cartItems,
    summary: cartService.getCartSummary(),
    addToCart: cartService.addToCart.bind(cartService),
    removeFromCart: cartService.removeFromCart.bind(cartService),
    updateQuantity: cartService.updateQuantity.bind(cartService),
    clearCart: cartService.clearCart.bind(cartService),
    isInCart: cartService.isInCart.bind(cartService),
    getItemQuantity: cartService.getItemQuantity.bind(cartService),
    getFormattedPrice: cartService.getFormattedPrice.bind(cartService),
    getFormattedItemTotal: cartService.getFormattedItemTotal.bind(cartService),

    // Favoritos
    addToFavorites: cartService.addToFavorites.bind(cartService),
    removeFromFavorites: cartService.removeFromFavorites.bind(cartService),
    removeMultipleFromFavorites:
      cartService.removeMultipleFromFavorites.bind(cartService),
    isFavorite: cartService.isFavorite.bind(cartService),
    favorites: favorites, // Usar estado local actualizado

    // Utilidades
    validateCartStock: cartService.validateCartStock.bind(cartService),
    refreshCartStock: cartService.refreshCartStock.bind(cartService),
  }
}

// React import para el hook
import React from 'react'

export default cartService
