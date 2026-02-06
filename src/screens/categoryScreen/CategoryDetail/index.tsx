// src/screens/categoryScreen/CategoryDetail/index.tsx

import { useNavigation } from '@react-navigation/native'
import { YellowStar } from '@src/assets/icons/yellowStar'
import { FullHeader } from '@src/commonComponents'
import { SearchContainer } from '@src/components'
import { SortContainer } from '@src/components/categoryContainer'
import { SubcategoryList } from '@src/components/categoryContainer/CategoryTreeContainer'
import { ProductSkeletonGrid } from '@src/components/common/ProductSkeleton'
import { useValues } from '@src/context/valuesContext'
import {
  type Product,
  type ProductFilters,
  tfacturaApiService,
} from '@src/services/api'
import { commonStyles } from '@src/style/commonStyle.css'
import { external } from '@src/style/external.css'
import { windowWidth } from '@src/themes/appConstant'
import { Notification } from '@src/utils/icon'
import { useInfiniteQuery } from '@tanstack/react-query'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import styles from './styles'

interface CategoryDetailProps {
  route: {
    params?: {
      categoryName?: string
      parentCategory?: string
      categoryFilter?: string
      searchQuery?: string
      searchMode?: boolean
      brand?: string
    }
  }
}

export function CategoryDetail({ route }: CategoryDetailProps) {
  const navigation = useNavigation<any>()
  const {
    categoryName,
    parentCategory,
    categoryFilter,
    searchQuery,
    searchMode,
    brand,
  } = route.params || {}

  // UseRef para evitar reset innecesario en primer render
  const isFirstRun = useRef(true)

  // Si tenemos categoryFilter, filtrar por esa categoría específica
  // Si tenemos parentCategory, es una navegación de categorías padre
  const categoryToFilter = categoryFilter || parentCategory
  const [isSearchMode, setIsSearchMode] = useState(searchMode || false)
  const [searchText, setSearchText] = useState(searchQuery || '')

  const [filters, setFilters] = useState<Omit<ProductFilters, 'lps' | 'lpl'>>({
    oby: 'modified',
    obyd: 'desc',
    ...(categoryToFilter && { cat: categoryToFilter }),
    ...(brand && { marca: brand }),
  })
  const [priceSort, setPriceSort] = useState<'asc' | 'desc' | null>(null)

  const {
    bgFullStyle,
    textColorStyle,
    linearColorStyle,
    linearColorStyleTwo,
    isDark,
    textRTLStyle,
    viewRTLStyle,
    t,
  } = useValues()

  // Sync params when navigation updates them
  useEffect(() => {
    if (route.params) {
      if (
        route.params.searchQuery !== undefined &&
        route.params.searchQuery !== searchText
      ) {
        setSearchText(route.params.searchQuery)
        setIsSearchMode(true)
      }
      // If other params need syncing, add here
    }
  }, [route.params])

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['products', filters, searchText, isSearchMode, priceSort],
    queryFn: async ({ pageParam = 0 }) => {
      const currentFilters = {
        ...filters,
        lpl: 20,
        lps: pageParam,
      }

      if (isSearchMode && searchText.trim().length >= 1) {
        // Usar búsqueda - Nota: cambié length >= 2 a >= 1 para mejorar respuesta
        return tfacturaApiService.searchProducts({
          searchTerm: searchText,
          ...currentFilters,
        })
      } else {
        // Usar listado normal
        return tfacturaApiService.getProducts(currentFilters)
      }
    },
    getNextPageParam: (lastPage, allPages) => {
      const currentLength = lastPage?.message?.data?.length || 0
      // Si recibimos menos de 20 items, asumimos que no hay más páginas
      if (currentLength < 20) return undefined
      // El nuevo offset es el número total de items cargados
      const totalItems = allPages.flatMap(p => p?.message?.data || []).length
      return totalItems
    },
    initialPageParam: 0,
    retry: 2,
    staleTime: 1000 * 60 * 1, // 1 minuto de cache
  })

  const products = data?.pages.flatMap(page => page?.message?.data || []) || []

  // Handle errors
  useEffect(() => {
    if (error) {
      console.error('Error loading products:', error)
      Alert.alert('Error', 'Failed to load products. Please try again.', [
        { text: 'Retry', onPress: () => refetch() },
        { text: 'Go Back', onPress: () => navigation.goBack() },
      ])
    }
  }, [error])

  // Función para manejar búsqueda desde SearchContainer
  const handleSearch = (query: string) => {
    console.log('🔍 Search triggered:', query)

    if (query.startsWith('marca:')) {
      // Si es filtro de marca, mantener la categoría actual
      const brandName = query.replace('marca:', '')
      setFilters(prev => ({
        ...prev,
        marca: brandName,
        // No limpiamos 'cat' para mantener el filtro de categoría
      }))
      setIsSearchMode(false)
      setSearchText('')
    } else {
      // Si es búsqueda de texto, limpiar filtros específicos
      setSearchText(query)
      setIsSearchMode(true)

      setFilters(prev => ({
        ...prev,
        cat: undefined, // Búsqueda global (opcional: quitar si se desea buscar dentro de categoría)
        marca: undefined,
      }))
    }
  }

  // Función para limpiar búsqueda
  const clearSearch = () => {
    console.log('🧹 Clearing search')
    setSearchText('')
    setIsSearchMode(false)

    // Restaurar filtros originales (solo categoría si existía)
    setFilters(prev => ({
      oby: 'modified',
      obyd: 'desc',
      ...(categoryToFilter && { cat: categoryToFilter }),
    }))
  }

  const back = () => {
    try {
      if (navigation.canGoBack()) {
        navigation.goBack()
      } else {
        navigation.navigate('Home')
      }
    } catch (error) {
      console.error('Navigation error:', error)
    }
  }

  const color: string = isDark ? '#000' : '#F3F5FB'

  const renderEmpty = () => (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 50,
      }}
    >
      {isLoading ? (
        <>
          <ActivityIndicator size="large" color={textColorStyle} />
          <Text
            style={[
              commonStyles.subtitleText,
              { color: textColorStyle, marginTop: 10 },
            ]}
          >
            Cargando productos...
          </Text>
        </>
      ) : (
        <Text style={[commonStyles.subtitleText, { color: textColorStyle }]}>
          No se encontraron productos en esta categoría
        </Text>
      )}
    </View>
  )

  const renderItem = ({ item, index }: { item: any; index: number }) => {
    // Obtener imagen (revertir orden del API)
    let imageSource
    if (item.imagenes && item.imagenes.length > 0) {
      const reversedImages = [...item.imagenes].reverse()
      imageSource = { uri: reversedImages[0] }
    } else if (item.image) {
      imageSource = { uri: item.image }
    } else {
      // Usar placeholder
      imageSource = require('@src/assets/images/placeholder.png')
    }

    // Calcular porcentaje de descuento
    const precioNormal = item.precios?.precio_normal || 0
    const precioVenta = item.precios?.precio_venta || 0
    const descuento =
      precioNormal > precioVenta
        ? Math.round(((precioNormal - precioVenta) / precioNormal) * 100)
        : 0

    return (
      <View
        style={{
          marginBottom: 7,
          width: '46%',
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
              Alert.alert('Error', 'Failed to open product details')
            }
          }}
        >
          <LinearGradient
            start={{ x: 0.0, y: 0.0 }}
            end={{ x: 0.0, y: 1.0 }}
            colors={['#fff', '#fff']}
            style={[styles.viewContainer]}
          >
            <LinearGradient
              start={{ x: 0.0, y: 0.0 }}
              end={{ x: 0.0, y: 1.0 }}
              colors={['#fff', '#fff']}
              style={styles.menuItemContent}
            >
              <View style={[styles.imgContainer, { backgroundColor: '#fff' }]}>
                <Image
                  style={styles.img}
                  source={imageSource}
                  resizeMode="contain"
                  onError={error => {
                    console.warn('Image load error:', error.nativeEvent.error)
                  }}
                />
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
                      style={{
                        color: 'white',
                        fontSize: 10,
                        fontWeight: 'bold',
                      }}
                    >
                      -{descuento}%
                    </Text>
                  </View>
                )}
              </View>

              <View style={[external.ph_10, external.pv_10]}>
                <Text
                  style={[styles.title, { color: textColorStyle }]}
                  numberOfLines={2}
                >
                  {item.item_name || 'Product'}
                </Text>

                <Text
                  style={[
                    styles.subtitle,
                    { color: textColorStyle },
                    { marginVertical: 4 },
                  ]}
                  numberOfLines={1}
                >
                  {item.marca || 'N/A'}
                </Text>

                <View style={[{ flexDirection: viewRTLStyle }]}>
                  <View
                    style={[
                      external.fd_row,
                      external.ai_center,
                      { width: '95%' },
                      { flexDirection: viewRTLStyle },
                    ]}
                  >
                    <Text
                      style={[
                        {
                          marginRight: 5,
                          color: '#1196d4',
                          fontWeight: 'bold',
                        },
                      ]}
                    >
                      ${item.precios?.precio_venta?.toFixed(2) || '0.00'}
                    </Text>
                    <Text
                      style={[
                        {
                          color: textColorStyle,
                          textDecorationLine: 'line-through',
                        },
                      ]}
                    >
                      ${item.precios?.precio_normal?.toFixed(2) || '0.00'}
                    </Text>
                  </View>
                </View>
              </View>
            </LinearGradient>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    )
  }

  const sortedProducts = products
    .filter((item: Product) => {
      // Calculate total stock safely handling string values like "Mayor a 20"
      const stockAvailable =
        item.stocks?.reduce((total: number, stock: any) => {
          const qty = stock.actual_qty
          if (typeof qty === 'number') return total + qty
          if (typeof qty === 'string') {
            // Check for "Mayor a" pattern or just parse number
            if (qty.toLowerCase().includes('mayor')) return total + 20 // Assume at least 20
            const parsed = parseFloat(qty)
            return total + (isNaN(parsed) ? 0 : parsed)
          }
          return total
        }, 0) || 0
      return stockAvailable > 0
    })
    .sort((a: Product, b: Product) => {
      if (!priceSort) return 0
      const priceA = a.precios?.precio_venta || 0
      const priceB = b.precios?.precio_venta || 0
      return priceSort === 'asc' ? priceA - priceB : priceB - priceA
    })

  // Título dinámico basado en el contexto
  const getPageTitle = () => {
    if (isSearchMode && searchText) {
      return `Buscar: ${searchText}`
    }
    if (brand) return `Marca: ${brand}`
    if (categoryName) return categoryName
    if (categoryFilter) return categoryFilter
    if (parentCategory) return parentCategory
    return 'Productos'
  }

  // Header component separado
  const HeaderComponent = () => (
    <View>
      <FullHeader onpressBack={back} text={getPageTitle()} />

      <View style={[external.mb_5]}>
        <SearchContainer
          onSearch={handleSearch}
          searchQuery={searchText}
          editable={true}
          categoryFilter={categoryToFilter}
        />

        {/* Filtro de ordenamiento por precio - solo en búsqueda */}
        {(isSearchMode || categoryToFilter) && products.length > 0 && (
          <View style={[external.mh_20, external.mt_10]}>
            <TouchableOpacity
              onPress={() => {
                if (priceSort === null) setPriceSort('asc')
                else if (priceSort === 'asc') setPriceSort('desc')
                else setPriceSort(null)
              }}
              style={{
                padding: 10,
                backgroundColor: '#fff',
                borderRadius: 8,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 1,
                borderColor: '#e0e0e0',
              }}
            >
              <Text
                style={[commonStyles.subtitleText, { color: textColorStyle }]}
              >
                Precio:{' '}
                {priceSort === 'asc'
                  ? '↑ Menor a Mayor'
                  : priceSort === 'desc'
                    ? '↓ Mayor a Menor'
                    : '—'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Mostrar subcategorías si estamos viendo una categoría padre */}
        {parentCategory && !categoryFilter && (
          <SubcategoryList
            parentCategory={parentCategory}
            onSubcategorySelect={subcategory => {
              setFilters(prev => ({ ...prev, cat: subcategory.name }))
            }}
          />
        )}

        {/* <SortContainer /> */}

        {/* Información de filtros activos */}
        {/* Información de filtros activos */}
        {(filters.marca ||
          isSearchMode ||
          (filters.cat && filters.cat !== categoryToFilter)) && (
          <View
            style={[
              external.mt_10,
              external.p_10,
              {
                backgroundColor: '#E3F2FD',
                borderRadius: 8,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              },
            ]}
          >
            <Text
              style={[commonStyles.subtitleText, { color: '#1976D2', flex: 1 }]}
            >
              {filters.marca
                ? `Marca: ${filters.marca}`
                : isSearchMode && searchText
                  ? `Buscar: "${searchText}"`
                  : `Categoría: ${filters.cat}`}
            </Text>
            <TouchableOpacity
              onPress={() => {
                console.log('🧹 Clearing all filters')
                clearSearch()
                setTimeout(() => refetch(), 100) // Small delay to ensure state update
              }}
              style={{
                backgroundColor: '#1976D2',
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 4,
              }}
            >
              <Text style={{ color: 'white', fontSize: 12 }}>Limpiar</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  )

  return (
    <View
      style={[commonStyles.commonContainer, { backgroundColor: bgFullStyle }]}
    >
      <HeaderComponent />

      {isLoading && products.length === 0 ? (
        renderEmpty()
      ) : (
        <FlatList
          data={sortedProducts}
          renderItem={renderItem}
          keyExtractor={(item, index) => `product-${item.name}-${index}`}
          numColumns={2}
          contentContainerStyle={[external.Pb_80]}
          ListEmptyComponent={!isLoading ? renderEmpty : null}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={{
            justifyContent: 'space-between',
            paddingHorizontal: windowWidth(12),
          }}
          onRefresh={refetch}
          refreshing={isLoading}
          onEndReachedThreshold={0.5}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) {
              fetchNextPage()
            }
          }}
          ListFooterComponent={
            isFetchingNextPage ? (
              <ActivityIndicator style={{ padding: 10 }} />
            ) : null
          }
          // Optimizaciones para performance
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          windowSize={10}
          getItemLayout={(data, index) => ({
            length: 200, // Altura estimada del item
            offset: 200 * index,
            index,
          })}
        />
      )}
    </View>
  )
}
