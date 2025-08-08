// src/screens/emptyScreen/myBeg/index.tsx - VERSIÓN COMPLETA Y SIMPLE
import { Image, ImageSourcePropType, Text, View, FlatList, TouchableOpacity, Alert, RefreshControl } from 'react-native'
import React, { FC, useEffect, useState } from 'react'
import { Heart, Notification } from '@src/utils/icon'
import { external } from '@src/style/external.css'
import { commonStyles } from '@src/style/commonStyle.css'
import images from '@src/utils/images'
import appColors from '@src/themes/appColors'
import { NavigationButton, IconBackground } from '@src/commonComponents'
import styles from './style.css'
import { useValues } from '@App'
import { LinearGradient } from 'expo-linear-gradient'
import { windowHeight, windowWidth } from '@src/themes/appConstant'

// IMPORTS DEL CARRITO
import { useCart, CartItem } from '@src/services/cartService'
import { tfacturaApiService } from '@src/services/api'
import { Cart } from '@src/assets/icons/cart'
import { Image as ExpoImage } from 'expo-image'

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
  onRemove 
}: { 
  item: CartItem
  onUpdateQuantity: (newQuantity: number) => void
  onRemove: () => void 
}) {
  const { textColorStyle, bgFullStyle, linearColorStyle } = useValues()
  
  const stockAvailable = item.product.stocks?.reduce((total, stock) => total + stock.actual_qty, 0) || 0
  const productImage = item.product.image || item.product.imagenes?.[0] || null
  const price = item.product.precios?.precio_a || 0
  const itemTotal = price * item.quantity

  return (
    <LinearGradient
      colors={linearColorStyle}
      style={{
        marginHorizontal: windowHeight(20),
        marginBottom: windowHeight(15),
        borderRadius: windowHeight(12),
        elevation: 1.5,
        padding: 1,
      }}
    >
      <View style={{
        backgroundColor: bgFullStyle,
        borderRadius: windowHeight(12),
        padding: windowHeight(15),
      }}>
        <View style={[external.fd_row]}>
          {/* Imagen del producto */}
          <View style={{
            width: windowWidth(80),
            height: windowHeight(80),
            borderRadius: windowHeight(8),
            backgroundColor: textColorStyle + '10',
            marginRight: windowHeight(12),
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <ExpoImage
              source={productImage ? { uri: productImage } : images.placeholder}
              style={{ 
                width: windowWidth(70), 
                height: windowHeight(70), 
                borderRadius: windowHeight(8) 
              }}
              contentFit="cover"
            />
          </View>

          {/* Información del producto */}
          <View style={{ flex: 1 }}>
            <Text style={[
              commonStyles.titleText19,
              { color: textColorStyle, marginBottom: windowHeight(4) }
            ]} numberOfLines={2}>
              {item.product.item_name}
            </Text>

            {item.product.marca && (
              <Text style={[
                commonStyles.subtitleText,
                { marginBottom: windowHeight(4) }
              ]}>
                {item.product.marca}
              </Text>
            )}

            <Text style={[
              commonStyles.titleText19,
              { 
                color: appColors.primary, 
                fontWeight: 'bold', 
                marginBottom: windowHeight(8) 
              }
            ]}>
              ${price.toFixed(2)} c/u
            </Text>

            {/* Stock disponible */}
            <View style={{
              backgroundColor: stockAvailable > 0 ? '#E8F5E8' : '#FFEBEE',
              paddingHorizontal: windowHeight(8),
              paddingVertical: windowHeight(4),
              borderRadius: windowHeight(4),
              alignSelf: 'flex-start',
            }}>
              <Text style={[
                commonStyles.subtitleText,
                { 
                  color: stockAvailable > 0 ? appColors.success : appColors.error,
                  fontSize: 12,
                  fontWeight: 'bold'
                }
              ]}>
                Stock: {stockAvailable}
              </Text>
            </View>
          </View>
        </View>

        {/* Controles de cantidad y total */}
        <View style={[external.fd_row, external.jc_sb, external.ai_center, external.mt_15]}>
          {/* Controles de cantidad */}
          <View style={[external.fd_row, external.ai_center]}>
            <TouchableOpacity
              style={{
                backgroundColor: appColors.error,
                width: windowHeight(32),
                height: windowHeight(32),
                borderRadius: windowHeight(16),
                justifyContent: 'center',
                alignItems: 'center',
              }}
              onPress={() => onUpdateQuantity(item.quantity - 1)}
            >
              <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold' }}>-</Text>
            </TouchableOpacity>

            <View style={{
              backgroundColor: textColorStyle + '10',
              paddingHorizontal: windowHeight(16),
              paddingVertical: windowHeight(8),
              borderRadius: windowHeight(6),
              marginHorizontal: windowHeight(12),
              minWidth: windowWidth(50),
              alignItems: 'center',
            }}>
              <Text style={[
                commonStyles.titleText19,
                { color: textColorStyle, fontWeight: 'bold' }
              ]}>
                {item.quantity}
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
                opacity: item.quantity >= stockAvailable ? 0.5 : 1,
              }}
              onPress={() => onUpdateQuantity(item.quantity + 1)}
              disabled={item.quantity >= stockAvailable}
            >
              <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold' }}>+</Text>
            </TouchableOpacity>
          </View>

          {/* Total del item */}
          <View style={[external.ai_end]}>
            <Text style={[
              commonStyles.titleText19,
              { color: textColorStyle, fontWeight: 'bold' }
            ]}>
              ${itemTotal.toFixed(2)}
            </Text>
            
            <TouchableOpacity
              style={{ marginTop: windowHeight(4), padding: windowHeight(4) }}
              onPress={onRemove}
            >
              <Text style={[
                commonStyles.subtitleText,
                { color: appColors.error, fontSize: 12 }
              ]}>
                Eliminar
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </LinearGradient>
  )
}

