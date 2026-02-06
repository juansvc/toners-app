// src/components/cartComponents/index.tsx

import { Cart } from '@src/assets/icons/cart'
import { useValues } from '@src/context/valuesContext'
import type { Product } from '@src/services/api'
import { useCart } from '@src/services/cartService'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { windowHeight, windowWidth } from '@src/themes/appConstant'
import { Heart } from '@src/utils/icon'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'

// ==================== CartButton ====================
interface CartButtonProps {
  product: Product
  onPress?: () => void
  showQuantity?: boolean
  style?: any
  compact?: boolean
}

export function CartButton({
  product,
  onPress,
  showQuantity = true,
  style,
  compact = false,
}: CartButtonProps) {
  const { textColorStyle, bgFullStyle, linearColorStyle, isDark } = useValues()
  const { addToCart, isInCart, getItemQuantity, updateQuantity } = useCart()

  const currentQuantity = getItemQuantity(product.name)
  const isProductInCart = isInCart(product.name)

  const handleAddToCart = async () => {
    if (onPress) {
      onPress()
      return
    }

    const result = await addToCart(product, 1)

    if (result.success) {
      Alert.alert('✅ Agregado al carrito', result.message, [{ text: 'OK' }])
    } else {
      Alert.alert('❌ Error', result.message, [{ text: 'OK' }])
    }
  }

  const handleQuantityChange = async (newQuantity: number) => {
    const result = await updateQuantity(product.name, newQuantity)

    if (!result.success) {
      Alert.alert('❌ Error', result.message, [{ text: 'OK' }])
    }
  }

  if (compact) {
    return (
      <LinearGradient
        colors={
          isProductInCart
            ? [appColors.primary, appColors.primaryDark]
            : linearColorStyle
        }
        style={[
          {
            paddingHorizontal: windowHeight(12),
            paddingVertical: windowHeight(8),
            borderRadius: windowHeight(6),
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: windowWidth(80),
            elevation: 2,
            shadowColor: appColors.shadowColor,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.1,
            shadowRadius: 2,
          },
          style,
        ]}
      >
        <TouchableOpacity
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onPress={handleAddToCart}
        >
          <Cart color={appColors.textOnPrimary} size={16} />
          {showQuantity && currentQuantity > 0 && (
            <Text
              style={[
                commonStyles.subtitleText,
                {
                  color: appColors.textOnPrimary,
                  marginLeft: windowHeight(4),
                  fontSize: 12,
                  fontWeight: 'bold',
                },
              ]}
            >
              {currentQuantity}
            </Text>
          )}
        </TouchableOpacity>
      </LinearGradient>
    )
  }

  if (isProductInCart && showQuantity) {
    return (
      <LinearGradient
        colors={linearColorStyle}
        style={[
          {
            borderRadius: windowHeight(9),
            padding: 1,
            elevation: 1.5,
            margin: 1,
          },
          style,
        ]}
      >
        <View
          style={[
            external.fd_row,
            external.ai_center,
            external.jc_sb,
            {
              backgroundColor: 'white',
              borderRadius: windowHeight(8),
              padding: windowHeight(12),
            },
          ]}
        >
          <TouchableOpacity
            style={{
              backgroundColor: appColors.error,
              width: windowHeight(32),
              height: windowHeight(32),
              borderRadius: windowHeight(16),
              justifyContent: 'center',
              alignItems: 'center',
              elevation: 2,
            }}
            onPress={() => handleQuantityChange(currentQuantity - 1)}
          >
            <Text
              style={{
                color: appColors.textOnSecondary,
                fontSize: 18,
                fontWeight: 'bold',
              }}
            >
              -
            </Text>
          </TouchableOpacity>

          <View style={[external.ai_center, { minWidth: windowWidth(60) }]}>
            <Text
              style={[
                commonStyles.titleText19,
                { color: textColorStyle, fontWeight: 'bold' },
              ]}
            >
              {currentQuantity}
            </Text>
            <Text
              style={[
                commonStyles.subtitleText,
                { color: 'black' },
                { fontSize: 12 },
              ]}
            >
              en carrito
            </Text>
          </View>

          <TouchableOpacity
            style={{
              backgroundColor: appColors.primary,
              width: windowHeight(32),
              height: windowHeight(32),
              borderRadius: windowHeight(16),
              justifyContent: 'center',
              alignItems: 'center',
              elevation: 2,
            }}
            onPress={() => handleQuantityChange(currentQuantity + 1)}
          >
            <Text
              style={{
                color: appColors.textOnPrimary,
                fontSize: 18,
                fontWeight: 'bold',
              }}
            >
              +
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    )
  }

  return (
    <LinearGradient
      colors={linearColorStyle}
      style={[
        {
          borderRadius: windowHeight(35),
          height: windowHeight(40),
          elevation: 1.5,
          margin: 1,
        },
        style,
      ]}
    >
      <TouchableOpacity
        style={{
          backgroundColor: appColors.error,
          borderRadius: windowHeight(35),
          height: windowHeight(40),
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1,
          paddingHorizontal: windowHeight(15),
        }}
        onPress={handleAddToCart}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Cart color="white" />
          <Text
            style={[
              commonStyles.titleText19,
              {
                color: 'white',
                marginLeft: windowHeight(3),
                fontWeight: 'normal',
              },
            ]}
          >
            Agregar al carrito
          </Text>
        </View>
      </TouchableOpacity>
    </LinearGradient>
  )
}

