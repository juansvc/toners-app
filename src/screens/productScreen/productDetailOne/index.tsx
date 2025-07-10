// src/screens/productScreen/productDetailOne/index.tsx
import { ScrollView, Text, TouchableOpacity, View, ActivityIndicator, Alert } from 'react-native'
import React, { useEffect } from 'react'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import { Plus } from '@src/utils/icon'
import { addtoBag, buyNow, writeYourReview } from '@src/constant'
import styles from './style.css'
import { newArrivalBigData } from '@src/data/homeScreenTwo'
import { Cart } from '@src/assets/icons/cart'
import { useValues } from '@App'
import { BottomContainer, HeadingCategory } from '@src/commonComponents'
import { tfacturaApiService } from '@src/services/api'
import { useQuery } from '@tanstack/react-query'

// Importar solo los componentes que existen y funcionan
import { SliderDetails } from '@src/components/productDetail/productOne/sliderDetails'
import { BrandData } from '@src/components/productDetail/productOne/brandData'
import { KeyFeatures } from '@src/components/productDetail/productOne/keyFeatures'
import { RatingScreen } from '@src/components/productDetail/productOne/reviewScreen'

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
        {product?.description || 'Descripción del producto disponible próximamente'}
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
            <Text style={[commonStyles.subtitleText, { color: textColorStyle, marginTop: 5 }]}>
              Marca: {product.marca}
            </Text>
          )}
          {product.item_group && (
            <Text style={[commonStyles.subtitleText, { color: textColorStyle, marginTop: 5 }]}>
              Categoría: {product.item_group}
            </Text>
          )}
          {product.uom && (
            <Text style={[commonStyles.subtitleText, { color: textColorStyle, marginTop: 5 }]}>
              Unidad: {product.uom}
            </Text>
          )}
        </View>
      )}
    </View>
  )
}

const IconProduct = () => <View style={[external.mt_10]} />

const NewArrivalBigContainer = ({ data, style }: { data: any[], style?: any }) => {
  const { textColorStyle } = useValues()
  return (
    <View style={style}>
      <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
        Productos similares próximamente...
      </Text>
    </View>
  )
}

interface ProductDetailOneProps {
  navigation: {
    navigate: (screen: string) => void
    goBack: () => void
    canGoBack: () => boolean
  }
  route: {
    params: {
      productId?: string
      id?: string
    }
  }
}

export function ProductDetailOne({ navigation, route }: ProductDetailOneProps) {
  const { bgFullStyle, textColorStyle, t, textRTLStyle, iconColorStyle } = useValues()
  
  const productId = route.params?.productId || route.params?.id
  
  console.log('ProductDetailOne - productId:', productId)

  // Validación del productId al cargar
  useEffect(() => {
    if (!productId) {
      console.error('ProductDetailOne - No productId provided')
      Alert.alert(
        'Error',
        'Se requiere un ID de producto',
        [{ 
          text: 'OK', 
          onPress: () => {
            try {
              if (navigation.canGoBack()) {
                navigation.goBack()
              } else {
                navigation.navigate('Home')
              }
            } catch (error) {
              console.error('ProductDetailOne - Navigation error:', error)
            }
          }
        }]
      )
    }
  }, [productId, navigation])

  // Query para obtener datos del producto
  const { data: productResponse, isLoading, error } = useQuery({
    queryKey: ['product', productId],
    queryFn: () => {
      console.log('ProductDetailOne - Fetching product with ID:', productId)
      return tfacturaApiService.getProduct(productId as string)
    },
    enabled: !!productId, // Solo ejecutar si hay productId
    retry: 3,
    retryDelay: 1000,
  })

  // Manejo de errores
  useEffect(() => {
    if (error) {
      console.error('ProductDetailOne - Error loading product:', error)
      Alert.alert(
        'Error',
        'Error al cargar el producto. ¿Deseas intentar de nuevo?',
        [
          { 
            text: 'Reintentar', 
            onPress: () => {
              // El query se reintentará automáticamente
            }
          },
          { 
            text: 'Volver', 
            onPress: () => {
              try {
                if (navigation.canGoBack()) {
                  navigation.goBack()
                } else {
                  navigation.navigate('Home')
                }
              } catch (navError) {
                console.error('ProductDetailOne - Navigation error:', navError)
              }
            }
          }
        ]
      )
    }
  }, [error, navigation])

  // Pantalla de carga
  if (isLoading) {
    return (
      <View style={[commonStyles.commonContainer, { 
        backgroundColor: bgFullStyle, 
        justifyContent: 'center', 
        alignItems: 'center' 
      }]}>
        <ActivityIndicator size="large" color={iconColorStyle} />
        <Text style={[{ color: textColorStyle, marginTop: 10 }]}>
          Cargando detalles del producto...
        </Text>
      </View>
    )
  }

  // Pantalla de error
  if (error || !productResponse) {
    return (
      <View style={[commonStyles.commonContainer, { 
        backgroundColor: bgFullStyle, 
        justifyContent: 'center', 
        alignItems: 'center',
        padding: 20
      }]}>
        <Text style={[{ color: textColorStyle, textAlign: 'center', marginBottom: 20 }]}>
          Error al cargar los detalles del producto
        </Text>
        <TouchableOpacity
          onPress={() => {
            try {
              if (navigation.canGoBack()) {
                navigation.goBack()
              } else {
                navigation.navigate('Home')
              }
            } catch (navError) {
              console.error('ProductDetailOne - Navigation error:', navError)
            }
          }}
          style={{
            backgroundColor: iconColorStyle,
            paddingHorizontal: 20,
            paddingVertical: 10,
            borderRadius: 5
          }}
        >
          <Text style={{ color: 'white' }}>Volver</Text>
        </TouchableOpacity>
      </View>
    )
  }

  const product = productResponse.message
  console.log('ProductDetailOne - Product loaded:', product.item_name)

  return (
    <View style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[external.Pb_80]}
        style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}
      >
        <View>
          {/* COMPONENTE PRINCIPAL: SliderDetails con navigation pasado */}
          <SliderDetails 
  product={product} 
  onBackPress={() => {
    try {
      if (navigation.canGoBack()) {
        navigation.goBack()
      } else {
        navigation.navigate('Home')
      }
    } catch (error) {
      console.error('Navigation error:', error)
    }
  }}
