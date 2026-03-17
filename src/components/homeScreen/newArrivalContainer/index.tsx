import { useNavigation } from '@react-navigation/native'
import { Cart } from '@src/assets/icons/cart'
import { HeadingCategory } from '@src/commonComponents'
import { useValues } from '@src/context/valuesContext'
import { tfacturaApiService } from '@src/services/api'
import { useCart } from '@src/services/cartService'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { windowHeight } from '@src/themes/appConstant'
import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import {
  Alert,
  Image,
  type ImageSourcePropType,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import styles from './styles.css'

interface NewArrivalContainerProps {
  data: Array<{
    img: ImageSourcePropType
    title: string
    subtitle: string
    rating: number
    price: number
    underlinePrice: number
    name?: string
    id?: string
    showCartButton?: boolean
    product?: any
  }>
  value: string
  show: boolean
  marginTop?: number
  itemMarginTop?: number
  containerPaddingVertical?: number
}

export function NewArrivalContainer({
  data,
  value,
  show,
  marginTop,
  itemMarginTop,
  containerPaddingVertical,
}: NewArrivalContainerProps) {
  const {
    textColorStyle,
    isDark,
    textRTLStyle,
    viewRTLStyle,
    t,
    currSymbol,
    currPrice,
  } = useValues()
  const navigation = useNavigation<any>()
  const { addToCart, isInCart, getItemQuantity } = useCart()

  const colors = isDark
    ? (['#3D3F45', '#45474B', '#2A2C32'] as const)
    : ([appColors.screenBg, appColors.screenBg] as const)

  const cardBgColors = isDark
    ? (['#2B2D33', '#2B2D33'] as const)
    : (['#FFFFFF', '#FFFFFF'] as const)

  const renderItem = (item: {
    img: ImageSourcePropType
    title: string
    subtitle: string
    rating: number
    price: number
    underlinePrice: number
    name?: string
    id?: string
    showCartButton?: boolean
  }) => {
    // Calcular porcentaje de descuento
    const descuento =
      item.underlinePrice > item.price
        ? Math.round(
          ((item.underlinePrice - item.price) / item.underlinePrice) * 100,
        )
        : 0

    return (
      <TouchableOpacity
        onPress={() => {
          const productId = item.name || item.id || item.title
          console.log('🚀 NewArrivalContainer navigating with:', productId)
          navigation.navigate('ProductDetailOne', {
            productId: productId,
            id: productId,
          })
        }}
        activeOpacity={0.9}
      >
        <LinearGradient
          start={{ x: 0.0, y: 0.0 }}
          end={{ x: 0.0, y: 1.0 }}
          colors={colors}
          style={[
            styles.container,
            { shadowColor: appColors.shadowColor },
            { flexDirection: viewRTLStyle },
            itemMarginTop !== undefined ? { marginTop: itemMarginTop } : null,
          ]}
        >
          <LinearGradient
            start={{ x: 0.0, y: 0.0 }}
            end={{ x: 0.0, y: 1.0 }}
            colors={cardBgColors}
            style={[
              styles.menuItemContent,
              { flexDirection: viewRTLStyle },
              containerPaddingVertical !== undefined
                ? { paddingVertical: containerPaddingVertical }
                : null,
            ]}
          >
            <View style={[styles.imageContainer]}>
              <Image style={styles.image} source={item.img} />
              {descuento > 0 && (
                <View
                  style={{
                    position: 'absolute',
                    top: 5,
                    left: 5,
                    backgroundColor: '#FF5252',
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                    borderRadius: 4,
                  }}
                >
                  <Text
                    style={{ color: 'white', fontSize: 10, fontWeight: 'bold' }}
                  >
                    -{descuento}%
                  </Text>
                </View>
              )}
            </View>
            <View style={styles.textContainer}>
              <View
                style={[
                  styles.ratingContainer,
                  { flexDirection: viewRTLStyle },
                ]}
              >
                <Text
                  numberOfLines={3}
                  style={[
                    styles.title,
                    { color: textColorStyle },
                    { textAlign: textRTLStyle },
                  ]}
                >
                  {t(item.title)}
                </Text>
              </View>
              <Text style={[styles.subtitle, { textAlign: textRTLStyle }]}>
                {t(item.subtitle)}
              </Text>
              <View
                style={[styles.priceContainer, { flexDirection: viewRTLStyle }]}
              >
                <View
                  style={[
                    external.fd_row,
                    external.ai_center,
                    { width: '95%' },
                    { flexDirection: viewRTLStyle },
                  ]}
                >
                  <Text style={[styles.price, { color: '#1976D2' }]}>
                    {currSymbol}
                    {(currPrice * item.price).toFixed(2)}
                  </Text>
                  <Text style={[styles.underlinePrice]}>
                    {currSymbol}
                    {(currPrice * item.underlinePrice).toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
            {/* Botón de agregar al carrito */}
            {item.showCartButton && (
              <TouchableOpacity
                style={{
                  position: 'absolute',
                  bottom: 20,
                  right: 30,
                  backgroundColor: isInCart(item.name || item.id || '')
                    ? '#00BCD4'
                    : '#1196d4',
                  borderRadius: 15,
                  width: 40,
                  height: 40,
                  justifyContent: 'center',
                  alignItems: 'center',
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.25,
                  shadowRadius: 3.84,
                  elevation: 5,
                  borderWidth: isInCart(item.name || item.id || '') ? 2 : 0,
                  borderColor: isInCart(item.name || item.id || '')
                    ? '#ffffff'
                    : 'transparent',
                }}
                onPress={async e => {
                  e.stopPropagation()

                  const productSku = item.name || item.id
                  if (!productSku) {
                    Alert.alert('Error', 'Producto no válido')
                    return
                  }

                  try {
                    // Si ya está en el carrito, mostrar cantidad
                    if (isInCart(productSku)) {
                      const quantity = getItemQuantity(productSku)
                      Alert.alert(
                        '🛒 Ya en el carrito',
                        `Este producto ya está en tu carrito (${quantity} ${quantity === 1 ? 'unidad' : 'unidades'})`,
                        [
                          { text: 'OK', style: 'cancel' },
                          {
                            text: 'Ver carrito',
                            onPress: () => navigation.navigate('MyBeg'),
                          },
                        ],
                      )
                      return
                    }

                    // Obtener producto completo desde la API
                    const productResponse =
                      await tfacturaApiService.getProduct(productSku)
                    const product = productResponse.message

                    if (!product) {
                      Alert.alert(
                        'Error',
                        'No se pudo obtener la información del producto',
                      )
                      return
                    }

                    // Verificar stock
                    const stockAvailable =
                      product.stocks?.reduce(
                        (total, stock) => total + stock.actual_qty,
                        0,
                      ) || 0
                    if (stockAvailable <= 0) {
                      Alert.alert(
                        '😕 Sin stock',
                        'Este producto no tiene stock disponible',
                      )
                      return
                    }

                    // Agregar al carrito
                    const result = await addToCart(product, 1)

                    if (result.success) {
                      Alert.alert(
                        '✅ ¡Agregado al carrito!',
                        `${product.item_name} se agregó correctamente al carrito`,
                        [
                          { text: 'Continuar', style: 'cancel' },
                          {
                            text: 'Ver carrito',
                            onPress: () => navigation.navigate('MyBeg'),
                          },
                        ],
                      )
                    } else {
                      Alert.alert('❌ Error', result.message)
                    }
                  } catch (error) {
                    console.error('Error agregando al carrito:', error)
                    Alert.alert(
                      '❌ Error',
                      'No se pudo agregar el producto al carrito',
                    )
                  }
                }}
              >
                {isInCart(item.name || item.id || '') ? (
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Cart color="white" />
                    <View
                      style={{
                        position: 'absolute',
                        top: -2,
                        right: -2,
                        backgroundColor: '#FF4444',
                        borderRadius: 6,
                        width: 12,
                        height: 12,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
                      <Text
                        style={{
                          color: 'white',
                          fontSize: 8,
                          fontWeight: 'bold',
                          lineHeight: 10,
                        }}
                      >
                        {getItemQuantity(item.name || item.id || '')}
                      </Text>
                    </View>
                  </View>
                ) : (
                  <Cart color="white" />
                )}
              </TouchableOpacity>
            )}
          </LinearGradient>
        </LinearGradient>
      </TouchableOpacity>
    )
  }



  return (
    <View style={styles.newArrivalContainer}>
      {show && (
        <View style={{ marginTop: marginTop !== undefined ? marginTop : windowHeight(14) }}>
          <HeadingCategory value={value} seeall={t('transData.seeAll')} />
        </View>
      )}
      <View>
        {data.map((item, index) => (
          <React.Fragment key={index}>{renderItem(item)}</React.Fragment>
        ))}
      </View>
    </View>
  )
}
