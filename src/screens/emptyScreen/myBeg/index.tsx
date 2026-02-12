// src/screens/emptyScreen/myBeg/index.tsx - VERSIÓN COMPLETA Y SIMPLE

import { Feather } from '@expo/vector-icons'
import { NavigationButton } from '@src/commonComponents'
import { useValues } from '@src/context/valuesContext'
import { tfacturaApiService } from '@src/services/api'
// IMPORTS DEL CARRITO
import { type CartItem, useCart } from '@src/services/cartService'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { windowHeight, windowWidth } from '@src/themes/appConstant'
import { Heart } from '@src/utils/icon'
import images from '@src/utils/images'
import { navigateToHome } from '@src/utils/navigationHelper'
import { Image as ExpoImage } from 'expo-image'
import { LinearGradient } from 'expo-linear-gradient'
import { useEffect, useState } from 'react'
import {
  Alert,
  FlatList,
  Image,
  type ImageSourcePropType,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import styles from './style.css'

interface MyBegProps {
  navigation: {
    navigate: (screen: string) => void
    goBack: () => void
  }
}

// Componente para item del carrito
function CartItemComponent({
  item,
  onUpdateQuantity,
  onRemove,
  onPressItem,
}: {
  item: CartItem
  onUpdateQuantity: (newQuantity: number) => void
  onRemove: () => void
  onPressItem: () => void
}) {
  const { textColorStyle, bgFullStyle, linearColorStyle } = useValues()

  const stockAvailable =
    item.product.stocks?.reduce((total, stock) => {
      if (typeof stock.actual_qty === 'number') return total + stock.actual_qty
      if (
        typeof stock.actual_qty === 'string' &&
        stock.actual_qty.toLowerCase().includes('mayor')
      )
        return total + 20
      return total
    }, 0) || 0
  const productImage = item.product.image || item.product.imagenes?.[0] || null
  const price = item.product.precios?.precio_venta || 0
  const itemTotal = price * item.quantity

  return (
    <LinearGradient
      colors={linearColorStyle}
      style={{
        marginHorizontal: windowHeight(10),
        marginBottom: windowHeight(10),
        borderRadius: windowHeight(8),
        elevation: 1.5,
        padding: 1, // Optional: add small padding to show gradient border if desired, or remove if not needed
      }}
    >
      <TouchableOpacity
        style={{
          backgroundColor: 'white',
          borderRadius: windowHeight(7), // Slightly smaller radius to fit inside
          overflow: 'hidden',
        }}
        onPress={onPressItem}
        activeOpacity={0.9}
      >
        <View style={[external.fd_row]}>
          {/* Imagen del producto */}
          <View
            style={{
              width: windowWidth(100),
              height: windowHeight(100),
              marginRight: windowHeight(12),
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ExpoImage
              source={productImage ? { uri: productImage } : images.placeholder}
              style={{
                width: windowWidth(100),
                height: windowHeight(100),
              }}
              contentFit="cover"
            />
          </View>

          {/* Información del producto */}
          <View style={{ flex: 1, paddingRight: windowHeight(5) }}>
            <Text
              style={[
                commonStyles.titleText19,
                { color: textColorStyle, marginBottom: windowHeight(4) },
              ]}
              numberOfLines={2}
            >
              {item.product.item_name}
            </Text>

            {/* Fila con marca y controles de cantidad */}
            <View style={[external.fd_row, external.ai_center]}>
              {/* Marca */}
              <View style={{ flex: 1 }}>
                {item.product.marca && (
                  <Text
                    style={[
                      commonStyles.subtitleText,
                      { marginBottom: windowHeight(4) },
                    ]}
                  >
                    {item.product.marca}
                  </Text>
                )}
              </View>

              {/* Controles de cantidad */}
              <View style={[external.fd_row, external.ai_center]}>
                <TouchableOpacity
                  style={{
                    backgroundColor: appColors.error,
                    width: windowHeight(27),
                    height: windowHeight(27),
                    borderRadius: windowHeight(16),
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                  onPress={() => onUpdateQuantity(item.quantity - 1)}
                >
                  <Text
                    style={{ color: 'white', fontSize: 18, fontWeight: 'bold' }}
                  >
                    -
                  </Text>
                </TouchableOpacity>

                <View
                  style={{
                    backgroundColor: `${textColorStyle}10`,
                    paddingHorizontal: windowHeight(10),
                    paddingVertical: windowHeight(2),
                    borderRadius: windowHeight(6),
                    marginHorizontal: windowHeight(2),
                    alignItems: 'center',
                  }}
                >
                  <Text
                    style={[
                      commonStyles.titleText19,
                      { color: textColorStyle, fontWeight: 'bold' },
                    ]}
                  >
                    {item.quantity}
                  </Text>
                </View>

                <TouchableOpacity
                  style={{
                    backgroundColor: appColors.primary,
                    width: windowHeight(27),
                    height: windowHeight(27),
                    borderRadius: windowHeight(16),
                    justifyContent: 'center',
                    alignItems: 'center',
                    opacity: item.quantity >= stockAvailable ? 0.5 : 1,
                  }}
                  onPress={() => onUpdateQuantity(item.quantity + 1)}
                  disabled={item.quantity >= stockAvailable}
                >
                  <Text
                    style={{ color: 'white', fontSize: 18, fontWeight: 'bold' }}
                  >
                    +
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Fila con precio y total */}
            <View
              style={[
                external.fd_row,
                external.ai_center,
                external.mt_8,
                { justifyContent: 'space-between', alignItems: 'flex-start' },
              ]}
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
                ${price.toFixed(2)}
              </Text>

              <View style={[external.fd_row, external.ai_center]}>
                <Text
                  style={[
                    commonStyles.titleText19,
                    { color: textColorStyle, fontWeight: 'bold' },
                  ]}
                >
                  ${itemTotal.toFixed(2)}
                </Text>

                <TouchableOpacity
                  onPress={onRemove}
                  style={{ marginLeft: windowHeight(8) }}
                >
                  <Feather name="trash-2" size={20} color={appColors.error} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </LinearGradient>
  )
}

// Componente principal MyBeg
export function MyBeg({ navigation }: MyBegProps) {
  const { isDark, textColorStyle, bgFullStyle, linearColorStyle, t } =
    useValues()
  const {
    items,
    summary,
    favorites,
    updateQuantity,
    removeFromCart,
    clearCart,
    refreshCartStock,
    validateCartStock,
  } = useCart()

  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isValidatingStock, setIsValidatingStock] = useState(false)
  const [showShippingMessage, setShowShippingMessage] = useState(true)

  const darkmode: ImageSourcePropType = isDark ? images.darkBag : images.beg

  useEffect(() => {
    const _backAction = () => {
      navigation.navigate('HomeScreen')
      return true
    }
  }, [navigation])

  // Función para refrescar el carrito
  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      // Crear función wrapper que extrae el producto del response
      const getProductFunction = async (sku: string) => {
        const response = await tfacturaApiService.getProduct(sku)
        return response.message // Extraer solo el producto del response
      }

      await refreshCartStock(getProductFunction)
    } catch (error) {
      console.error('Error refreshing cart:', error)
    } finally {
      setIsRefreshing(false)
    }
  }

  // Función para limpiar carrito
  const _handleClearCart = () => {
    Alert.alert('Limpiar carrito', '¿Eliminar todos los productos?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Limpiar',
        style: 'destructive',
        onPress: async () => {
          await clearCart()
          Alert.alert('✅', 'Carrito limpiado')
        },
      },
    ])
  }

  // Función para actualizar cantidad
  const handleUpdateQuantity = async (
    productSku: string,
    newQuantity: number,
  ) => {
    const result = await updateQuantity(productSku, newQuantity)
    if (!result.success) {
      Alert.alert('Error', result.message)
    }
  }

  // Función para remover item
  const handleRemoveItem = async (productSku: string, productName: string) => {
    Alert.alert('Eliminar producto', `¿Eliminar ${productName}?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          await removeFromCart(productSku)
        },
      },
    ])
  }

  // Función para proceder al checkout
  const handleCheckout = async () => {
    setIsValidatingStock(true)

    try {
      const validation = await validateCartStock()

      if (!validation.valid) {
        Alert.alert('Stock insuficiente', validation.errors.join('\n'), [
          { text: 'OK', style: 'cancel' },
          { text: 'Actualizar', onPress: handleRefresh },
        ])
        return
      }

      navigation.navigate('CheckoutScreen')
    } catch (_error) {
      Alert.alert('Error', 'No se pudo validar el stock')
    } finally {
      setIsValidatingStock(false)
    }
  }

  // Función para ir al detalle del producto
  const handleItemPress = (productSku: string) => {
    // @ts-ignore
    navigation.navigate('ProductDetailOne', { productId: productSku, id: productSku })
  }

  // Si el carrito está vacío
  if (items.length === 0) {
    return (
      <View
        style={[commonStyles.commonContainer, { backgroundColor: 'white' }]}
      >
        <View style={[styles.container]}>
          <View style={[external.ai_center, external.js_center]}>
            <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
              Mi carrito
            </Text>
          </View>

          <View style={[external.mh_20]}>
            <TouchableOpacity
              onPress={() => navigation.navigate('MyWhishList')}
            >
              <Heart color={favorites.length > 0 ? '#FF4444' : undefined} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.flexView}>
          <View>
            <Image style={styles.imgStyle} source={darkmode} />
            <Text style={[styles.bagIsEmptyText, { color: textColorStyle }]}>
              {t('transData.bagIsEmpty')}
            </Text>
            <Text style={styles.bagisEmptySomething}>
              {t('transData.bagIsEmptySomething')}
            </Text>
          </View>
          <View style={{ width: '100%' }}>
            <NavigationButton
              title={t('transData.startShopping')}
              backgroundColor={appColors.primary}
              color="white"
              onPress={() => navigateToHome(navigation)}
            />
          </View>
        </View>
      </View>
    )
  }

  // Carrito con productos
  return (
    <View
      style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}
    >
      {/* Header */}
      <View style={[styles.container]}>
        <View style={[external.fd_row, external.ai_center, external.js_center]}>
          <Text
            style={[
              commonStyles.titleText19,
              external.ti_center,
              { color: textColorStyle },
            ]}
          >
            Mi Carrito
          </Text>
          <View
            style={{
              backgroundColor: appColors.primary,
              paddingHorizontal: 8,
              paddingVertical: 2,
              borderRadius: 12,
              marginLeft: 8,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Text style={{ color: 'white', fontSize: 12, fontWeight: 'bold' }}>
              {summary.totalItems}
            </Text>
          </View>
        </View>

        <View style={[external.fd_row]}>
          <TouchableOpacity
            onPress={() => navigation.navigate('MyWhishList')}
            activeOpacity={0.7}
            style={{ padding: 10 }}
          >
            <Heart color={favorites.length > 0 ? '#FF4444' : undefined} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Mensaje de Envío Gratis */}
      {showShippingMessage && summary.subtotal > 0 && (
        <View
          style={{
            marginHorizontal: windowHeight(10),
            marginBottom: windowHeight(8),
          }}
        >
          {summary.subtotal < 300 ? (
            <View
              style={{
                backgroundColor: '#FFF3CD',
                borderRadius: 8,
                borderLeftWidth: 4,
                borderLeftColor: '#F0AD4E',
                paddingHorizontal: windowWidth(10),
                paddingVertical: windowHeight(8),
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Text
                style={[
                  commonStyles.subtitleText,
                  {
                    color: '#856404',
                    flex: 1,
                    marginRight: 10,
                    fontSize: 14,
                  },
                ]}
              >
                Agrega ${(300 - summary.subtotal).toFixed(2)} más para obtener
                envío gratis
              </Text>
              <TouchableOpacity
                onPress={() => setShowShippingMessage(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Feather name="x" size={18} color="#856404" />
              </TouchableOpacity>
            </View>
          ) : (
            <View
              style={{
                backgroundColor: '#D4F6D4',
                borderRadius: 8,
                borderLeftWidth: 4,
                borderLeftColor: appColors.primary,
                paddingHorizontal: windowWidth(10),
                paddingVertical: windowHeight(8),
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Text
                style={[
                  commonStyles.subtitleText,
                  {
                    color: '#155724',
                    flex: 1,
                    marginRight: 10,
                    fontSize: 12,
                  },
                ]}
              >
                🎉 ¡Felicidades! Tienes envío gratis
              </Text>
              <TouchableOpacity
                onPress={() => setShowShippingMessage(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Feather name="x" size={18} color="#155724" />
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {/* Lista de productos */}
      <FlatList
        data={items}
        renderItem={({ item }) => (
          <CartItemComponent
            item={item}
            onUpdateQuantity={newQuantity =>
              handleUpdateQuantity(item.product.name, newQuantity)
            }
            onRemove={() =>
              handleRemoveItem(item.product.name, item.product.item_name)
            }
            onPressItem={() => handleItemPress(item.product.name)}
          />
        )}
        keyExtractor={(item, index) =>
          `cart-item-${item.product.name}-${index}`
        }
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[appColors.primary]}
            tintColor={appColors.primary}
          />
        }
      />

      {/* Footer con resumen */}
      <View
        style={{
          position: 'static',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: '#fff',
          paddingHorizontal: windowHeight(20),
          paddingVertical: windowHeight(8),
        }}
      >
        {/* Resumen */}
        <View style={{ marginBottom: windowHeight(8) }}>
          <View
            style={[
              external.fd_row,
              { justifyContent: 'space-between', alignItems: 'center' },
            ]}
          >
            {/* <View style={[external.fd_row]}>
              <Text
                style={[commonStyles.subtitleText, { color: textColorStyle }]}
              >
                Subtotal:
              </Text>
              <Text
                style={[commonStyles.subtitleText, { color: textColorStyle }]}
              >
                ${summary.subtotal.toFixed(2)}
              </Text>
            </View> */}

            <View style={[external.fd_row]}>
              <Text
                style={[commonStyles.titleText19, { color: textColorStyle }]}
              >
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
                {/* ${summary.total.toFixed(2)} */}$
                {summary.subtotal.toFixed(2)}
              </Text>
            </View>
          </View>

          {/* <View style={[external.fd_row]}>
            <Text
              style={[commonStyles.subtitleText, { color: textColorStyle }]}
            >
              Envío:
            </Text>
            <Text
              style={[commonStyles.subtitleText, { color: textColorStyle }]}
            >
              {summary.shipping === 0
                ? 'Gratis'
                : `$${summary.shipping.toFixed(2)} (mayor a $300 envío gratis)`}
            </Text>
          </View> */}
        </View>

        {/* Botones */}
        <View style={[external.fd_row]}>
          <TouchableOpacity
            style={{
              backgroundColor: appColors.secondary,
              flex: 1,
              marginRight: windowHeight(3),
              paddingVertical: windowHeight(10),
              borderRadius: windowHeight(8),
              alignItems: 'center',
            }}
            onPress={() => navigateToHome(navigation)}
          >
            <Text style={[commonStyles.titleText19, { color: 'white' }]}>
              Seguir comprando
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              backgroundColor: isValidatingStock
                ? `${appColors.primary}70`
                : appColors.primary,
              flex: 1,
              marginLeft: windowHeight(3),
              paddingVertical: windowHeight(10),
              borderRadius: windowHeight(8),
              alignItems: 'center',
            }}
            onPress={handleCheckout}
            disabled={isValidatingStock}
          >
            <Text
              style={[
                commonStyles.titleText19,
                {
                  color: 'white',
                  fontWeight: 'bold',
                },
              ]}
            >
              {isValidatingStock ? 'Validando...' : 'Pagar'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  )
}
