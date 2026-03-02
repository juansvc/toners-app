import { useNavigation } from '@react-navigation/native'
import { SolidLine } from '@src/commonComponents/solidLine'
import { NewArrivalSkeletonList } from '@src/components/common/ProductSkeleton'
import { useValues } from '@src/context/valuesContext'
import { tfacturaApiService, type HomeBanner } from '@src/services/api'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { fontSizes, SCREEN_WIDTH, windowHeight, windowWidth } from '@src/themes/appConstant'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import {
  FlatList,
  Image,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { NewArrivalContainer } from '../newArrivalContainer'
import styles from './style'

export function ProductSwiper() {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [activeIndex, setActiveIndex] = useState(0)
  const { textColorStyle, t, isDark } = useValues()

  // Obtener productos (igual que en SearchContainer para extraer categorías)
  const { data: productsResponse, isLoading: productsLoading } = useQuery({
    queryKey: ['all-products-swiper'],
    queryFn: () => {
      const filters = {
        lpl: 20, // Muchos productos para obtener todas las categorías
        lps: 0,
        oby: 'modified' as const,
        obyd: 'desc' as const,
      }
      return tfacturaApiService.getProducts(filters)
    },
    staleTime: 5 * 60 * 1000,
  })

  // Obtener configuración del home (banners y subanners)
  const { data: homeConfigResponse } = useQuery({
    queryKey: ['home-config'],
    queryFn: () => tfacturaApiService.getHomeConfig(),
    staleTime: 10 * 60 * 1000,
  })
  const homeConfig = homeConfigResponse?.message

  const handleBannerPress = (banner: HomeBanner) => {
    console.log('🔗 Banner pressed:', banner.title, 'Target:', banner.target, 'Id:', banner.targetId)
    switch (banner.target) {
      case 'product':
        navigation.navigate('ProductDetailOne', {
          productId: banner.targetId,
          id: banner.targetId,
        })
        break
      case 'category':
        navigation.navigate('CategoryDetail', {
          categoryFilter: banner.targetId,
          categoryName: banner.title,
        })
        break
      case 'brand':
        navigation.navigate('CategoryDetail', {
          brand: banner.targetId,
          categoryName: `Marca: ${banner.title}`,
        })
        break
      case 'search':
        navigation.navigate('CategoryDetail', {
          searchQuery: banner.targetId,
          searchMode: true,
        })
        break
    }
  }

  // Extraer categorías únicas de los productos (igual que las marcas)
  const _categoriesWithProducts = useMemo(() => {
    if (!productsResponse?.message?.data) return []

    const allProducts = productsResponse.message.data
    console.log('📁 Extracting categories from products:', allProducts.length)

    // Crear Set para categorías únicas
    const uniqueCategories = new Set<string>()

    allProducts.forEach(product => {
      if (product.item_group?.trim()) {
        uniqueCategories.add(product.item_group.trim())
      }
    })

    // Convertir a array y ordenar
    const categoriesArray = Array.from(uniqueCategories).sort()
    console.log('📁 Found unique categories:', categoriesArray)

    return categoriesArray
  }, [productsResponse])

  // Obtener productos de la categoría seleccionada
  const { data: categoryProductsResponse, isLoading: isCategoryLoading } =
    useQuery({
      queryKey: ['category-products', selectedCategory],
      queryFn: () => {
        const filters = {
          lpl: 20,
          lps: 0,
          oby: 'modified' as const,
          obyd: 'desc' as const,
        }

        if (selectedCategory === 'all') {
          return tfacturaApiService.getProducts(filters)
        } else {
          return tfacturaApiService.getProductsByCategory(
            selectedCategory,
            filters,
          )
        }
      },
      enabled: !!selectedCategory,
    })

  // Preparar categorías para mostrar
  const categoryItems = useMemo(() => {
    const fixedCategories = [
      { name: 'Laptops', apiValue: 'Laptops' },
      { name: 'Celulares', apiValue: 'Celulares' },
      { name: 'Smartwatch', apiValue: 'Smartwatches' },
      { name: 'Tablets', apiValue: 'Tablets' },
      { name: 'Headphones', apiValue: 'Headphones' },
      { name: 'Impresoras', apiValue: 'Impresoras de Sistema Continuo' },
      { name: 'All in One', apiValue: 'All in One' },
      { name: 'Desktop & Servidores', apiValue: 'Desktop & Servidores' },
      { name: 'Televisores', apiValue: 'Televisores' },
      { name: 'Monitores', apiValue: 'Monitores' },
      { name: 'Proyectores', apiValue: 'Proyectores' },
      { name: 'Cámaras de Seguridad', apiValue: 'Cámaras de Seguridad' },
      { name: 'Tabletas Gráficas', apiValue: 'Tabletas Gráficas' },
      {
        name: 'Audifonos & Manos Libres',
        apiValue: 'Audifonos & Manos Libres',
      },
      { name: 'Teclados', apiValue: 'Teclados' },
      { name: 'Mouse', apiValue: 'Mouse' },
      { name: 'Parlantes / Bocinas', apiValue: 'Parlantes / Bocinas' },
      { name: 'Discos Duros Externos', apiValue: 'Discos Duros Externos' },
      { name: 'Pen Drive', apiValue: 'Pen Drive' },
      { name: 'Routers', apiValue: 'Routers' },
      { name: 'Extensores', apiValue: 'Extensores' },
      { name: 'Mochilas & Estuches', apiValue: 'Mochilas & Estuches' },
      {
        name: 'Sistemas de Enfriamiento',
        apiValue: 'Ventiladores & Sistemas de Enfriamiento',
      },
      { name: 'Energía & Protección', apiValue: 'Energía & Protección' },
    ]

    const items = [{ id: 'all', name: 'Todo' }]

    // Agregar categorías fijas en el orden especificado
    fixedCategories.forEach(cat => {
      items.push({ id: cat.apiValue, name: cat.name })
    })

    console.log('📁 Using fixed category order:', items)
    return items
  }, [])

  // Productos de la categoría seleccionada
  const products = useMemo(() => {
    if (!categoryProductsResponse?.message?.data) return []

    return categoryProductsResponse.message.data.filter(product => {
      const stockAvailable =
        product.stocks?.reduce((total, stock) => {
          const qty = stock.actual_qty
          if (typeof qty === 'number') return total + qty
          if (typeof qty === 'string') {
            if (qty.toLowerCase().includes('mayor')) return total + 20
            const parsed = parseFloat(qty)
            return total + (Number.isNaN(parsed) ? 0 : parsed)
          }
          return total
        }, 0) || 0
      return stockAvailable > 0
    })
    // Removed .slice(0, 4) to allow pagination
  }, [categoryProductsResponse])

  // Chunk products into groups of 4
  const chunkedProducts = useMemo(() => {
    const chunkSize = 4
    const chunks = []
    for (let i = 0; i < products.length; i += chunkSize) {
      chunks.push(products.slice(i, i + chunkSize))
    }
    return chunks
  }, [products])

  const onMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const contentOffsetX = e.nativeEvent.contentOffset.x
    const currentIndex = Math.round(contentOffsetX / SCREEN_WIDTH)
    setActiveIndex(currentIndex)
  }

  const renderCategoryItem = (item: any) => (
    <TouchableOpacity
      style={[
        styles.container,
        item.id === selectedCategory ? styles.selectedMenuItem : null,
      ]}
      onPress={() => {
        console.log('📁 Category selected:', item.name)
        setSelectedCategory(item.id)
        setActiveIndex(0) // Reset pagination
      }}
    >
      <Text
        style={[
          commonStyles.subtitleText,
          item.id === selectedCategory ? styles.selectedMenuItemText : null,
        ]}
      >
        {item.name}
      </Text>
    </TouchableOpacity>
  )
  const navigation = useNavigation<any>()

  console.log(
    '📁 ProductSwiper render - categories:',
    categoryItems.length,
    'products:',
    products.length,
    'loading:',
    productsLoading,
  )

  return (
    <View style={[external.mt_5]}>
      <View style={[external.mh_20]}>
        <SolidLine />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 5, paddingVertical: 5 }}
        >
          {categoryItems.map(item => (
            <View key={item.id} style={{ marginHorizontal: 4 }}>
              {renderCategoryItem(item)}
            </View>
          ))}
        </ScrollView>
        <SolidLine />
      </View>

      {/* Mostrar productos de la categoría seleccionada */}
      {isCategoryLoading ? (
        // Skeleton mientras carga (with margin)
        <View style={[external.mh_20]}>
          <NewArrivalSkeletonList count={4} />
        </View>
      ) : (
        // Mostrar contenido (Banners + Productos)
        <View>
          {/* Home Config Banners (solo en Todo) */}
          {selectedCategory === 'all' && homeConfig?.banners && (
            <View style={{ marginBottom: 15 }}>
              <FlatList
                data={homeConfig.banners}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => handleBannerPress(item)}
                    style={{ width: SCREEN_WIDTH, paddingHorizontal: 20 }}
                  >
                    <Image
                      source={{ uri: item.image }}
                      style={{
                        width: '100%',
                        height: windowHeight(160),
                        borderRadius: 12,
                        backgroundColor: isDark ? '#333' : '#f0f0f0',
                      }}
                      resizeMode="cover"
                    />
                  </TouchableOpacity>
                )}
                keyExtractor={(_, index) => `banner-${index}`}
              />
            </View>
          )}

          {/* Home Config Subanners (solo en Todo) */}
          {selectedCategory === 'all' && homeConfig?.subanners && (
            <View style={{ marginBottom: 15 }}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ paddingHorizontal: 20 }}
              >
                {homeConfig.subanners.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    activeOpacity={0.8}
                    onPress={() => handleBannerPress(item)}
                    style={{
                      marginRight: 12,
                      width: windowWidth(140),
                    }}
                  >
                    <Image
                      source={{ uri: item.image }}
                      style={{
                        width: '100%',
                        height: windowHeight(98),
                        borderRadius: 8,
                        marginBottom: 6,
                        backgroundColor: isDark ? '#333' : '#f0f0f0',
                      }}
                      resizeMode="cover"
                    />
                    <Text
                      numberOfLines={2}
                      style={[
                        commonStyles.subtitleText,
                        {
                          fontSize: fontSizes.FONT12,
                          color: textColorStyle,
                          textAlign: 'center',
                          marginBottom: 4,
                        },
                      ]}
                    >
                      {item.title}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <View style={[external.mh_20]}>
                <SolidLine />
              </View>
            </View>
          )}

          {/* Lista de Productos si hay disponibles */}
          {products.length > 0 ? (
            <View>
              {/* Header con título y botón Ver Todos */}
              <View
                style={[
                  external.fd_row,
                  external.js_space,
                  external.ai_center,
                  external.ph_20,
                ]}
              >
                <Text
                  style={[commonStyles.titleText19, { color: textColorStyle }]}
                >
                  {`Productos ${selectedCategory === 'all' ? '' : `- ${selectedCategory}`}`}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    navigation.navigate('CategoryDetail', {
                      categoryFilter:
                        selectedCategory === 'all'
                          ? undefined
                          : selectedCategory,
                      categoryName:
                        selectedCategory === 'all'
                          ? 'Todos los productos'
                          : selectedCategory,
                    })
                  }}
                >
                  <Text
                    style={[
                      commonStyles.subtitleText,
                      { color: '#1196d4', fontSize: 14 },
                    ]}
                  >
                    Ver todos →
                  </Text>
                </TouchableOpacity>
              </View>

              <FlatList
                data={chunkedProducts}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={onMomentumScrollEnd}
                renderItem={({ item: chunk }) => (
                  <View style={{ width: SCREEN_WIDTH }}>
                    <NewArrivalContainer
                      data={chunk.map(product => {
                        const imagenes =
                          product.imagenes?.length > 0
                            ? [...product.imagenes].reverse()
                            : []
                        return {
                          img: imagenes[0]
                            ? { uri: imagenes[0] }
                            : require('@src/assets/images/placeholder.png'),
                          title: product.item_name || 'Producto',
                          subtitle: product.marca || '',
                          rating: 4.5,
                          price: product.precios?.precio_venta || 0,
                          underlinePrice:
                            product.precios?.precio_normal ||
                            (product.precios?.precio_venta || 0) * 1.2,
                          name: product.name,
                          id: product.name,
                          showCartButton: true,
                          product: product,
                        }
                      })}
                      value=""
                      show={false}
                      marginTop={0}
                    />
                  </View>
                )}
                keyExtractor={(_, index) => `chunk-${index}`}
              />

              {/* Pagination Indicators */}
              {chunkedProducts.length > 1 && (
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'center',
                    marginTop: 10,
                    marginBottom: 10,
                  }}
                >
                  {chunkedProducts.map((_, index) => (
                    <View
                      key={index}
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor:
                          index === activeIndex
                            ? appColors.primary
                            : isDark
                              ? '#555'
                              : '#ccc',
                        marginHorizontal: 4,
                      }}
                    />
                  ))}
                </View>
              )}
            </View>
          ) : (
            // Mensaje si no hay productos
            selectedCategory !== 'all' && (
              <View style={{ padding: 20, alignItems: 'center' }}>
                <Text
                  style={[
                    commonStyles.subtitleText,
                    { color: `${textColorStyle}80` },
                  ]}
                >
                  No hay productos disponibles en "{selectedCategory}"
                </Text>
              </View>
            )
          )}
        </View>
      )}
    </View>
  )
}