// ==================== CartIcon ====================
interface CartIconProps {
  onPress: () => void
  style?: any
  showBadge?: boolean
}

export function CartIcon({ onPress, style, showBadge = true }: CartIconProps) {
  const { textColorStyle, iconColorStyle, linearColorStyle, bgFullStyle } =
    useValues()
  const { summary } = useCart()

  return (
    <LinearGradient
      colors={linearColorStyle}
      style={[
        {
          borderRadius: windowHeight(20),
          padding: 1,
          elevation: 1.5,
        },
        style,
      ]}
    >
      <TouchableOpacity
        style={{
          backgroundColor: bgFullStyle,
          borderRadius: windowHeight(20),
          padding: windowHeight(8),
          position: 'relative',
        }}
        onPress={onPress}
      >
        <Cart color={iconColorStyle} size={24} />

        {showBadge && summary.totalItems > 0 && (
          <View
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              backgroundColor: appColors.error,
              borderRadius: windowHeight(10),
              minWidth: windowHeight(20),
              height: windowHeight(20),
              justifyContent: 'center',
              alignItems: 'center',
              borderWidth: 2,
              borderColor: bgFullStyle,
              elevation: 3,
            }}
          >
            <Text
              style={[
                commonStyles.subtitleText,
                {
                  color: appColors.textOnSecondary,
                  fontSize: 12,
                  fontWeight: 'bold',
                  textAlign: 'center',
                },
              ]}
            >
              {summary.totalItems > 99 ? '99+' : summary.totalItems}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </LinearGradient>
  )
}

// ==================== QuickAddToCart ====================
interface QuickAddToCartProps {
  product: Product
  onSuccess?: () => void
  style?: any
}

export function QuickAddToCart({
  product,
  onSuccess,
  style,
}: QuickAddToCartProps) {
  const { linearColorStyle, bgFullStyle } = useValues()
  const { addToCart, isInCart, getItemQuantity } = useCart()
  const [isLoading, setIsLoading] = React.useState(false)

  const currentQuantity = getItemQuantity(product.name)
  const stockAvailable =
    product.stocks?.reduce((total, stock) => {
      if (typeof stock.actual_qty === 'number') return total + stock.actual_qty
      if (
        typeof stock.actual_qty === 'string' &&
        stock.actual_qty.toLowerCase().includes('mayor')
      )
        return total + 20
      return total
    }, 0) || 0

  const handleQuickAdd = async () => {
    if (stockAvailable <= 0) {
      Alert.alert('Sin stock', 'Este producto no está disponible')
      return
    }

    setIsLoading(true)
    const result = await addToCart(product, 1)
    setIsLoading(false)

    if (result.success) {
      onSuccess?.()
    } else {
      Alert.alert('Error', result.message)
    }
  }

  if (stockAvailable <= 0) {
    return (
      <LinearGradient
        colors={[appColors.error, '#b71c1c']}
        style={[
          {
            borderRadius: windowHeight(6),
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: windowWidth(60),
            elevation: 2,
          },
          style,
        ]}
      >
        <View
          style={{
            backgroundColor: bgFullStyle,
            borderRadius: windowHeight(6),
            paddingHorizontal: windowHeight(12),
            paddingVertical: windowHeight(6),
          }}
        >
          <Text
            style={[
              commonStyles.subtitleText,
              {
                color: appColors.error,
                fontSize: 12,
                fontWeight: 'bold',
              },
            ]}
          >
            Agotado
          </Text>
        </View>
      </LinearGradient>
    )
  }

  return (
    <LinearGradient
      colors={
        isInCart(product.name)
          ? [appColors.success, '#388e3c']
          : [appColors.primary, appColors.primaryDark]
      }
      style={[
        {
          borderRadius: windowHeight(6),
          alignItems: 'center',
          justifyContent: 'center',
          minWidth: windowWidth(60),
          elevation: 2,
          opacity: isLoading ? 0.7 : 1,
        },
        style,
      ]}
    >
      <TouchableOpacity
        style={{
          backgroundColor: bgFullStyle,
          borderRadius: windowHeight(6),
          paddingHorizontal: windowHeight(12),
          paddingVertical: windowHeight(6),
          flexDirection: 'row',
          alignItems: 'center',
        }}
        onPress={handleQuickAdd}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color={appColors.primary} />
        ) : (
          <View style={[external.fd_row, external.ai_center]}>
            <Cart color={appColors.primary} size={14} />
            {currentQuantity > 0 && (
              <Text
                style={[
                  commonStyles.subtitleText,
                  {
                    color: appColors.primary,
                    fontSize: 12,
                    fontWeight: 'bold',
                    marginLeft: windowHeight(4),
                  },
                ]}
              >
                {currentQuantity}
              </Text>
            )}
          </View>
        )}
      </TouchableOpacity>
    </LinearGradient>
  )
}

