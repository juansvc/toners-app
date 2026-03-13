// PRODUCT PAGE BOTTOM

import { Feather } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { Cart } from '@src/assets/icons/cart'
// 🔧 FIX: Importar componentes del carrito desde la ubicación correcta
import {
  CartButton,
  FavoriteButton,
  useCart,
} from '@src/components/cartComponents'
import { NewArrivalBigContainer } from '@src/components/homeScreenTwo/newArrivalTwoContainer'
import { DiferidoModal } from '@src/components/productDetail/DiferidoModal'
// Importar componentes existentes
import { SliderDetails } from '@src/components/productDetail/productOne/sliderDetails'
import { useValues } from '@src/context/valuesContext'
import { tfacturaApiService } from '@src/services/api'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import { navigateToCart } from '@src/utils/navigationHelper'
import { useQuery } from '@tanstack/react-query'
import { BlurView } from 'expo-blur'
import * as Clipboard from 'expo-clipboard'
import { usePostHog } from 'posthog-react-native'
import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'

// Crear componentes fallback simples para los que faltan
const InfoContainer = () => {
  const { textColorStyle } = useValues()
  return (
    <View style={[external.mt_15]}>
      <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
        Información del Producto
      </Text>
    </View>
  )
}

const DescriptionText = ({ product }: { product?: any }) => {
  const { textColorStyle } = useValues()
  return (
    <View style={[external.mt_10]}>
      <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
        {product?.description ||
          'Descripción del producto disponible próximamente'}
      </Text>
    </View>
  )
}

const DetailsTextContainer = ({ product }: { product?: any }) => {
  const { textColorStyle } = useValues()
  return (
    <View style={[external.mt_10]}>
      <Text style={[commonStyles.titleText19, { color: textColorStyle }]}>
        Detalles del Producto
      </Text>
      {product && (
        <View style={[external.mt_5]}>
          {product.marca && (
            <Text
              style={[
                commonStyles.subtitleText,
                { color: textColorStyle, marginTop: 5 },
              ]}
            >
              Marca: {product.marca}
            </Text>
          )}
          {product.item_group && (
            <Text
              style={[
                commonStyles.subtitleText,
                { color: textColorStyle, marginTop: 5 },
              ]}
            >
              Categoría: {product.item_group}
            </Text>
          )}
          {product.uom && (
            <Text
              style={[
                commonStyles.subtitleText,
                { color: textColorStyle, marginTop: 5 },
              ]}
            >
              Unidad: {product.uom}
            </Text>
          )}
        </View>
      )}
    </View>
  )
}

const _IconProduct = () => <View style={[external.mt_10]} />

// Helper para parsear cantidad de stock
const parseStockQty = (qty: number | string): number => {
  if (typeof qty === 'number') return qty
  if (typeof qty === 'string' && qty.toLowerCase().includes('mayor')) return 20
  return 0
}