// Componente principal MyBeg
export function MyBeg({ navigation }: MyBegProps) {
  const { isDark, textColorStyle, bgFullStyle, linearColorStyle, t } = useValues()
  const { 
    items, 
    summary, 
    updateQuantity, 
    removeFromCart, 
    clearCart,
    refreshCartStock,
    validateCartStock 
  } = useCart()

  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isValidatingStock, setIsValidatingStock] = useState(false)

  const darkmode: ImageSourcePropType = isDark ? images.darkBag : images.beg

  useEffect(() => {
    const backAction = () => {
      navigation.navigate('HomeScreen')
      return true
    }
  }, [navigation])

  // Función para refrescar el carrito
  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await refreshCartStock(tfacturaApiService.getProduct.bind(tfacturaApiService))
    } catch (error) {
      console.error('Error refreshing cart:', error)
    } finally {
      setIsRefreshing(false)
    }
  }

  // Función para limpiar carrito
  const handleClearCart = () => {
    Alert.alert(
      'Limpiar carrito',
      '¿Eliminar todos los productos?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpiar',
          style: 'destructive',
          onPress: async () => {
            await clearCart()
            Alert.alert('✅', 'Carrito limpiado')
          },
        },
      ]
    )
  }

  // Función para actualizar cantidad
  const handleUpdateQuantity = async (productSku: string, newQuantity: number) => {
    const result = await updateQuantity(productSku, newQuantity)
    if (!result.success) {
      Alert.alert('Error', result.message)
    }
  }

  // Función para remover item
  const handleRemoveItem = async (productSku: string, productName: string) => {
    Alert.alert(
      'Eliminar producto',
      `¿Eliminar ${productName}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Eliminar', 
          style: 'destructive',
          onPress: async () => {
            await removeFromCart(productSku)
          }
        }
      ]
    )
  }

  // Función para proceder al checkout
  const handleCheckout = async () => {
    setIsValidatingStock(true)
    
    try {
      const validation = await validateCartStock()
      
      if (!validation.valid) {
        Alert.alert(
          'Stock insuficiente',
          validation.errors.join('\n'),
          [
            { text: 'OK', style: 'cancel' },
            { text: 'Actualizar', onPress: handleRefresh }
          ]
        )
        return
      }

      navigation.navigate('CheckoutScreen')
      
    } catch (error) {
      Alert.alert('Error', 'No se pudo validar el stock')
    } finally {
      setIsValidatingStock(false)
    }
  }

  // Si el carrito está vacío
  if (items.length === 0) {
    return (
      <View style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}>
        <View style={[styles.container]}>
          <View style={[external.ai_center, external.js_center, external.as_center]}>
            <Text style={[
              commonStyles.titleText19,
              external.ti_center,
              { color: textColorStyle, marginLeft: '30%' },
            ]}>
              {t('transData.myBeg')}
            </Text>
          </View>

          <View style={[external.mh_20]}>
            <IconBackground
              value={<Heart />}
              onPress={() => navigation.navigate('MyWhishList')}
            />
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
              onPress={() => navigation.navigate('DrawerScreen')}
            />
          </View>
        </View>
      </View>
    )
  }

  // Carrito con productos
  return (
    <View style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}>
      {/* Header */}
      <View style={[styles.container]}>
        <View style={[external.ai_center, external.js_center, external.as_center]}>
          <Text style={[
            commonStyles.titleText19,
            external.ti_center,
            { color: textColorStyle, marginLeft: '20%' },
          ]}>
            Mi Carrito ({summary.totalItems})
          </Text>
        </View>

        <View style={[external.mh_20, external.fd_row]}>
          <IconBackground
            value={<Heart />}
            onPress={() => navigation.navigate('MyWhishList')}
            style={{ marginRight: windowHeight(10) }}
          />
          
          <TouchableOpacity
            style={{
              backgroundColor: textColorStyle + '20',
              padding: windowHeight(8),
              borderRadius: windowHeight(20),
            }}
            onPress={handleRefresh}
          >
            <Text style={{ 
              color: appColors.primary, 
              fontSize: 12, 
              fontWeight: 'bold'
            }}>
              🔄
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Header del carrito */}
      <View style={[external.mh_20, external.mt_10]}>
        <View style={[external.fd_row, external.jc_sb, external.ai_center]}>
          <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
            Productos ({summary.totalItems})
          </Text>
          
          {items.length > 0 && (
            <TouchableOpacity
              style={{
                backgroundColor: appColors.error,
                paddingHorizontal: windowHeight(12),
                paddingVertical: windowHeight(6),
                borderRadius: windowHeight(6),
              }}
              onPress={handleClearCart}
            >
              <Text style={{ 
                color: 'white', 
                fontSize: 12, 
                fontWeight: 'bold' 
              }}>
                Limpiar
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Lista de productos */}
      <FlatList
        data={items}
        renderItem={({ item }) => (
          <CartItemComponent
            item={item}
            onUpdateQuantity={(newQuantity) => handleUpdateQuantity(item.product.name, newQuantity)}
            onRemove={() => handleRemoveItem(item.product.name, item.product.item_name)}
          />
        )}
        keyExtractor={(item, index) => `cart-item-${item.product.name}-${index}`}
        contentContainerStyle={{ paddingBottom: windowHeight(120) }}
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
      <View style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: bgFullStyle,
        borderTopWidth: 1,
        borderTopColor: textColorStyle + '20',
        paddingHorizontal: windowHeight(20),
        paddingVertical: windowHeight(15),
      }}>
        {/* Resumen */}
        <View style={{ marginBottom: windowHeight(15) }}>
          <View style={[external.fd_row, external.jc_sb, { marginBottom: windowHeight(5) }]}>
            <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
              Subtotal:
            </Text>
            <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
              ${summary.subtotal.toFixed(2)}
            </Text>
          </View>

          <View style={[external.fd_row, external.jc_sb, { marginBottom: windowHeight(5) }]}>
            <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
              Envío:
            </Text>
            <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
              {summary.shipping === 0 ? 'Gratis' : `$${summary.shipping.toFixed(2)}`}
            </Text>
          </View>

          <View style={{
            height: 1,
            backgroundColor: textColorStyle + '20',
            marginVertical: windowHeight(8),
          }} />

          <View style={[external.fd_row, external.jc_sb]}>
            <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
              Total:
            </Text>
            <Text style={[commonStyles.titleText19, { 
              color: appColors.primary, 
              fontWeight: 'bold' 
            }]}>
              ${summary.total.toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Botones */}
        <View style={[external.fd_row, external.jc_sb]}>
          <TouchableOpacity
            style={{
              backgroundColor: textColorStyle + '20',
              flex: 1,
              marginRight: windowHeight(10),
              paddingVertical: windowHeight(15),
              borderRadius: windowHeight(8),
              alignItems: 'center',
            }}
            onPress={() => navigation.navigate('CategoryScreen')}
          >
            <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
              Seguir comprando
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              backgroundColor: isValidatingStock ? appColors.primary + '70' : appColors.primary,
              flex: 1,
              marginLeft: windowHeight(10),
              paddingVertical: windowHeight(15),
              borderRadius: windowHeight(8),
              alignItems: 'center',
            }}
            onPress={handleCheckout}
            disabled={isValidatingStock}
          >
            <Text style={[commonStyles.titleText19, { 
              color: 'white',
              fontWeight: 'bold',
            }]}>
              {isValidatingStock ? 'Validando...' : 'Checkout'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  )
}