// ==================== FavoriteButton ====================
interface FavoriteButtonProps {
  productSku: string
  size?: number
  style?: any
}

export function FavoriteButton({
  productSku,
  size = 24,
  style,
}: FavoriteButtonProps) {
  const { textColorStyle, linearColorStyle, bgFullStyle } = useValues()
  const { isFavorite, addToFavorites, removeFromFavorites } = useCart()
  const [localFavorite, setLocalFavorite] = useState(isFavorite(productSku))

  // Actualizar estado local cuando cambien los favoritos
  useEffect(() => {
    const currentFavorite = isFavorite(productSku)
    setLocalFavorite(currentFavorite)
    console.log('💖 FavoriteButton state updated:', {
      productSku,
      currentFavorite,
    })
  }, [isFavorite(productSku), productSku])

  const handleToggleFavorite = async () => {
    console.log('💖 Toggle favorite clicked:', {
      productSku,
      currentState: localFavorite,
    })

    const newState = !localFavorite
    setLocalFavorite(newState)

    if (localFavorite) {
      await removeFromFavorites(productSku)
    } else {
      await addToFavorites(productSku)
    }
  }

  return (
    <LinearGradient
      colors={localFavorite ? [appColors.error, '#b71c1c'] : linearColorStyle}
      style={[
        {
          borderRadius: windowHeight(25),
          padding: 1,
          elevation: 1.5,
          width: windowHeight(27),
          height: windowHeight(27),
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}
    >
      <TouchableOpacity
        style={{
          backgroundColor: localFavorite ? '#FFE0E0' : bgFullStyle,
          borderRadius: windowHeight(20),
          width: '100%',
          height: '100%',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        onPress={handleToggleFavorite}
      >
        <View
          style={{
            tintColor: localFavorite ? appColors.error : textColorStyle,
          }}
        >
          <Heart />
        </View>
      </TouchableOpacity>
    </LinearGradient>
  )
}

// ==================== CartFloatingButton ====================
export function CartFloatingButton() {
  const { linearColorStyle, bgFullStyle } = useValues()
  const { summary } = useCart()

  // No mostrar si el carrito está vacío
  if (summary.totalItems === 0) {
    return null
  }

  return (
    <LinearGradient
      colors={[appColors.primary, appColors.primaryDark]}
      style={{
        position: 'absolute',
        bottom: windowHeight(20),
        right: windowHeight(20),
        borderRadius: windowHeight(25),
        elevation: 8,
        shadowColor: appColors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        zIndex: 1000,
      }}
    >
      <TouchableOpacity
        style={{
          backgroundColor: bgFullStyle,
          borderRadius: windowHeight(25),
          padding: windowHeight(15),
          flexDirection: 'row',
          alignItems: 'center',
        }}
      >
        <Cart color={appColors.primary} size={20} />

        <LinearGradient
          colors={[appColors.primary, appColors.primaryDark]}
          style={{
            borderRadius: windowHeight(10),
            minWidth: windowHeight(20),
            height: windowHeight(20),
            justifyContent: 'center',
            alignItems: 'center',
            marginLeft: windowHeight(8),
          }}
        >
          <Text
            style={[
              commonStyles.subtitleText,
              {
                color: appColors.textOnPrimary,
                fontSize: 12,
                fontWeight: 'bold',
              },
            ]}
          >
            {summary.totalItems > 99 ? '99+' : summary.totalItems}
          </Text>
        </LinearGradient>

        <Text
          style={[
            commonStyles.titleText19,
            {
              color: appColors.primary,
              fontWeight: 'bold',
              marginLeft: windowHeight(8),
              fontSize: 14,
            },
          ]}
        >
          ${summary.total.toFixed(2)}
        </Text>
      </TouchableOpacity>
    </LinearGradient>
  )
}

// ==================== CartSummaryCard (Nuevo) ====================
interface CartSummaryCardProps {
  onCheckout?: () => void
  style?: any
}

export function CartSummaryCard({ onCheckout, style }: CartSummaryCardProps) {
  const { textColorStyle, bgFullStyle, linearColorStyle } = useValues()
  const { summary } = useCart()

  if (summary.totalItems === 0) {
    return null
  }

  return (
    <LinearGradient
      colors={linearColorStyle}
      style={[
        {
          borderRadius: windowHeight(12),
          margin: windowHeight(20),
          elevation: 1.5,
          padding: 1,
        },
        style,
      ]}
    >
      <View
        style={{
          backgroundColor: bgFullStyle,
          borderRadius: windowHeight(12),
          padding: windowHeight(16),
        }}
      >
        <Text
          style={[
            commonStyles.titleText19,
            {
              color: textColorStyle,
              marginBottom: windowHeight(15),
              textAlign: 'center',
            },
          ]}
        >
          Resumen del Pedido
        </Text>

        <View style={[external.fd_row, external.mb_8]}>
          <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
            Productos ({summary.totalItems}):
          </Text>
          <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
            ${summary.subtotal.toFixed(2)}
          </Text>
        </View>

        {summary.discount > 0 && (
          <View style={[external.fd_row, external.mb_8]}>
            <Text
              style={[commonStyles.subtitleText, { color: appColors.success }]}
            >
              Descuentos:
            </Text>
            <Text
              style={[commonStyles.subtitleText, { color: appColors.success }]}
            >
              -${summary.discount.toFixed(2)}
            </Text>
          </View>
        )}

        <View style={[external.fd_row, external.mb_8]}>
          <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
            Envío:
          </Text>
          <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
            {summary.shipping === 0
              ? 'Gratis'
              : `$${summary.shipping.toFixed(2)}`}
          </Text>
        </View>

        <View
          style={{
            height: 1,
            backgroundColor: textColorStyle + '20',
            marginVertical: windowHeight(12),
          }}
        />

        <View style={[external.fd_row, external.mb_16]}>
          <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
            Total:
          </Text>
          <Text
            style={[
              commonStyles.titleText19,
              {
                color: appColors.primary,
                fontWeight: 'bold',
              },
            ]}
          >
            ${summary.total.toFixed(2)}
          </Text>
        </View>

        {onCheckout && (
          <LinearGradient
            colors={[appColors.primary, appColors.primaryDark]}
            style={{
              borderRadius: windowHeight(35),
              height: windowHeight(40),
              elevation: 2,
            }}
          >
            <TouchableOpacity
              style={{
                backgroundColor: bgFullStyle,
                borderRadius: windowHeight(35),
                height: windowHeight(40),
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onPress={onCheckout}
            >
              <Text
                style={[
                  commonStyles.titleText19,
                  {
                    color: appColors.primary,
                    fontWeight: 'bold',
                  },
                ]}
              >
                Continuar al Checkout
              </Text>
            </TouchableOpacity>
          </LinearGradient>
        )}
      </View>
    </LinearGradient>
  )
}

// ==================== Hook para Headers ====================
export const useCartHeader = () => {
  const { summary } = useCart()

  const CartHeaderButton = () => (
    <CartIcon
      onPress={() => {
        console.log('Navigate to cart')
      }}
      showBadge={true}
    />
  )

  const cartInfo = {
    itemCount: summary.totalItems,
    total: summary.total,
    hasItems: summary.totalItems > 0,
  }

  return {
    CartHeaderButton,
    cartInfo,
  }
}

// ==================== Re-exports ====================
export { useCart } from '@src/services/cartService'