// COMPONENTE PRINCIPAL ACTUALIZADO
export function ProductDetailOne({ route }: { route: any }) {
  console.log('📱 ProductDetailOne received params:', {
    route: route?.params,
    productId: route?.params?.productId,
    id: route?.params?.id,
  })
  const navigation = useNavigation()
  const { bgFullStyle, textColorStyle, iconColorStyle, viewRTLStyle, isDark } =
    useValues()

  // Obtener el SKU del producto desde los parámetros de navegación
  const productSku = route?.params?.productId || route?.params?.id

  // Estados del carrito
  const {
    addToCart,
    isInCart,
    getItemQuantity,
    summary,
    isFavorite,
    addToFavorites,
    removeFromFavorites,
  } = useCart()

  const posthog = usePostHog()

  // Estado para el modal de diferido
  const [showDiferidoModal, setShowDiferidoModal] = useState(false)

  const copyToClipboard = async (textToCopy: string) => {
    await Clipboard.setStringAsync(textToCopy)
    Alert.alert('Copiado', 'SKU copiado al portapapeles', [{ text: 'OK' }], {
      cancelable: true,
    })
  }

  // Query para obtener el producto desde la API
  const {
    data: productResponse,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['product', productSku],
    queryFn: () => tfacturaApiService.getProduct(productSku),
    enabled: !!productSku,
    retry: 2,
    staleTime: 1000 * 60 * 5, // 5 minutos
  })

  const product = productResponse?.message
  // FIX: Usar helper para calcular stock total
  const stockAvailable =
    product?.stocks?.reduce(
      (total, stock) => total + parseStockQty(stock.actual_qty),
      0,
    ) || 0

  const currentQuantity = getItemQuantity(productSku)
  const isProductInCart = isInCart(productSku)
  const isProductFavorite = isFavorite(productSku)

  // Query para obtener productos relacionados
  const { data: relatedProducts, isLoading: isLoadingRelated } = useQuery({
    queryKey: ['relatedProducts', productSku],
    queryFn: async () => {
      if (!product) return []
      return tfacturaApiService.getRelatedProducts(product, 5)
    },
    enabled: !!product, // Solo ejecutar cuando tenemos el producto
    staleTime: 2000 * 60 * 10, // 20 minutos
  })

  // Track product view when product data is available
  useEffect(() => {
    if (product) {
      posthog.capture('product_viewed', {
        product_sku: product.name,
        product_name: product.item_name,
        product_category: product.item_group,
        product_brand: product.marca,
        product_price: product.precios?.precio_venta,
      })
    }
  }, [product?.name, product, posthog])

  // Función para regresar
  const back = () => {
    console.log('🔙 ProductDetailOne back() function called')
    try {
      if (navigation.canGoBack()) {
        console.log('🔙 Can go back - calling navigation.goBack()')
        navigation.goBack()
      } else {
        console.log('🔙 Cannot go back - navigating to Home')
        navigation.navigate('HomeScreen' as never)
      }
    } catch (error) {
      console.error('🔙 Navigation error:', error)
    }
  }

  // Función para agregar al carrito
  const _handleAddToCart = async () => {
    if (!product) {
      Alert.alert('Error', 'Producto no disponible')
      return
    }

    const result = await addToCart(product, 1)

    if (result.success) {
      Alert.alert('✅ ¡Agregado al carrito!', result.message, [
        { text: 'Seguir comprando', style: 'cancel' },
        {
          text: 'Ver carrito',
          onPress: () => navigation.navigate('MyBeg' as never),
        },
      ])
    } else {
      Alert.alert('❌ Error', result.message, [{ text: 'OK' }])
    }
  }

  // Función para comprar ahora
  const handleBuyNow = async () => {
    if (!product) {
      Alert.alert('Error', 'Producto no disponible')
      return
    }

    if (stockAvailable <= 0) {
      Alert.alert('Sin stock', 'Este producto no está disponible')
      return
    }

    // Si no está en el carrito, agregarlo
    if (!isProductInCart) {
      const result = await addToCart(product, 1)
      if (!result.success) {
        Alert.alert('Error', result.message)
        return
      }
      posthog.capture('product_added_to_cart', {
        product_sku: product.name,
        product_name: product.item_name,
        product_category: product.item_group,
        product_brand: product.marca,
        product_price: product.precios?.precio_venta,
        quantity: 1,
        source: 'buy_now',
      })
    }

    // Navegar directamente al checkout
    navigation.navigate('CheckoutScreen' as never)
  }

  // Función para toggle favoritos
  const _handleToggleFavorite = async () => {
    if (!product) return

    if (isProductFavorite) {
      await removeFromFavorites(product.name)
    } else {
      await addToFavorites(product.name)
      posthog.capture('product_added_to_wishlist', {
        product_sku: product.name,
        product_name: product.item_name,
        product_category: product.item_group,
        product_brand: product.marca,
        product_price: product.precios?.precio_venta,
      })
    }
  }

  // Pantalla de carga
  if (isLoading) {
    return (
      <View
        style={[
          commonStyles.commonContainer,
          {
            backgroundColor: bgFullStyle,
            justifyContent: 'center',
            alignItems: 'center',
          },
        ]}
      >
        <ActivityIndicator size="large" color="#1196d4" />
        <Text
          style={[
            commonStyles.subtitleText,
            {
              color: textColorStyle,
              marginTop: 16,
            },
          ]}
        >
          Cargando producto...
        </Text>
      </View>
    )
  }

  // Pantalla de error
  if (error || !product) {
    return (
      <View
        style={[
          commonStyles.commonContainer,
          {
            backgroundColor: bgFullStyle,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 20,
          },
        ]}
      >
        <Text
          style={[
            commonStyles.titleText19,
            {
              color: textColorStyle,
              textAlign: 'center',
              marginBottom: 16,
            },
          ]}
        >
          ❌ Producto no encontrado
        </Text>
        <Text
          style={[
            commonStyles.subtitleText,
            {
              color: textColorStyle,
              textAlign: 'center',
              marginBottom: 24,
            },
          ]}
        >
          No se pudo cargar la información del producto
        </Text>
        <TouchableOpacity
          style={{
            backgroundColor: '#1196d4',
            paddingHorizontal: 24,
            paddingVertical: 12,
            borderRadius: 8,
            marginBottom: 12,
          }}
          onPress={() => refetch()}
        >
          <Text style={{ color: 'white', fontWeight: 'bold' }}>
            Intentar de nuevo
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            backgroundColor: `${textColorStyle}20`,
            paddingHorizontal: 24,
            paddingVertical: 12,
            borderRadius: 8,
          }}
          onPress={back}
        >
          <Text style={{ color: textColorStyle }}>Volver</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <View
      style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}
    >
      <ScrollView
        contentContainerStyle={[
          {
            paddingBottom: summary.totalItems > 0 ? 200 : 120, // Más espacio si hay carrito visible
          },
        ]}
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: bgFullStyle }}
      >
        {/* Slider de imágenes y controles superiores */}
        <SliderDetails product={product} onBackPress={back} />

        {/* Información principal del producto */}
        <View style={[external.ph_20, external.mt_20]}>
          {/* Header con nombre, precio y favorito */}
          <View style={[external.fd_row, { alignItems: 'flex-start' }]}>
            <View style={{ flex: 1, marginRight: 16 }}>
              <Text
                style={[
                  commonStyles.titleText19,
                  {
                    color: textColorStyle,
                    marginBottom: 8,
                    lineHeight: 24,
                  },
                ]}
              >
                {product.item_name}
              </Text>

              {/* SKU */}
              {product.name && (
                <TouchableOpacity
                  onPress={() => copyToClipboard(product.name)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginBottom: 12,
                  }}
                >
                  <Text
                    style={[
                      commonStyles.subtitleText,
                      {
                        color: `${textColorStyle}60`,
                        marginRight: 6,
                      },
                    ]}
                  >
                    SKU: {product.name}
                  </Text>
                  <Feather
                    name="copy"
                    size={14}
                    color={`${textColorStyle}60`}
                  />
                </TouchableOpacity>
              )}

              {/* Precios */}
              <View style={[external.fd_row, external.ai_center]}>
                <Text
                  style={[
                    commonStyles.titleText19,
                    {
                      color: '#1196d4',
                      fontWeight: 'bold',
                      marginRight: 5,
                    },
                  ]}
                >
                  ${product.precios?.precio_venta?.toFixed(2) || '0.00'}
                </Text>

                {product.precios?.precio_normal &&
                  product.precios.precio_normal >
                    product.precios.precio_venta && (
                    <Text
                      style={[
                        commonStyles.miniText,
                        {
                          color: '#9BA6B8',
                          textDecorationLine: 'line-through',
                        },
                      ]}
                    >
                      ${product.precios.precio_normal?.toFixed(2) || '0.00'}
                    </Text>
                  )}

                {/* Badge de Descuento */}
                {product.precios?.precio_normal >
                  product.precios?.precio_venta && (
                  <View
                    style={{
                      marginLeft: 16,
                      alignContent: 'center',
                      alignItems: 'center',
                      justifyContent: 'center',
                      alignSelf: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color: '#FF5252',
                        fontSize: 12,
                        fontWeight: 'bold',
                      }}
                    >
                      -
                      {Math.round(
                        ((product.precios.precio_normal -
                          product.precios.precio_venta) /
                          product.precios.precio_normal) *
                          100,
                      )}
                      % de Descuento
                    </Text>
                  </View>
                )}
              </View>

              {/* Botón de diferido - SOLO para productos > $100  */}
              {product?.precios?.precio_venta > 20 && (
                <TouchableOpacity
                  style={{
                    backgroundColor: '#FF6B35',
                    paddingVertical: 4,
                    borderRadius: 8,
                    justifyContent: 'center',
                    alignItems: 'center',
                    shadowColor: '#FF6B35',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.3,
                    shadowRadius: 4,
                    width: 100,
                  }}
                  onPress={() => setShowDiferidoModal(true)}
                >
                  <Text
                    style={[
                      commonStyles.subtitleText,
                      {
                        color: 'white',
                        fontWeight: 'bold',
                        fontSize: 14,
                      },
                    ]}
                  >
                    Diferido
                  </Text>
                </TouchableOpacity>
              )}

              {/* Stock por bodega */}
              <View style={[external.mt_8]}>
                {stockAvailable > 0 && product.stocks && (
                  <View style={[external.fd_row, { flexWrap: 'wrap', gap: 8 }]}>
                    {product.stocks.map((stock, index) => {
                      const qty = parseStockQty(stock.actual_qty)

                      // Si la cantidad es 0, no mostrar el badge
                      if (qty === 0) return null

                      const displayQty =
                        typeof stock.actual_qty === 'string' &&
                        stock.actual_qty.toLowerCase().includes('mayor')
                          ? 'Más de 20'
                          : stock.actual_qty

                      return (
                        <View
                          key={index}
                          style={{
                            backgroundColor: '#e0eee1',
                            paddingHorizontal: 12,
                            paddingVertical: 8,
                            borderRadius: 8,
                            borderLeftWidth: 3,
                            borderLeftColor: '#56af4c',
                          }}
                        >
                          <Text
                            style={[
                              commonStyles.subtitleText,
                              {
                                color: '#38a13c',
                                fontSize: 11,
                                fontWeight: '600',
                                textTransform: 'uppercase',
                                marginBottom: 2,
                              },
                            ]}
                          >
                            {stock.warehouse}
                          </Text>
                          <Text
                            style={[
                              commonStyles.subtitleText,
                              {
                                color: '#38a13c',
                                fontSize: 13,
                                fontWeight: 'bold',
                              },
                            ]}
                          >
                            {displayQty} {qty === 1 ? 'unidad' : 'unidades'}
                          </Text>
                        </View>
                      )
                    })}
                  </View>
                )}
              </View>
            </View>

            {/* Botón de favorito */}
            <FavoriteButton
              productSku={product.name}
              size={20}
              style={{
                marginLeft: 8,
              }}
            />
          </View>

          {/* Información de cantidad en carrito si aplica */}
          {isProductInCart && (
            <View
              style={[
                external.mt_15,
                { padding: 12 },
                {
                  backgroundColor: '#E3F2FD',
                  borderRadius: 8,
                  borderLeftWidth: 4,
                  borderLeftColor: '#1196d4',
                },
              ]}
            >
              <Text style={[commonStyles.subtitleText, { color: '#1976D2' }]}>
                🛒 Ya tienes {currentQuantity} unidades en tu carrito
              </Text>
            </View>
          )}

          {/* Información adicional del producto */}
          <InfoContainer />
          <DescriptionText product={product} />
          <DetailsTextContainer product={product} />

          {/* Productos relacionados */}
          {isLoadingRelated ? (
            <View style={[external.mt_20, external.ai_center]}>
              <ActivityIndicator size="large" color="#1196d4" />
              <Text
                style={[
                  commonStyles.subtitleText,
                  { color: textColorStyle, marginTop: 10 },
                ]}
              >
                Cargando productos relacionados...
              </Text>
            </View>
          ) : relatedProducts && relatedProducts.length > 0 ? (
            <View style={[external.mt_20]}>
              <Text
                style={[
                  commonStyles.titleText19,
                  { color: textColorStyle, marginBottom: 15 },
                ]}
              >
                Productos Relacionados
              </Text>
              <NewArrivalBigContainer
                data={relatedProducts}
                horizontal={true}
                width={220}
              />
            </View>
          ) : (
            <View style={[external.mt_20, external.ai_center, { padding: 20 }]}>
              <Text
                style={[commonStyles.subtitleText, { color: textColorStyle }]}
              >
                No hay productos relacionados disponibles
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Footer con botones de acción */}
      <BlurView
        intensity={isDark ? 50 : 27}
        tint={isDark ? 'dark' : 'light'}
        experimentalBlurMethod="dimezisBlurView" // Para Android
        style={[
          external.ph_10,
          {
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            paddingVertical: 25,
            paddingBottom: 35, // Más espacio para el área segura
            backgroundColor: isDark
              ? 'rgba(28, 28, 30, 0.85)'
              : 'rgba(255, 255, 255, 0.85)', // Fallback para Android y efecto glass
          },
        ]}
      >
        {stockAvailable > 0 ? (
          <View style={[external.fd_row]}>
            {/* Botón de agregar al carrito */}
            <CartButton product={product} showQuantity={true} />

            {/* Botón de comprar ahora */}
            <TouchableOpacity
              style={{
                backgroundColor: '#1196d4',
                flex: 1,
                marginLeft: 10,
                paddingVertical: 15,
                borderRadius: 8,
                justifyContent: 'center',
                alignItems: 'center',
                shadowColor: '#1196d4',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
                elevation: 5,
              }}
              onPress={handleBuyNow}
            >
              <Text
                style={[
                  commonStyles.subtitleText,
                  {
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: 16,
                  },
                ]}
              >
                Comprar ahora
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* Producto agotado */
          <View
            style={{
              backgroundColor: '#FFEBEE',
              paddingVertical: 16,
              borderRadius: 8,
              alignItems: 'center',
              borderWidth: 1,
              borderColor: '#FFCDD2',
            }}
          >
            <Text
              style={[
                commonStyles.subtitleText,
                {
                  color: '#D32F2F',
                  fontWeight: 'bold',
                },
              ]}
            >
              😔 Producto agotado
            </Text>
            <Text
              style={[
                commonStyles.subtitleText,
                {
                  color: '#D32F2F',
                  fontSize: 12,
                  marginTop: 4,
                },
              ]}
            >
              Te notificaremos cuando esté disponible
            </Text>
          </View>
        )}

        {/* Indicador de carrito */}
        {summary.totalItems > 0 && (
          <TouchableOpacity
            style={[
              external.mt_12,
              external.p_10,
              {
                backgroundColor: '#4CAF50',
                borderRadius: 8,
                alignItems: 'center',
                flexDirection: 'row',
                justifyContent: 'center',
              },
            ]}
            onPress={() => navigateToCart(navigation)}
          >
            <Cart color="white" size={20} />
            <Text
              style={[
                commonStyles.subtitleText,
                {
                  color: 'white',
                  marginLeft: 8,
                  fontWeight: 'bold',
                },
              ]}
            >
              Ver carrito ({summary.totalItems} productos)
            </Text>
          </TouchableOpacity>
        )}
      </BlurView>
      {/* Modal de diferido */}
      <DiferidoModal
        visible={showDiferidoModal}
        onClose={() => setShowDiferidoModal(false)}
        price={product?.precios?.precio_venta || 0}
        productName={product?.item_name || 'Producto'}
      />
    </View>
  )
}
