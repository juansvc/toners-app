// src/screens/myWhishList/index.tsx - Pantalla unificada de wishlist

import { Feather } from '@expo/vector-icons'
import { useFocusEffect, useNavigation } from '@react-navigation/native'
import { ErrorContainer, FullHeader } from '@src/commonComponents'
import { RequireLoginView } from '@src/commonComponents/requireLoginView'
import { FavoriteButton } from '@src/components/cartComponents'
import { useValues } from '@src/context/valuesContext'
import { tfacturaApiService } from '@src/services/api'
import { useCart } from '@src/services/cartService'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import { windowWidth } from '@src/themes/appConstant'
import images from '@src/utils/images'
import { navigateToHome } from '@src/utils/navigationHelper'
import { LinearGradient } from 'expo-linear-gradient'
import { useCallback, useRef, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'

export function MyWhishList() {
  const navigation = useNavigation<any>()
  const { favorites, removeFromFavorites, removeMultipleFromFavorites } =
    useCart()
  const { t, bgFullStyle, textColorStyle, isDark, isAuthenticated } = useValues()

  const [favoriteProducts, setFavoriteProducts] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [_hasLoadedOnce, setHasLoadedOnce] = useState(false)

  // Función para navegar al home
  const goToHome = () => {
    navigateToHome(navigation)
  }

  // Cargar productos favoritos desde la API - OPTIMIZADO
  // Ref para tener acceso al estado actual sin agregarlo a dependencias
  const favoriteProductsRef = useRef(favoriteProducts)
  favoriteProductsRef.current = favoriteProducts

  // Cargar productos favoritos cuando la pantalla gana foco o cambian los favoritos
  useFocusEffect(
    useCallback(() => {
      const updateFavorites = async () => {
        // 1. Si no hay favoritos en el contexto, limpiar estado
        if (favorites.length === 0) {
          if (favoriteProductsRef.current.length > 0) {
            setFavoriteProducts([])
          }
          setIsLoading(false)
          setHasLoadedOnce(true)
          return
        }

        // 2. Filtrar productos existentes y detectar nuevos
        // Usamos el ref para no depender de la variable de estado y evitar loops
        const currentProducts = favoriteProductsRef.current
        const existingMap = new Map(currentProducts.map(p => [p.name, p]))
        const productsToKeep: any[] = []
        const skusToFetch: string[] = []

        favorites.forEach(sku => {
          if (existingMap.has(sku)) {
            productsToKeep.push(existingMap.get(sku))
          } else {
            skusToFetch.push(sku)
          }
        })

        // 3. Si no hay nada nuevo que buscar, actualizar solo si hay cambios en la cantidad
        if (skusToFetch.length === 0) {
          if (productsToKeep.length !== currentProducts.length) {
            setFavoriteProducts(productsToKeep)
          }
          setIsLoading(false)
          setHasLoadedOnce(true)
          return
        }

        // 4. Buscar nuevos productos
        try {
          setIsLoading(true)
          console.log('🔍 Fetching new favorite products:', skusToFetch)

          const fetchedResults = await Promise.all(
            skusToFetch.map(async sku => {
              try {
                const productResponse = await tfacturaApiService.getProduct(sku)
                return {
                  sku,
                  product: productResponse.message,
                  isNotFound: false,
                }
              } catch (error: any) {
                console.warn(`⚠️ Could not load favorite product ${sku}:`, error)
                // Solo eliminar si el servidor confirma que el producto no existe (404)
                // O el mensaje de error indica explícitamente que no se encontró
                const status = error?.response?.status || error?.status
                const isNotFound =
                  status === 404 ||
                  error?.message?.toLowerCase().includes('no encontrado') ||
                  error?.message?.toLowerCase().includes('not found')

                return { sku, product: null, isNotFound }
              }
            }),
          )

          const validNewProducts = fetchedResults
            .filter(r => r.product !== null)
            .map(r => r.product)

          const skusToRemove = fetchedResults
            .filter(r => r.product === null && r.isNotFound)
            .map(r => r.sku)

          if (skusToRemove.length > 0) {
            console.log('🧹 Removing invalid products in batch:', skusToRemove)
            // Sincronizar estado global y persistencia en una sola llamada
            await removeMultipleFromFavorites(skusToRemove)
          }

          setFavoriteProducts([...productsToKeep, ...validNewProducts])
        } catch (error) {
          console.error('❌ Error updating favorites:', error)
          // En caso de error, al menos mostrar lo que ya teníamos
          setFavoriteProducts(productsToKeep)
        } finally {
          setIsLoading(false)
          setHasLoadedOnce(true)
        }
      }

      updateFavorites()
    }, [favorites]), // Solo dependemos de la lista de IDs de favoritos
  )

  // Función para limpiar todos los favoritos
  const handleClearAllFavorites = async () => {
    try {
      console.log('🧹 Clearing all favorites...')
      const promises = favorites.map(sku => removeFromFavorites(sku))
      await Promise.all(promises)

      // Actualización inmediata del estado local
      setFavoriteProducts([])
      setIsLoading(false)

      console.log('🧹 All favorites cleared')
    } catch (error) {
      console.error('❌ Error clearing favorites:', error)
    }
  }

  // Función para refrescar manualmente (solo si hay favoritos)
  const handleRefresh = () => {
    if (isLoading) {
      console.log('⏳ Already loading, skipping refresh')
      return
    }

    if (favorites.length === 0) {
      console.log('📭 No favorites to refresh')
      return
    }

    console.log('🔄 Manual refresh triggered')
    // Forzar recarga completa
    setFavoriteProducts([])
    setHasLoadedOnce(false)
    setError(null)
  }

  // Renderizar item de producto favorito
  const renderFavoriteItem = ({
    item,
    index,
  }: {
    item: any
    index: number
  }) => {
    // Obtener imagen del producto
    let imageSource
    if (item.imagenes && item.imagenes.length > 0) {
      imageSource = { uri: item.imagenes[0] }
    } else if (item.image) {
      imageSource = { uri: item.image }
    } else {
      imageSource = require('@src/assets/images/placeholder.png')
    }

    return (
      <View
        style={{
          paddingHorizontal: windowWidth(6),
          marginBottom: 15,
          width: '48%',
        }}
      >
        <TouchableOpacity
          onPress={() => {
            try {
              navigation.navigate('ProductDetailOne', {
                productId: item.name,
                id: item.name,
              })
            } catch (error) {
              console.error('Navigation error:', error)
            }
          }}
          activeOpacity={0.9}
        >
          <LinearGradient
            start={{ x: 0.0, y: 0.0 }}
            end={{ x: 0.0, y: 1.0 }}
            colors={isDark ? ['#2B2D33', '#2B2D33'] : ['#fff', '#fff']}
            style={[
              {
                borderRadius: 12,
                padding: 8,
                elevation: 2,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
                backgroundColor: bgFullStyle,
                marginBottom: 8,
              },
            ]}
          >
            {/* Imagen del producto */}
            <View
              style={[
                {
                  backgroundColor: '#f8f9fa',
                  borderRadius: 8,
                  height: 120,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginBottom: 8,
                },
              ]}
            >
              <Image
                style={{
                  width: '80%',
                  height: '80%',
                  resizeMode: 'contain',
                }}
                source={imageSource}
                onError={error => {
                  console.warn(
                    'Favorite item image load error:',
                    error.nativeEvent.error,
                  )
                }}
              />
            </View>

            {/* Información del producto */}
            <View style={[external.ph_10, { paddingVertical: 4 }]}>
              <Text
                style={[
                  commonStyles.subtitleText,
                  {
                    color: textColorStyle,
                    fontSize: 13,
                    fontWeight: '600',
                    marginBottom: 4,
                  },
                ]}
                numberOfLines={2}
              >
                {item.item_name || 'Product'}
              </Text>

              <Text
                style={[
                  commonStyles.subtitleText,
                  {
                    color: `${textColorStyle}80`,
                    fontSize: 11,
                    marginBottom: 6,
                  },
                ]}
                numberOfLines={1}
              >
                {item.marca || 'N/A'}
              </Text>

              {/* Precio */}
              <View
                style={[
                  external.fd_row,
                  external.ai_center,
                  { justifyContent: 'space-between' },
                ]}
              >
                <View style={[external.fd_row, external.ai_center]}>
                  <Text
                    style={[
                      commonStyles.subtitleText,
                      {
                        color: '#1196d4',
                        fontSize: 14,
                        fontWeight: 'bold',
                      },
                    ]}
                  >
                    ${item.precios?.precio_venta?.toFixed(2) || '0.00'}
                  </Text>
                  {item.precios?.precio_normal > item.precios?.precio_venta && (
                    <Text
                      style={[
                        commonStyles.subtitleText,
                        {
                          color: `${textColorStyle}80`,
                          fontSize: 11,
                          textDecorationLine: 'line-through',
                          marginLeft: 5,
                        },
                      ]}
                    >
                      ${item.precios?.precio_normal?.toFixed(2) || '0.00'}
                    </Text>
                  )}
                </View>

                {/* Botón de favorito */}
                <FavoriteButton
                  productSku={item.name}
                  onToggle={isFav => {
                    if (!isFav) {
                      setFavoriteProducts(prev =>
                        prev.filter(p => p.name !== item.name),
                      )
                    }
                  }}
                  style={{
                    transform: [{ scale: 0.7 }],
                    margin: 0,
                  }}
                />
              </View>
            </View>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    )
  }

  // PANTALLA VACÍA - Si no hay favoritos
  if (!isLoading && favorites.length === 0 && favoriteProducts.length === 0) {
    return (
      <View
        style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}
      >
        <ErrorContainer
          Buttontitle={t('transData.startShopping')}
          img={images.box}
          title={t('transData.whishlistEmpty')}
          headerTitle={t('transData.myWishlist')}
          Desc={t('transData.whishlistEmptyDesc')}
          onPress={goToHome}
        />
      </View>
    )
  }

  // PANTALLA CON PRODUCTOS - Si hay favoritos
  return (
    <View
      style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}
    >
      {/* Header */}
      <View style={[external.mh_20]}>
        <FullHeader
          show={true}
          title={`${t('transData.myWishlist')} (${favoriteProducts.length})`}
          text={
            <View style={[external.fd_row, external.ai_center]}>
              {/* Botón de limpiar todo - Reemplazado por icono */}
              {favoriteProducts.length > 0 && isAuthenticated && (
                <TouchableOpacity
                  onPress={handleClearAllFavorites}
                  style={{
                    backgroundColor: '#FF4444' + '15', // Fondo rojo muy suave
                    padding: 8,
                    borderRadius: 8,
                  }}
                >
                  <Feather name="trash-2" size={20} color="#FF4444" />
                </TouchableOpacity>
              )}
            </View>
          }
          onpressBack={() => navigation.goBack()}
        />
      </View>

      {/* Contenido */}
      {!isAuthenticated ? (
        <RequireLoginView title="Mis Favoritos" message="Inicia sesión para guardar y ver tus productos favoritos." />
      ) : isLoading ? (
        <View style={[external.fx_1, external.js_center, external.ai_center]}>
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
            Cargando favoritos...
          </Text>
        </View>
      ) : error ? (
        <View
          style={[
            external.fx_1,
            external.js_center,
            external.ai_center,
            external.mh_20,
          ]}
        >
          <Text
            style={[
              commonStyles.titleText19,
              {
                color: '#FF4444',
                textAlign: 'center',
                marginBottom: 16,
              },
            ]}
          >
            Error al cargar favoritos
          </Text>
          <Text
            style={[
              commonStyles.subtitleText,
              {
                color: textColorStyle,
                textAlign: 'center',
                marginBottom: 20,
              },
            ]}
          >
            {/* {error} */}
          </Text>
          <TouchableOpacity
            style={{
              backgroundColor: '#1196d4',
              paddingHorizontal: 20,
              paddingVertical: 10,
              borderRadius: 8,
            }}
            onPress={handleRefresh}
          >
            <Text style={{ color: 'white', fontWeight: 'bold' }}>
              Reintentar
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={favoriteProducts}
          renderItem={renderFavoriteItem}
          numColumns={2}
          keyExtractor={item => item.name}
          contentContainerStyle={[{ paddingBottom: 20 }, external.pt_10]}
          columnWrapperStyle={{
            justifyContent: 'space-between',
            paddingHorizontal: windowWidth(4),
          }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  )
}