/>
          
          <View style={[external.mh_20]}>
            {/* Título del producto */}
            <Text style={[commonStyles.titleText19, { 
              color: textColorStyle, 
              marginTop: 15,
              marginBottom: 10
            }]}>
              {product.item_name || 'Producto sin nombre'}
            </Text>

            {/* Precio */}
            {product.precios && (
              <View style={[external.fd_row, external.ai_center, external.mb_10]}>
                <Text style={[commonStyles.titleText19, { 
                  color: '#007AFF', 
                  fontWeight: 'bold' 
                }]}>
                  ${product.precios.precio_a?.toFixed(2) || '0.00'}
                </Text>
                {product.precios.precio_d && product.precios.precio_d > product.precios.precio_a && (
                  <Text style={[commonStyles.subtitleText, { 
                    color: textColorStyle, 
                    textDecorationLine: 'line-through',
                    marginLeft: 10,
                    opacity: 0.6
                  }]}>
                    ${product.precios.precio_d.toFixed(2)}
                  </Text>
                )}
              </View>
            )}

            {/* Stock */}
            {product.stocks && (
              <View style={[external.mb_10]}>
                <Text style={[commonStyles.subtitleText, { 
                  color: product.stocks.reduce((total: number, stock: any) => total + stock.actual_qty, 0) > 0 
                    ? '#4CAF50' : '#F44336' 
                }]}>
                  {product.stocks.reduce((total: number, stock: any) => total + stock.actual_qty, 0) > 0 
                    ? `En Stock (${product.stocks.reduce((total: number, stock: any) => total + stock.actual_qty, 0)} disponibles)` 
                    : 'Agotado'}
                </Text>
              </View>
            )}

            {/* Descripción */}
            <DescriptionText product={product} />
            
            {/* Detalles */}
            <DetailsTextContainer product={product} />
            
            {/* Información adicional */}
            <InfoContainer />
            
            {/* Componentes existentes */}
            {/* <BrandData />
            <KeyFeatures />
            <IconProduct /> */}
            
            {/* Productos similares */}
            <View style={[external.mt_20]}>
              <HeadingCategory text="Productos Similares" style={[external.mt_10]} />
              <NewArrivalBigContainer data={newArrivalBigData} style={[external.mt_10]} />
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Botones de acción en la parte inferior */}
      <View style={[
        external.ph_20, 
        external.pv_15,
        {
          backgroundColor: bgFullStyle,
          borderTopWidth: 1,
          borderTopColor: textColorStyle + '20'
        }
      ]}>
        <View style={[external.fd_row, external.jc_sb]}>
          <TouchableOpacity
            style={[
              styles.addToBagButton,
              {
                backgroundColor: textColorStyle + '20',
                flex: 1,
                marginRight: 10,
                paddingVertical: 15,
                borderRadius: 8,
                alignItems: 'center'
              }
            ]}
            onPress={() => {
              // Lógica para agregar al carrito
              console.log('Add to cart:', product.name)
            }}
          >
            <View style={[external.fd_row, external.ai_center]}>
              <Cart color={textColorStyle} />
              <Text style={[commonStyles.subtitleText, { 
                color: textColorStyle, 
                marginLeft: 8 
              }]}>
                Agregar al carrito
              </Text>
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.buyNowButton,
              {
                backgroundColor: '#007AFF',
                flex: 1,
                marginLeft: 10,
                paddingVertical: 15,
                borderRadius: 8,
                alignItems: 'center'
              }
            ]}
            onPress={() => {
              // Lógica para comprar ahora
              console.log('Buy now:', product.name)
            }}
          >
            <Text style={[commonStyles.subtitleText, { 
              color: 'white',
              fontWeight: 'bold'
            }]}>
              Comprar ahora
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  )
}