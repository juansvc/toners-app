import { useNavigation } from '@react-navigation/native'
import { SolidLine } from '@src/commonComponents/solidLine'
import { NewArrivalSkeletonList } from '@src/components/common/ProductSkeleton'
import { useValues } from '@src/context/valuesContext'
import { tfacturaApiService, type HomeBanner } from '@src/services/api'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import appColors from '@src/themes/appColors'
import { SCREEN_WIDTH, windowHeight } from '@src/themes/appConstant'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  FlatList,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { NewArrivalContainer } from '../newArrivalContainer'
import styles from './style'

/**
 * Componente de paginación para el swiper de productos
 */
function SwiperPagination({
  chunkedProducts,
  activeIndex,
  isDark,
  navigation,
  selectedCategory,
}: {
  chunkedProducts: any[][]
  activeIndex: number
  isDark: boolean
  navigation: any
  selectedCategory: string
}) {
  if (chunkedProducts.length === 0) return null

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 5,
        marginBottom: 20,
        marginHorizontal: 25,
      }}
    >
      {/* Puntos de paginación */}
      {chunkedProducts.length > 1 && (
        <View style={{ flexDirection: 'row', marginRight: 15 }}>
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

      {/* Botón Ver todos */}
      <TouchableOpacity
        onPress={() => {
          navigation.navigate('CategoryDetail', {
            categoryFilter:
              selectedCategory === 'all' ? undefined : selectedCategory,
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
            {
              color: '#1196d4',
              fontSize: 14,
              fontWeight: '600',
            },
          ]}
        >
          Ver todos →
        </Text>
      </TouchableOpacity>
    </View>
  )
}

export function ProductSwiper() {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [activeIndex, setActiveIndex] = useState(0)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const { textColorStyle, t, isDark, banners, subanners } = useValues()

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
  const {
    data: categoryProductsResponse,
    isLoading: isCategoryLoading,
    isFetching: isCategoryFetching,
  } = useQuery({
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

    const items = [{ id: 'all', name: 'Inicio' }]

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

  const handleCategoryPress = (item: any) => {
    console.log('📁 Category selected:', item.name)
    // Only trigger transition if changing categories
    if (selectedCategory !== item.id) {
      setIsTransitioning(true)
      // Safety timeout in case query is instant (stale) and doesn't trigger loading/fetching state change
      setTimeout(() => setIsTransitioning(false), 200)
    }
    setSelectedCategory(item.id)
    setActiveIndex(0) // Reset pagination
  }

  const renderCategoryItem = (item: any) => (
    <TouchableOpacity
      style={[
        styles.container,
        item.id === selectedCategory ? styles.selectedMenuItem : null,
      ]}
      onPress={() => handleCategoryPress(item)}
    >
      <Text
        style={[
          commonStyles.subtitleText,
          item.id === selectedCategory
            ? styles.selectedMenuItemText
            : { color: textColorStyle },
        ]}
      >
        {item.name}
      </Text>
    </TouchableOpacity>
  )
  const navigation = useNavigation<any>()



  // Listener for Tab Press (Home button)
  useEffect(() => {
    // We attach the listener to the navigation object.
    // Ensure we are targeting the 'HomeScreen' route in the Tab navigator.
    // If navigation is local to this component, it bubbles up.

    // Using simple navigation.addListener('tabPress') might work if this component is rendered inside a screen of the tab navigator.
    const unsubscribe = navigation.addListener('tabPress', (e: any) => {
      // Prevent default behavior if needed, or just execute logic
      console.log('🏠 Home Tab Pressed - Resetting ProductSwiper');
      if (selectedCategory !== 'all') {
        setIsTransitioning(true);
        setTimeout(() => setIsTransitioning(false), 200);
      }
      setSelectedCategory('all');
      setActiveIndex(0);
    });

    return unsubscribe;
  }, [navigation, selectedCategory]);

  // Handle transition state to prevent flash of empty content
  // We only turn off transition when the query is DONE loading/fetching
  useEffect(() => {
    if (!isCategoryLoading && !isCategoryFetching) {
      setIsTransitioning(false)
    }
  }, [isCategoryLoading, isCategoryFetching])

  console.log(
    '📁 ProductSwiper render - categories:',
    categoryItems.length,
    'products:',
    products.length,
    'loading:',
    productsLoading,
    'fetching:',
    isCategoryFetching,
    'transitioning:',
    isTransitioning
  )

  const fallbackBanners = useMemo(() => [
    { id: 'fb1', image: '', target: 'category', targetId: 'Laptops', title: 'Laptops' },
    { id: 'fb2', image: '', target: 'category', targetId: 'Celulares', title: 'Celulares' },
    { id: 'fb3', image: '', target: 'category', targetId: 'Tablets', title: 'Tablets' },
    { id: 'fb4', image: '', target: 'category', targetId: 'Impresoras', title: 'Impresoras' },
  ], [])

  const displayBanners = banners.length > 0 ? banners : fallbackBanners

  /* Auto-scroll logic for banners */
  const bannerListRef = useRef<FlatList>(null)
  const [bannerIndex, setBannerIndex] = useState(0)

  useEffect(() => {
    if (displayBanners.length <= 1) return

    const intervalId = setInterval(() => {
      const nextIndex = (bannerIndex + 1) % displayBanners.length
      setBannerIndex(nextIndex)

      bannerListRef.current?.scrollToIndex({
        index: nextIndex,
        animated: true,
        viewPosition: 0,
      })
    }, 6500)

    return () => clearInterval(intervalId)
  }, [bannerIndex, displayBanners.length])

  const renderBanners = () => (
    <FlatList
      ref={bannerListRef}
      data={displayBanners as any[]}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 20, gap: 15, paddingBottom: 20 }}
      keyExtractor={(item, index) => item.id || `banner-${index}`}
      getItemLayout={(data, index) => ({
        length: 270 + 15, // item width + gap
        offset: (270 + 15) * index,
        index,
      })}
      onMomentumScrollEnd={(event) => {
        // Update index when user scrolls manually
        const newIndex = Math.round(
          event.nativeEvent.contentOffset.x / (270 + 15)
        )
        setBannerIndex(newIndex)
      }}
      renderItem={({ item }) => (
        <TouchableOpacity
          onPress={() => {
            console.log('Banner pressed:', item.id, item.target);
            // Handle navigation based on target
            if (item.target === 'category') {
              navigation.navigate('CategoryDetail', {
                categoryFilter: item.targetId,
                categoryName: item.targetId,
              })
            } else if (item.target === 'product') {
              // Navigate to product detail
              navigation.navigate('ProductDetailOne', {
                productId: item.targetId,
                id: item.targetId,
              })
            } else if (item.target === 'brand') {
              // Navigate to brand detail
              navigation.navigate('CategoryDetail', {
                brand: item.targetId,
              })
            }
          }}
          activeOpacity={0.9}
        >
          <View
            style={{
              width: 270,
              height: 430,
              borderRadius: 15,
              overflow: 'hidden',
              backgroundColor: isDark ? '#333' : '#e0e0e0',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            {item.image ? (
              <Image
                source={{ uri: item.image }}
                style={{ width: '100%', height: '100%', resizeMode: 'cover' }}
              />
            ) : (
              <View style={{ alignItems: 'center', opacity: 0.5 }}>
                <Text style={{ fontSize: 24, fontWeight: 'bold', color: isDark ? '#555' : '#ccc' }}>
                  {item.title || 'Cargando...'}
                </Text>
              </View>
            )}

            {item.image && (
              <View style={{ position: 'absolute', bottom: 20, left: 15 }}>
                <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 18, textShadowColor: 'rgba(0,0,0,0.7)', textShadowRadius: 5 }}>
                  {/* Banner {item.id} */}
                </Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      )}
    />
  );

  const renderSubBanners = () => {
    if (subanners.length === 0) return null

    return (
      <View >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, gap: 7 }}
        >
          {subanners.map((item, index) => (
            <TouchableOpacity
              key={item.id || `sub-${index}`}
              activeOpacity={0.9}
              onPress={() => {
                console.log('Sub-banner pressed:', item.targetId);
                if (item.target === 'category') {
                  navigation.navigate('CategoryDetail', { categoryFilter: item.targetId, categoryName: item.targetId });
                } else if (item.target === 'product') {
                  navigation.navigate('ProductDetailOne', { productId: item.targetId, id: item.targetId });
                } else if (item.target === 'brand') {
                  navigation.navigate('CategoryDetail', { brand: item.targetId });
                }
              }}
            >
              <View
                style={{
                  width: 140,
                  height: 175,
                  backgroundColor: isDark ? '#2a2a2a' : '#fff',
                  borderRadius: 12,
                  padding: 10,
                  alignItems: 'center',
                  justifyContent: 'space-around',
                  // Shadow
                  shadowColor: "#000",
                  shadowOffset: {
                    width: 0,
                    height: 2,
                  },
                  shadowOpacity: 0.1,
                  shadowRadius: 3.84,
                  elevation: 5,
                }}
              >
                <Text
                  numberOfLines={2}
                  style={{
                    fontSize: 14,
                    fontWeight: 'bold',
                    color: textColorStyle,
                    textAlign: 'center',
                  }}
                >
                  {item.title || item.targetId}
                </Text>

                <Image
                  source={{ uri: item.image }}
                  style={{ width: 120, height: 120, borderRadius: 8, resizeMode: 'contain', backgroundColor: 'transparent' }}
                />
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    )
  }

  return (
    <View>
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
        <SolidLine marginVertical={0} />
      </View>

      {/* Logic for "ALL" vs Categories */}
      {selectedCategory === 'all' ? (
        <View>
          {/* Render Banners Only */}
          {renderBanners()}
        </View>
      ) : (
        isTransitioning || isCategoryLoading || (isCategoryFetching && products.length === 0) ? (
          // Skeleton mientras carga (with margin)
          <View style={[external.mh_20]}>
            <NewArrivalSkeletonList count={4} />
          </View>
        ) : products.length > 0 ? (
          // Mostrar productos
          <View>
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
                      // Revertir orden de imágenes del API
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
                    itemMarginTop={0}
                    containerPaddingVertical={windowHeight(1)}
                  />
                </View>
              )}
              keyExtractor={(_, index) => `chunk-${index}`}
            />
            <SwiperPagination
              chunkedProducts={chunkedProducts}
              activeIndex={activeIndex}
              isDark={isDark}
              navigation={navigation}
              selectedCategory={selectedCategory}
            />
          </View>
        ) : (
          // Mensaje solo si no hay productos
          <View style={{ padding: 20, alignItems: 'center', minHeight: 200, justifyContent: 'center' }}>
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

      {/* Render Sub-Banners always (as requested) */}
      {renderSubBanners()}
    </View>
  )
}
